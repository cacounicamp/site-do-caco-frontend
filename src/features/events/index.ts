/** O que as outras features podem usar de `events`. */
export { EventSummaryCard } from './components/EventSummaryCard';
export type { EventSummary } from './api/eventsApi';
export { useEventTimeline, useManagedEvents, useMonthEvents } from './hooks/useEvents';
export { EVENT_STATUS, EVENT_TYPES } from './labels';
export { formatDay, formatTime, isSameDay } from './utils/dates';
