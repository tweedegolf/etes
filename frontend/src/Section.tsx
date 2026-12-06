import React, { ReactNode } from 'react';
import { Badge, Box, Flex, Title } from '@mantine/core';

interface SectionProps {
  title: string;
  count?: number;
  // shown next to the title
  action?: ReactNode;
  children: ReactNode;
}

export default function Section({ title, count, action, children }: SectionProps) {
  return (
    <Box component="section">
      <Flex gap="xs" align="center" mb="md">
        <Title order={2}>{title}</Title>
        {count !== undefined && <Badge size="xl" variant="light">{count}</Badge>}
        {action}
      </Flex>
      {children}
    </Box>
  );
}
