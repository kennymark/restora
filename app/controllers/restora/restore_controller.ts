import type { HttpContext } from '@adonisjs/core/http'
import RestoreOperation from '#models/restore_operation'
import { createRestoreValidator } from '#validators/restore'

export default class RestoraRestoreController {
  async store({ request, response, auth }: HttpContext) {
    const { backupId, sourceFilePath, destinationDatabaseId } =
      await request.validateUsing(createRestoreValidator)

    const restore = await RestoreOperation.create({
      backupId: backupId && backupId.length > 0 ? backupId : null,
      sourceFilePath: sourceFilePath && sourceFilePath.length > 0 ? sourceFilePath : null,
      destinationDatabaseId,
      status: 'pending',
      createdByUserId: auth.user!.id,
    })

    return response.created({ data: { restore: restore.serialize() } })
  }
}
