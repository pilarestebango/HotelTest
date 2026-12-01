/** Mock instrumentation using the event names from the assessment data. */
export type EventName =
  | 'account_start'
  | 'setup_saved'
  | 'setup_resumed'
  | 'room_saved'
  | 'field_validation_error'
  | 'booking_preview_opened'
  | 'channel_connection_status'
  | 'support_contact';

export function track(event: EventName, props: Record<string, unknown> = {}) {
  console.info(`[event] ${event}`, props);
}
