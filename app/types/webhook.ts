/** Webhook event types: exactly one per backup or restore lifecycle event. */
export type WebhookEventType = 'event.success' | 'event.failed' | 'event.interrupted'

export type WebhookOperationType = 'backup' | 'restore'

export interface WebhookPayload {
  event: WebhookEventType
  operation: WebhookOperationType
  database: string
  timestamp: string
  id?: string
  message?: string
}
