import type { WebhookPayload } from '#types/webhook'

const TEST_MESSAGE = 'Restora test notification — if you see this, your notifier is working.'

export type BackupEventPayload = {
  event: 'backup.success' | 'backup.failed'
  backupId: string
  databaseName: string
  status: string
  durationSeconds?: number
  sizeBytes?: number
  error?: string
  timestamp: string
}

type SlackConfig = { webhookUrl: string }
type TelegramConfig = { botToken: string; chatId: string }
type WebhookConfig = { url: string; method?: string; headers?: Record<string, string> }

function assertAbsoluteHttpUrl(url: string, label: string): void {
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error(`${label} must use http:// or https://`)
    }
  } catch {
    throw new Error(
      `${label} must be a full URL (e.g. https://example.com/webhooks/…). Relative paths are not allowed.`,
    )
  }
}

function formatBackupMessage(payload: BackupEventPayload): string {
  const parts = [
    `Backup ${payload.status}`,
    `Database: ${payload.databaseName}`,
    `Backup ID: ${payload.backupId}`,
    payload.durationSeconds != null ? `Duration: ${payload.durationSeconds}s` : null,
    payload.sizeBytes != null ? `Size: ${(payload.sizeBytes / 1024).toFixed(1)} KB` : null,
    payload.error ? `Error: ${payload.error}` : null,
  ].filter(Boolean)
  return parts.join(' • ')
}

function backupEventToWebhookPayload(payload: BackupEventPayload, message: string): WebhookPayload {
  const event =
    payload.event === 'backup.success' ? ('event.success' as const) : ('event.failed' as const)
  return {
    event,
    operation: 'backup',
    database: payload.databaseName,
    timestamp: payload.timestamp,
    backupId: payload.backupId,
    message,
  }
}

function testWebhookPayload(): WebhookPayload {
  return {
    event: 'event.test',
    operation: 'backup',
    database: '__restora_test__',
    timestamp: new Date().toISOString(),
    message: TEST_MESSAGE,
  }
}

export async function sendSlackTest(config: SlackConfig): Promise<void> {
  const res = await fetch(config.webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: TEST_MESSAGE }),
  })
  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Slack webhook failed (${res.status}): ${body || res.statusText}`)
  }
}

export async function sendTelegramTest(config: TelegramConfig): Promise<void> {
  const url = `https://api.telegram.org/bot${config.botToken}/sendMessage`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: config.chatId,
      text: TEST_MESSAGE,
    }),
  })
  const data = (await res.json()) as { ok?: boolean; description?: string }
  if (!res.ok || !data.ok) {
    throw new Error(data.description || `Telegram API error (${res.status})`)
  }
}

export async function sendWebhookTest(config: WebhookConfig): Promise<void> {
  assertAbsoluteHttpUrl(config.url, 'Webhook URL')
  const method = (config.method ?? 'POST').toUpperCase()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...config.headers,
  }

  const body: WebhookPayload = testWebhookPayload()

  const res = await fetch(config.url, {
    method,
    headers,
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`Webhook failed (${res.status}): ${errText || res.statusText}`)
  }
}

export async function sendNotifierTest(
  type: 'slack' | 'telegram' | 'webhook',
  config: Record<string, unknown>,
): Promise<void> {
  if (type === 'slack') {
    const webhookUrl = config.webhookUrl as string
    if (!webhookUrl) throw new Error('Slack webhook URL is missing')
    await sendSlackTest({ webhookUrl })
    return
  }

  if (type === 'telegram') {
    const botToken = config.botToken as string
    const chatId = config.chatId as string
    if (!botToken || !chatId) throw new Error('Telegram bot token or chat ID is missing')
    await sendTelegramTest({ botToken, chatId })
    return
  }

  if (type === 'webhook') {
    const url = config.url as string
    if (!url) throw new Error('Webhook URL is missing')
    await sendWebhookTest({
      url,
      method: config.method as string | undefined,
      headers: config.headers as Record<string, string> | undefined,
    })
    return
  }
  throw new Error(`Unknown notifier type: ${type}`)
}

/**
 * Send a backup event to a single notifier. Config must be decrypted.
 */
export async function sendBackupEventToNotifier(
  type: 'slack' | 'telegram' | 'webhook',
  config: Record<string, unknown>,
  payload: BackupEventPayload,
): Promise<void> {
  const text = formatBackupMessage(payload)

  if (type === 'slack') {
    const webhookUrl = config.webhookUrl as string
    if (!webhookUrl) return
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    })
    if (!res.ok) {
      const body = await res.text()
      throw new Error(`Slack webhook failed (${res.status}): ${body || res.statusText}`)
    }
    return
  }

  if (type === 'telegram') {
    const botToken = config.botToken as string
    const chatId = config.chatId as string
    if (!botToken || !chatId) return
    const url = `https://api.telegram.org/bot${botToken}/sendMessage`
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    })
    const data = (await res.json()) as { ok?: boolean }
    if (!res.ok || !data.ok) throw new Error(`Telegram API error (${res.status})`)
    return
  }

  if (type === 'webhook') {
    const url = config.url as string
    if (!url) return
    assertAbsoluteHttpUrl(url, 'Webhook URL')
    const method = ((config.method as string) ?? 'POST').toUpperCase()
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(config.headers as Record<string, string>),
    }
    const body: WebhookPayload = backupEventToWebhookPayload(payload, text)
    const res = await fetch(url, {
      method,
      headers,
      body: JSON.stringify(body),
    })
    if (!res.ok) {
      const body = await res.text()
      throw new Error(`Webhook failed (${res.status}): ${body || res.statusText}`)
    }
    return
  }
}
