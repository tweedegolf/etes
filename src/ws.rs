use axum::{
    extract::{
        Path, State, WebSocketUpgrade,
        ws::{Message, WebSocket},
    },
    http::HeaderMap,
    response::IntoResponse,
};
use tokio::sync::broadcast::error::RecvError;
use tracing::{error, info, warn};

use crate::{
    AppState,
    error::AppError,
    events::Event,
    user::{GitHubUser, User},
    util::{build_base_url, detect_scheme},
};

pub async fn ws_handler(
    ws: WebSocketUpgrade,
    Path(caller): Path<String>,
    State(state): State<AppState>,
    user: Option<GitHubUser>,
    headers: HeaderMap,
) -> Result<impl IntoResponse, AppError> {
    let user = User::from_request(caller, user)?;
    let scheme = detect_scheme(&headers).to_string();

    Ok(ws.on_upgrade(move |socket| handle_socket(socket, user, state, scheme)))
}

// Route messags between the internal bus and the websocket
async fn handle_socket(mut socket: WebSocket, user: User, state: AppState, scheme: String) {
    let mut receiver = state.channel.get_receiver();

    loop {
        tokio::select! {
            Some(msg) = socket.recv() => {
                match msg {
                    Ok(Message::Text(msg)) => {
                        let Ok(event) = serde_json::from_str::<Event>(&msg) else {
                            error!("Invalid event: {msg}");
                            continue;
                        };

                        if event.is_client_event() {
                            let event = event.update_user(user.clone());
                            let base_url = match &event {
                                Event::StartService { name, .. } => {
                                    build_base_url(&scheme, &state.config.service_domain, name)
                                }
                                _ => String::new(),
                            };
                            state.channel.send(event.with_base_url(base_url));
                        } else {
                            error!("Invalid client event: {msg}");
                        }
                    }
                    Ok(Message::Close(_)) => {
                        info!("Connection closed by client, user {user}");
                        break;
                    }
                    Err(e) => {
                        warn!("Error, closing connection: {e:?}, user {user}");
                        break;
                    }
                    _ => {
                        error!("Invalid message: {msg:?}, user {user}");
                    }
                }
            }
            event = receiver.recv() => {
                let event = match event {
                    Ok(event) => event,
                    // a burst of events must not pause the updates for this client
                    Err(RecvError::Lagged(_)) => continue,
                    Err(RecvError::Closed) => break,
                };

                if event.should_forward(&user) && let Ok(msg) = serde_json::to_string(&event) && let Err(e) = socket.send(Message::Text(msg.into())).await {
                            warn!("Socket error {e}, user {user}");
                            break;

                }
            }
            else => break,
        }
    }
}
