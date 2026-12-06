import { ActionIcon, Anchor, Avatar, Badge, Flex, Loader, Text, Table, Tooltip } from '@mantine/core';
import { Action, Pull, State, WorkflowStatus } from "./types";
import { RunButton } from './RunButton';
import React, { Dispatch } from 'react';
import { IconAlertTriangle, IconCheck, IconRefresh } from '@tabler/icons-react';
import DateTime from './DateTime';
import CommitHash from './CommitHash';
import { OpenButton } from './OpenButton';
import { statusColor } from './util';
import Section from './Section';
import { t } from './translations';

interface PullTableProps {
  state: State;
  dispatch: Dispatch<Action>;
}

function statusIcon(status: WorkflowStatus) {
  switch (status) {
    case 'SUCCESS':
      return <IconCheck size={10} />;
    case 'FAILURE':
    case 'ERROR':
      return <IconAlertTriangle size={10} />;
    case 'PENDING':
    case 'EXPECTED':
      return <Loader color={statusColor(status)} size={10} />;
  }
}

export function PullTable({ state, dispatch }: PullTableProps) {
  return (
    <Section
      title={t('pullRequests')}
      count={state.github.pulls.length}
      action={
        <Tooltip label={t('refresh')}>
          <ActionIcon
            variant="subtle"
            aria-label={t('refresh')}
            onClick={() => dispatch({ type: 'github_refresh' })}
            loading={state.githubLoading}
          >
            <IconRefresh size={16} />
          </ActionIcon>
        </Tooltip>
      }
    >
      {state.pullsDescription && <Text size="sm" mb="md">{state.pullsDescription}</Text>}
      <Table>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>{t('prNumber')}</Table.Th>
            <Table.Th>{t('description')}</Table.Th>
            <Table.Th visibleFrom="sm">{t('author')}</Table.Th>
            <Table.Th visibleFrom="md">{t('commit')}</Table.Th>
            <Table.Th visibleFrom="md">{t('buildCommit')}</Table.Th>
            <Table.Th visibleFrom="md">{t('created')}</Table.Th>
            <Table.Th visibleFrom="sm">{t('checks')}</Table.Th>
            <Table.Th></Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {state.github.pulls.map((pull: Pull) => (
            <Table.Tr key={pull.number}>
              <Table.Td>
                <Anchor href={`${state.baseUrl}/pull/${pull.number}`} target="_blank" size="sm">
                  {pull.number}
                </Anchor>
              </Table.Td>
              <Table.Td className="fill-cell">
                <Anchor href={`${state.baseUrl}/pull/${pull.number}`} target="_blank">
                  <Text size="sm" truncate="end">{pull.title}</Text>
                </Anchor>
              </Table.Td>
              <Table.Td visibleFrom="sm">
                {pull.author && (
                  <Tooltip label={pull.author.login}>
                    <Avatar src={pull.author.avatarUrl} alt={pull.author.login} size="2rem" />
                  </Tooltip>
                )}
              </Table.Td>
              <Table.Td visibleFrom="md">
                <CommitHash baseUrl={state.baseUrl} commitHash={pull.commit.hash} />
              </Table.Td>
              <Table.Td visibleFrom="md">
                {state.executables.filter((e) => e.triggerHash === pull.commit.hash).map((e) => (
                  <CommitHash key={e.hash} baseUrl={state.baseUrl} commitHash={e.hash} />
                ))}
              </Table.Td>
              <Table.Td visibleFrom="md">
                <DateTime date={pull.createdAt} />
              </Table.Td>
              <Table.Td visibleFrom="sm">
                <Anchor
                  href={`${state.baseUrl}/pull/${pull.number}/checks`}
                  target="_blank"
                >
                  <Badge
                    variant="outline"
                    className="cursor-pointer"
                    tt="none"
                    color={statusColor(pull.status)}
                    leftSection={statusIcon(pull.status)}
                  >
                    {t(pull.status)}
                  </Badge>
                </Anchor>
              </Table.Td>
              <Table.Td>
                <Flex gap="xs" justify="end">
                  <OpenButton state={state} commitHash={pull.commit.hash} />
                  {state.words.length > 0 && (
                    <RunButton
                      commit={pull.commit}
                      words={state.words}
                      services={state.services}
                      executables={state.executables}
                      dispatch={dispatch}
                    />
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
