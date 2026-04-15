/** Webhook event types: lifecycle signal for backup/restore, plus a one-off connection test. */
export type WebhookEventType =
  | 'event.success'
  | 'event.failed'
  | 'event.interrupted'
  | 'event.test'

export type WebhookOperationType = 'backup' | 'restore'

/**
 * JSON body Restora POSTs/PUTs to user-configured webhook URLs.
 *
 * Requirements:
 * - **Full absolute URL** only (`https://…` or `http://…`). Relative paths are rejected so
 *   requests are not accidentally sent to your own Restora host (which can surface as odd404s).
 * - Use the exact URL your provider documents. Restora does not substitute tokens into the URL.
 *
 * If the remote API returns `Token "…" not found`, that value almost always comes from **your**
 * URL path/query or their dashboard — not from this JSON. We use **`backupId`** (not `id`) so it is
 * not mistaken for a provider webhook token.
 * so generic `id` fields are not confused with a provider’s webhook token.
 */
export interface WebhookPayload {
  event: WebhookEventType
  operation: WebhookOperationType
  database: string
  timestamp: string
  /** Restora backup id when this event refers to a backup run. Omitted for `event.test`. */
  backupId?: string
  message?: string
}
