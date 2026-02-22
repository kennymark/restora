import vine from '@vinejs/vine'

export const createDatabaseValidator = vine.compile(
  vine.object({
    name: vine.string().trim().maxLength(255).optional(),
    type: vine.enum(['postgres', 'mysql', 'mongodb', 'redis']).optional(),
    connectionUrl: vine.string().trim().optional(),
    host: vine
      .string()
      .trim()
      .minLength(1)
      .maxLength(255)
      .optional()
      .requiredIfMissing('connectionUrl'),
    port: vine.number().min(1).max(65535).optional().requiredIfMissing('connectionUrl'),
    databaseName: vine
      .string()
      .trim()
      .minLength(1)
      .maxLength(255)
      .optional()
      .requiredIfMissing('connectionUrl'),
    username: vine
      .string()
      .trim()
      .minLength(1)
      .maxLength(255)
      .optional()
      .requiredIfMissing('connectionUrl'),
    password: vine.string().optional().requiredIfMissing('connectionUrl'),
  }),
)
