const TEST_MESSAGE = 'Restora test notification — if you see this, your notifier is working.'

type SlackConfig = { webhookUrl: string }
type TelegramConfig = { botToken: string; chatId: string }
type WebhookConfig = { url: string; method?: string; headers?: Record<string, string> }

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
  const method = (config.method ?? 'POST').toUpperCase()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...config.headers,
  }
  const res = await fetch(config.url, {
    method,
    headers,
    body: JSON.stringify({
      event: 'test',
      message: TEST_MESSAGE,
      source: 'restora',
      timestamp: new Date().toISOString(),
    }),
  })
  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Webhook failed (${res.status}): ${body || res.statusText}`)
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
