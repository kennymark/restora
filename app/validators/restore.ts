import vine from '@vinejs/vine'

export const createRestoreValidator = vine.compile(
  vine.object({
    backupId: vine.string().trim().optional(),
    sourceFilePath: vine.string().trim().optional().requiredIfMissing('backupId'),
    destinationDatabaseId: vine.string().trim(),
  }),
)
