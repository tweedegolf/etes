use std::{collections::HashMap, env};

use anyhow::Result;
use serde::Deserialize;

#[derive(Debug, Clone, Deserialize)]
pub struct Config {
    // Page title and header
    pub title: String,
    // GitHub token, to circumvent API limits
    pub github_token: String,
    // GitHub owner / organisation
    pub github_owner: String,
    // GitHub repository name
    pub github_repo: String,
    // GitHub client ID and secret for OAuth
    pub github_client_id: String,
    pub github_client_secret: String,
    // OAuth callback URL
    pub authorize_url: String,
    // Parent domain under which services are served (e.g. "example.com").
    // The full service URL is built as `{scheme}://{name}.{service_domain}`.
    pub service_domain: String,
    // Session key for cookies
    pub session_key: String,
    // API key for binary uploads
    pub api_key: String,
    // Arguments passed to the binary, use {port} to interpolate the port number
    pub command_args: Vec<String>,
    // Environment variables passed to the binary
    pub command_env: HashMap<String, String>,
    // Emoji favicon or letter
    pub favicon: String,
    // List of words to combine into a unique service name
    pub words: Vec<String>,
    // Github user handles of admins
    pub admins: Vec<String>,
    // Maximum number of concurrent services
    pub max_services: usize,
    // Maximum number of concurrent services started by one user
    pub max_services_per_user: usize,
    // Port for the main HTTP server
    pub server_port: u16,
    // Port for the proxy server
    pub proxy_port: u16,
    // Branch names (besides the default branch) whose latest commit is shown
    // in the list of stable test versions and whose executable is never cleaned up
    #[serde(default)]
    pub branches: Vec<String>,
    // Interface language: "en" or "nl"
    pub language: String,
    // Introduction text shown below the title, followed by an optional link
    #[serde(default)]
    pub intro: String,
    #[serde(default)]
    pub intro_link_text: String,
    #[serde(default)]
    pub intro_link_url: String,
    // Text shown above the list of pull requests
    #[serde(default)]
    pub pulls_description: String,
}

impl Config {
    pub fn from_env() -> Result<&'static Config> {
        let config_file = env::var("ETES_CONFIG_FILE").unwrap_or("config.toml".to_string());

        let config: Config = config::Config::builder()
            .set_default("max_services", 1000)?
            .set_default("max_services_per_user", 20)?
            .set_default("server_port", 3000)?
            .set_default("proxy_port", 3001)?
            .set_default("language", "en")?
            .add_source(config::File::with_name(&config_file))
            .add_source(
                config::Environment::with_prefix("etes")
                    .try_parsing(true)
                    .list_separator(" ")
                    // without these, every value from the environment is parsed as a list
                    .with_list_parse_key("words")
                    .with_list_parse_key("admins")
                    .with_list_parse_key("branches")
                    .with_list_parse_key("command_args"),
            )
            .build()?
            .try_deserialize()?;

        Ok(Box::leak(Box::new(config)))
    }
}
