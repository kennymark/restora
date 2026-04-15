import type { HttpContext } from '@adonisjs/core/http'
import logger from '@adonisjs/core/services/logger'
import { runBackupJob } from '#boss/jobs/run_backup'
import Backup from '#models/backup'
import Database from '#models/database'
import Destination from '#models/destination'
import { PREDEFINED_SCHEDULES } from '#utils/schedules'
import { createBackupValidator } from '#validators/backup'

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
      backups,
      databases,
      destinations,
      predefinedSchedules: PREDEFINED_SCHEDULES,
    })
  }

  async store({ request, response, auth }: HttpContext) {
    const { databaseId, destinationId, type: typeParam, scheduleCron, webhookEnabled } =
      await request.validateUsing(createBackupValidator)

    const type = typeParam ?? 'one_time'

    const backup = await Backup.create({
      databaseId,
      destinationId,
      type,
      scheduleCron: type === 'scheduled' ? (scheduleCron ?? null) : null,
      status: 'pending',
      webhookEnabled: webhookEnabled ?? true,
      createdByUserId: auth.user!.id,
    })

    logger.info({ backupId: backup.id, databaseId, type }, 'Backup created, scheduling run-backup job')
    await runBackupJob.schedule({ backupId: backup.id })

    if (type === 'scheduled' && scheduleCron) {
      await runBackupJob.scheduleCron(scheduleCron, { backupId: backup.id })
    }

    return response.created({ data: { backup } })
  }
}
