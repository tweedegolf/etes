import { Alert, Anchor, Box, Flex, MantineProvider, Text, Title } from '@mantine/core';
import { useEtes } from "./useEtes";
import theme from './theme';
import { PullTable } from './PullTable';
import { ServiceTable } from './ServiceTable';
import Releases from './Releases';
import Server from './Server';
import { IconCircleX } from '@tabler/icons-react';
import React, { useEffect } from 'react';
import Commits from './Commits';
import { t } from './translations';

export function App() {
  const { state, dispatch, localDispatch } = useEtes();

  useEffect(() => {
    window.document.title = state.title;
  }, [state.title]);

  return (
    <MantineProvider theme={theme}>
      <Flex direction="column" gap={36} p="md" pb={80} maw={1600} mx="auto">
        <Box component="header">
          <Flex justify="space-between" align="start" gap="md" wrap="wrap">
            <Title c="darkblue" order={1}>{state.title}</Title>
            <Server state={state} />
          </Flex>
          {state.intro && (
            <Text size="sm" maw={700} mt="md">
              {state.intro}
              {state.introLinkUrl && (
                <>
                  {' '}
                  <Anchor href={state.introLinkUrl} target="_blank" c="#155eef" underline="always" inherit>
                    {state.introLinkText || state.introLinkUrl} →
                  </Anchor>
                </>
              )}
            </Text>
          )}
          {state.error && (
            <Alert
              icon={<IconCircleX size={16} />}
              color="red"
              title={t('error')}
              onClose={() => localDispatch({ type: 'clear_error' })}
              withCloseButton
              mt="lg"
            >
              {state.error}
            </Alert>
          )}
        </Box>
        <Releases state={state} dispatch={dispatch} />
        <Commits state={state} dispatch={dispatch} />
        <PullTable state={state} dispatch={dispatch} />
        <ServiceTable state={state} dispatch={dispatch} />
      </Flex>
    </MantineProvider >
  )
}
