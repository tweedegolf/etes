import React from 'react';
import { Anchor, Text, Tooltip } from "@mantine/core";

export default function CommitHash({ baseUrl, commitHash }: { baseUrl: string, commitHash: string }) {
  return (
    <Anchor
      href={`${baseUrl}/commit/${commitHash}`}
      target="_blank"
      mr="sm"
    >
      <Tooltip label={commitHash}>
        <Text span ff="monospace" size="xs">
          {commitHash.slice(0, 8)}
        </Text>
      </Tooltip>
    </Anchor>
  );
}
