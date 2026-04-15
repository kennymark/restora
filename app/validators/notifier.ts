import vine from '@vinejs/vine'

const TRIGGER_EVENT_KEYS = [
  'backup.success',
  'backup.failed',
  'restore.success',
  'restore.failed',
] as const

export const createNotifierValidator = vine.compile(
  vine.object({
    type: vine.enum(['slack', 'telegram', 'webhook']),
    name: vine.string().trim().minLength(1).maxLength(255),
    webhookUrl: vine.string().trim().optional().requiredWhen('type', '=', 'slack'),
    botToken: vine.string().trim().optional().requiredWhen('type', '=', 'telegram'),
    chatId: vine.string().trim().optional().requiredWhen('type', '=', 'telegram'),
    url: vine.string().trim().optional().requiredWhen('type', '=', 'webhook'),
    method: vine.enum(['POST', 'PUT', 'PATCH']).optional(),
    headersJson: vine.string().trim().optional(),
  }),
)

/** Partial update: include only fields to change. Empty strings for secrets/URLs keep existing values. */
export const updateNotifierValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).maxLength(255).optional(),
    triggerEvents: vine.array(vine.enum(TRIGGER_EVENT_KEYS)).optional(),
    webhookUrl: vine.string().trim().optional(),
    botToken: vine.string().trim().optional(),
    chatId: vine.string().trim().optional(),
    url: vine.string().trim().optional(),
    method: vine.enum(['POST', 'PUT', 'PATCH']).optional(),
    headersJson: vine.string().optional(),
  }),
)
