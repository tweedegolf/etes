import { Title, Text, Anchor, Flex, Badge } from '@mantine/core';
import { Action, State } from "./types";
import React, { Dispatch } from 'react';
import DateTime from './DateTime';
import { RunButton } from './RunButton';
import { OpenButton } from './OpenButton';
import Section from './Section';
import { t } from './translations';

interface ReleasesProps {
  state: State;
  dispatch: Dispatch<Action>;
}

export default function Releases({ state, dispatch }: ReleasesProps) {
  if (state.github.releases.length === 0) {
    return null;
  }

  return (
    <Section title={t('latestVersion')}>
      <Flex direction="column" gap="xs" maw={700}>
        {state.github.releases.map((release) => (
          <Flex key={release.tagName} direction="column" gap="md" p="md" bg="#e7eef9">
            <Flex direction="column" gap="xs">
              <Flex gap="xs" align="center" wrap="wrap">
                <Anchor href={release.url} target="_blank" c="black">
                  <Title order={3}>{release.name || release.tagName}</Title>
                </Anchor>
                {release.isPrerelease && (
                  <Badge variant="outline" color="#d4690b" bg="white" tt="none">{t('prerelease')}</Badge>
                )}
                <Text size="sm" ml="auto">
                  <DateTime date={release.createdAt} />
                </Text>
              </Flex>
              {release.description && (
                // shortcut: release notes are shown as plain text, render markdown when releases need formatting
                <Text size="sm" lineClamp={6} style={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{release.description}</Text>
              )}
            </Flex>
            <Flex gap="xs" wrap="wrap">
              {state.words.length > 0 && (
                <RunButton
                  commit={release.commit}
                  words={state.words}
                  services={state.services}
                  executables={state.executables}
                  dispatch={dispatch}
                  full
                />
              )}
              <OpenButton
                state={state}
                commitHash={release.commit.hash}
                variant="white"
              />
            </Flex>
          </Flex>
        ))}
        <Text size="sm">
          <Anchor href={`${state.baseUrl}/releases`} target="_blank" c="#155eef" underline="always" inherit>
            {t('allReleases')} →
          </Anchor>
        </Text>
      </Flex>
    </Section>
  );
}
