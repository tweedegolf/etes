import { Anchor, Avatar, Badge, Button, Flex, Table, Text, Tooltip } from '@mantine/core';
import { Action, Service, State } from './types';
import React, { Dispatch } from 'react';
import { getServiceUrl, isGitHubUser } from './util';
import { IconExternalLink, IconHandStop } from '@tabler/icons-react';
import DateTime from './DateTime';
import CommitHash from './CommitHash';
import { PullRequest } from './PullRequest';
import Section from './Section';
import { t } from './translations';

interface PullTableProps {
  state: State;
  dispatch: Dispatch<Action>;
}

function renderState(service: Service) {
  switch (service.state) {
    case 'running':
      return <Badge variant="outline" color="green" tt="none">{t('running')}</Badge>
    case 'pending':
      return <Badge variant="outline" color="orange" tt="none">{t('pending')}</Badge>
    case 'error':
      return (
        <Tooltip label={service.error}>
          <Badge variant="outline" color="red" tt="none">{t('error')}</Badge>
        </Tooltip>
      );
    default:
      return <Badge variant="outline" color="gray" tt="none">{t('unknown')}</Badge>
  }
}

export function ServiceTable({ state, dispatch }: PullTableProps) {
  if (state.services.length === 0) {
    return null;
  }

  return (
    <Section title={t('activeEnvironments')} count={state.services.length}>
      <Table>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>{t('url')}</Table.Th>
            <Table.Th visibleFrom="sm">{t('startedBy')}</Table.Th>
            <Table.Th visibleFrom="md">{t('commit')}</Table.Th>
            <Table.Th visibleFrom="md">{t('created')}</Table.Th>
            <Table.Th visibleFrom="sm">{t('state')}</Table.Th>
            <Table.Th></Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {state.services.map((service: Service) => (
            <Table.Tr key={service.name}>
              <Table.Td className="fill-cell">
                <Anchor href={getServiceUrl(service.name)} target="_blank">
                  <Text size="sm" truncate="end">{getServiceUrl(service.name)}</Text>
                </Anchor>
              </Table.Td>
              <Table.Td visibleFrom="sm">
                {isGitHubUser(service.creator) ? (
                  <Tooltip label={service.creator.name} key={service.creator.login}>
                    <Avatar src={service.creator.avatar_url} alt={service.creator.name} size="2rem" />
                  </Tooltip>
                ) : (
                  <Text size="xs" c="dimmed">{t('anonymous')}</Text>
                )}
              </Table.Td>
              <Table.Td visibleFrom="md">
                <Flex gap="sm" align="center">
                  <CommitHash baseUrl={state.baseUrl} commitHash={service.executable.hash} />
                  {state.github.pulls
                    .filter((pull) => pull.commit.hash === service.executable.triggerHash)
                    .map((pull) => (
                      <PullRequest
                        baseUrl={state.baseUrl}
                        number={pull.number}
                        title={pull.title}
                      />
                    ))}
                </Flex>
              </Table.Td>
              <Table.Td visibleFrom="md">
                <DateTime date={service.createdAt} />
              </Table.Td>
              <Table.Td visibleFrom="sm">{renderState(service)}</Table.Td>
              <Table.Td>
                <Flex gap="xs" justify="end">
                  {(service.creator === state.user || state.isAdmin) && (
                    <Button
                      leftSection={<IconHandStop size={14} />}
                      color={service.state === 'running' ? 'red' : 'gray'}
                      variant="outline"
                      onClick={() => dispatch({
                        type: 'stop_service',
                        name: service.name,
                      })}
                    >
                      {t('stop')}
                    </Button>
                  )}
                  {service?.state === 'running' && (
                    <Button
                      component="a"
                      target="_blank"
                      rightSection={<IconExternalLink size={14} />}
                      color="darkblue"
                      variant="light"
                      href={getServiceUrl(service.name)}
                      loading={service.state !== 'running'}
                    >
                      {t('open')}
                    </Button>
                  )}
                </Flex>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Section>
  )
}
