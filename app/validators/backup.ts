import vine from '@vinejs/vine'

export const createBackupValidator = vine.compile(
  vine.object({
    databaseId: vine.string().trim(),
    destinationId: vine.string().trim(),
    type: vine.enum(['one_time', 'scheduled']),
    scheduleCron: vine.string().trim().optional(),
    webhookEnabled: vine.boolean().optional(),
  }),
)
