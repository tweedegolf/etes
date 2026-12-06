import React from 'react';
import { Tooltip } from "@mantine/core";
import { language } from './translations';

const DATE_FORMAT = new Intl.DateTimeFormat('sv-SE', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

const RELATIVE_FORMAT = new Intl.RelativeTimeFormat(language);

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return RELATIVE_FORMAT.format(-days, 'day');
  }

  if (hours > 0) {
    return RELATIVE_FORMAT.format(-hours, 'hour');
  }

  if (minutes > 0) {
    return RELATIVE_FORMAT.format(-minutes, 'minute');
  }

  return RELATIVE_FORMAT.format(-seconds, 'second');
}

export default function DateTime({ date }: { date: string }) {
  // international date / time format (apparently Sweden does it right)
  const full = DATE_FORMAT.format(new Date(date));

  return (
    <Tooltip label={full}>
      <time dateTime={date} className="cursor-default no-wrap">{timeAgo(new Date(date))}</time>
    </Tooltip>
  );
}
