import React from 'react';
import { Flex, Avatar, Tooltip, Text, Anchor, VisuallyHidden } from '@mantine/core';
import { State } from './types';
import { formatFileSize, isGitHubUser } from './util';
import { IconBolt, IconBoltOff, IconBrandGithub } from '@tabler/icons-react';
import { t } from './translations';

interface ServerProps {
  state: State;
}

// Server state indicators and login, shown at the top right of the page
export default function Server({ state }: ServerProps) {
  const connected = state.websocket?.readyState === WebSocket.OPEN;

  return (
    <Flex gap="md" align="center" wrap="wrap" justify="end" mih={44}>
      <Tooltip label={t(connected ? 'connected' : 'disconnected')}>
        <Flex role="status" gap={4} align="center" c={connected ? 'dimmed' : 'red'} className="cursor-default no-wrap">
          <Text>
            {t('liveUpdates')}
            <VisuallyHidden>: {t(connected ? 'connected' : 'disconnected')}</VisuallyHidden>
          </Text>
          {connected ? <IconBolt size={24} /> : <IconBoltOff size={24} />}
        </Flex>
      </Tooltip>
      {state.memory && (
        <Text c="dimmed" className="no-wrap" visibleFrom="md">
          {t('memoryUsage')} {formatFileSize(state.memory.used)} / {formatFileSize(state.memory.total)}
        </Text>
      )}
      {isGitHubUser(state.user) ? (
        <Flex gap={4} align="center">
          <Tooltip label={state.user.name}>
            <Avatar src={state.user.avatar_url} alt={state.user.name} size="2rem" />
          </Tooltip>
          <Anchor href="/etes/logout" underline="always" className="no-wrap" onClick={() => window.location.reload()}>
            {t('logout')}
          </Anchor>
        </Flex>
      ) : (
        <Flex gap={4} align="center" c="darkblue">
          <IconBrandGithub size={20} />
          <Anchor href="/etes/login" underline="always" className="no-wrap" onClick={() => window.location.reload()}>
            {t('login')}
          </Anchor>
        </Flex>
      )}
    </Flex>
  );
}
