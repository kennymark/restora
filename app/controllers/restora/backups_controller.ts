import type { HttpContext } from '@adonisjs/core/http'
import logger from '@adonisjs/core/services/logger'
import RunBackup from '#jobs/run_backup'
import Backup from '#models/backup'
import { createBackupValidator } from '#validators/backup'

export default class RestoraBackupsController {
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

    logger.info({ backupId: backup.id, databaseId, type }, 'Backup created, dispatching run-backup job')
    await RunBackup.dispatch({ backupId: backup.id })

    if (type === 'scheduled' && scheduleCron) {
      await RunBackup.schedule({ backupId: backup.id })
        .id(`run-backup-schedule-${backup.id}`)
        .cron(scheduleCron)
        .run()
    }

    return response.created({ data: { backup } })
  }
}
