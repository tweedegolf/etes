import { Action, Commit, Executable, Service } from "./types";
import { ActionIcon, Button, Tooltip } from '@mantine/core';
import { IconRocket } from "@tabler/icons-react";
import React, { Dispatch, useEffect, useState } from 'react';
import { generateName, getServiceUrl } from "./util";
import { t } from './translations';

interface RunButtonProps {
  commit: Commit;
  words: string[];
  services: Service[];
  executables: Executable[];
  dispatch: Dispatch<Action>;
  // always show the label, also when an environment is already running
  full?: boolean;
}

export function RunButton({ commit, words, services, executables, dispatch, full }: RunButtonProps) {
  const [name, setName] = useState(generateName(words));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (loading) {
      const service = services.find((s) => s.executable.triggerHash === commit.hash && s.name === name);

      if (service && service.state === 'running') {
        window.open(getServiceUrl(service.name), '_blank');
        setLoading(false);
        setName(generateName(words));
      }
    }
  }, [loading, services]);

  const executable = executables.find((e: Executable) => e.triggerHash === commit.hash);

  if (!executable) {
    return (
      <Button
        color="gray"
        disabled
      >
        {t('notFound')}
      </Button>
    );
  }

  const onclick = () => {
    setLoading(true);
    dispatch({
      type: 'start_service',
      executable,
      name,
    });
  }

  // next to an open button, only the icon is shown
  if (!full && services.some((s) => s.executable.triggerHash === commit.hash && s.state === 'running')) {
    return (
      <Tooltip label={t('start')}>
        <ActionIcon size={36} w={48} color="darkblue" onClick={onclick} loading={loading} aria-label={t('start')}>
          <IconRocket size="24" />
        </ActionIcon>
      </Tooltip>
    );
  }

  return (
    <Button
      leftSection={<IconRocket size="24" />}
      color="darkblue"
      onClick={onclick}
      loading={loading}
    >
      {t('start')}
    </Button>
  );
}
