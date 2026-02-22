import vine from '@vinejs/vine'

export const createDestinationValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).maxLength(255),
    provider: vine.enum(['local', 's3']),
    localPath: vine.string().trim().optional(),
    s3Bucket: vine.string().trim().optional().requiredWhen('provider', '=', 's3'),
    s3Region: vine.string().trim().optional(),
    s3AccessKey: vine.string().trim().optional(),
    s3SecretKey: vine.string().optional(),
  }),
)
