import type { HttpContext } from '@adonisjs/core/http'
import Backup from '#models/backup'
import Database from '#models/database'
import RestoreOperation from '#models/restore_operation'
import { createRestoreValidator } from '#validators/restore'

export default class RestoraRestoreController {
  async index({ inertia, auth }: HttpContext) {
    const restores = await RestoreOperation.query()
      .where('created_by_user_id', auth.user!.id)
      .preload('destinationDatabase')
      .preload('backup')
      .orderBy('created_at', 'desc')

    const lastBackups = await Backup.query()
      .where('created_by_user_id', auth.user!.id)
      .where('status', 'completed')
      .orderBy('executed_at', 'desc')
      .limit(20)
      .preload('database')

    const databases = await Database.query()
      .where('created_by_user_id', auth.user!.id)
      .orderBy('created_at', 'desc')

    return inertia.render('restora/restore', {
      restores,
      lastBackups,
      databases,
    })
  }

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
