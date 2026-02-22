import vine from '@vinejs/vine'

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
