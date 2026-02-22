/**
 * Predefined backup schedules. Backups use pg_dump and can be one-time or scheduled via cron.
 */
export const PREDEFINED_SCHEDULES = [
  { label: 'Every morning', cron: '0 6 * * *', value: '0 6 * * *' },
  { label: 'Once a week', cron: '0 0 * * 0', value: '0 0 * * 0' },
  { label: 'Once a month', cron: '0 0 1 * *', value: '0 0 1 * *' },
] as const

export type PredefinedScheduleValue = (typeof PREDEFINED_SCHEDULES)[number]['value']
