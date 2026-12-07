import { Text, Anchor, Flex, Table } from '@mantine/core';
import { Action, Branch, State } from "./types";
import React, { Dispatch } from 'react';
import DateTime from './DateTime';
import CommitHash from './CommitHash';
import { RunButton } from './RunButton';
import { OpenButton } from './OpenButton';
import Section from './Section';
import { t } from './translations';

interface CommitsProps {
  state: State;
  dispatch: Dispatch<Action>;
}

// Stable versions: the latest release and the configured branches, or all
// releases when no branches are configured. Latest versions: the default branch.
export default function Commits({ state, dispatch }: CommitsProps) {
  // a configured branch that is also the default branch is only listed under latest versions
  const branches = state.github.branches.filter((branch) => branch.name !== state.github.defaultBranch);
  const releases = state.github.releases.slice(0, branches.length > 0 ? 1 : undefined).map((release) => ({
    name: release.tagName,
    commit: { ...release.commit, date: release.createdAt, message: release.name || release.tagName, url: release.url },
  }));

  return (
    <>
      <CommitTable title={t('stableVersions')} rows={[...releases, ...branches]} state={state} dispatch={dispatch} />
      <CommitTable
        title={t('latestVersions')}
        rows={state.github.commits.map((commit) => ({ name: state.github.defaultBranch, commit }))}
        state={state}
        dispatch={dispatch}
      />
    </>
  );
}

function CommitTable({ title, rows, state, dispatch }: CommitsProps & { title: string, rows: Branch[] }) {
  if (rows.length === 0) {
    return null;
  }

  return (
    <Section title={title} count={rows.length}>
      <Table>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>{t('branch')}</Table.Th>
            <Table.Th visibleFrom="sm">{t('latestCommit')}</Table.Th>
            <Table.Th visibleFrom="sm">{t('created')}</Table.Th>
            <Table.Th visibleFrom="md">{t('commit')}</Table.Th>
            <Table.Th></Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map(({ name, commit }) => (
            <Table.Tr key={`${name}-${commit.hash}`}>
              <Table.Td fw={700} className="no-wrap">{name}</Table.Td>
              <Table.Td className="fill-cell" visibleFrom="sm">
                <Anchor href={commit.url} target="_blank">
                  <Text size="sm" truncate="end">{commit.message}</Text>
                </Anchor>
              </Table.Td>
              <Table.Td visibleFrom="sm">
                <DateTime date={commit.date} />
              </Table.Td>
              <Table.Td visibleFrom="md">
                <CommitHash baseUrl={state.baseUrl} commitHash={commit.hash} />
              </Table.Td>
              <Table.Td>
                <Flex gap="xs" justify="end">
                  <OpenButton state={state} commitHash={commit.hash} />
                  {state.words.length > 0 && (
                    <RunButton
                      commit={commit}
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
  );
}
