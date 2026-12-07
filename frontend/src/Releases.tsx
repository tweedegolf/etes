import { Title, Text, Anchor, Flex, Badge, Typography } from '@mantine/core';
import { Action, State } from "./types";
import React, { Dispatch, useState } from 'react';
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
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);

  if (state.github.releases.length === 0) {
    return null;
  }

  return (
    <Section title={t('latestVersion')}>
      <Flex direction="column" gap="xs" maw={700}>
        {/* only the latest release, the stable versions table in Commits lists more */}
        {state.github.releases.slice(0, 1).map((release) => (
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
              {release.descriptionHtml && (
                <>
                  {/* HTML rendered and sanitized by GitHub, collapsed to about four lines in index.css */}
                  <Typography
                    // measured while collapsed, the toggle is only shown when text is cut off
                    ref={(el: HTMLDivElement | null) => { if (el && !expanded) setOverflows(el.scrollHeight > el.clientHeight); }}
                    className="release-description"
                    data-expanded={expanded || undefined}
                    fz="sm"
                    dangerouslySetInnerHTML={{ __html: release.descriptionHtml }}
                  />
                  {overflows && <Anchor
                    component="button"
                    className="release-description-toggle"
                    size="sm"
                    c="#155eef"
                    underline="always"
                    aria-expanded={expanded}
                    onClick={() => setExpanded(!expanded)}
                  >
                    {t(expanded ? 'showLess' : 'showMore')}
                  </Anchor>}
                </>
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
