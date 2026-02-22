import type { HttpContext } from '@adonisjs/core/http'
import Backup from '#models/backup'
import Database from '#models/database'
import RestoreOperation from '#models/restore_operation'

export default class RestoraRestoreController {
  async index({ inertia, auth }: HttpContext) {
    const restores = await RestoreOperation.query()
      .where('created_by_user_id', auth.user!.id)
      .preload('destinationDatabase')
      .preload('backup')
      .orderBy('created_at', 'desc')

    const last20Backups = await Backup.query()
      .where('created_by_user_id', auth.user!.id)
      .where('status', 'completed')
      .orderBy('executed_at', 'desc')
      .limit(20)
      .preload('database')

    const databases = await Database.query()
      .where('created_by_user_id', auth.user!.id)
      .orderBy('created_at', 'desc')

    return inertia.render('restora/restore', {
      restores: restores.map((r) => r.serialize()),
      lastBackups: last20Backups.map((b) => b.serialize()),
      databases: databases.map((d) => d.serialize()),
    })
  }
}
