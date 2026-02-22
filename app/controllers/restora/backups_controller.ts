import type { HttpContext } from '@adonisjs/core/http'
import Backup from '#models/backup'
import Database from '#models/database'
import Destination from '#models/destination'
import { PREDEFINED_SCHEDULES } from '#utils/schedules'

export default class RestoraBackupsController {
  async index({ inertia, auth }: HttpContext) {
    const backups = await Backup.query()
      .where('created_by_user_id', auth.user!.id)
      .preload('database')
      .preload('destination')
      .orderBy('created_at', 'desc')

    const databases = await Database.query()
      .where('created_by_user_id', auth.user!.id)
      .orderBy('created_at', 'desc')

    const destinations = await Destination.query()
      .where('created_by_user_id', auth.user!.id)
      .orderBy('created_at', 'desc')

    return inertia.render('restora/backups', {
      backups: backups.map((b) => b.serialize()),
      databases: databases.map((d) => d.serialize()),
      destinations: destinations.map((d) => d.serialize()),
      predefinedSchedules: PREDEFINED_SCHEDULES,
    })
  }
}
