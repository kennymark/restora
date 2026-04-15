import vine from '@vinejs/vine'

export const updateDatabaseNotifiersValidator = vine.compile(
  vine.object({
    notifierIds: vine.array(vine.string().trim().minLength(1)).optional(),
  }),
)
