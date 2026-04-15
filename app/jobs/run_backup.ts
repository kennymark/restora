import { join } from 'node:path'
import app from '@adonisjs/core/services/app'
import encryption from '@adonisjs/core/services/encryption'
import logger from '@adonisjs/core/services/logger'
import { exponentialBackoff, Job } from '@adonisjs/queue'
import type { JobOptions } from '@adonisjs/queue/types'
import { DateTime } from 'luxon'
import Backup from '#models/backup'
import Database from '#models/database'
import type { BackupEventPayload } from '#services/notifier_service'
import { sendBackupEventToNotifier } from '#services/notifier_service'
import { pgDump } from '#services/pg_backup_service'

/** Default backup directory when destination has no path (writable by the app). */
const DEFAULT_BACKUP_PATH = app.makePath('storage/backups')

interface RunBackupPayload {
  backupId: string
}

async function notifyBackupEvent(
  backup: Backup,
  event: 'backup.success' | 'backup.failed',
  payload: Omit<BackupEventPayload, 'event' | 'timestamp'>,
): Promise<void> {
  const database = await Database.query()
    .where('id', backup.databaseId)
    .preload('notifiers')
    .firstOrFail()

  const fullPayload: BackupEventPayload = {
    ...payload,
    event,
    timestamp: new Date().toISOString(),
  }

  for (const notifier of database.notifiers) {
    const events = notifier.triggerEvents ?? []
    if (!events.includes(event)) continue

    let config: Record<string, unknown> = {}
    if (notifier.configEncrypted) {
      try {
        config = encryption.decrypt(notifier.configEncrypted) as Record<string, unknown>
      } catch {
        logger.warn({ notifierId: notifier.id }, 'Failed to decrypt notifier config, skipping')
        continue
      }
    }

    try {
      await sendBackupEventToNotifier(
        notifier.type as 'slack' | 'telegram' | 'webhook',
        config,
        fullPayload,
      )
    } catch (err) {
      logger.error(
        { err, notifierId: notifier.id, event },
        'Failed to send backup event to notifier',
      )
    }
  }
}

export default class RunBackup extends Job<RunBackupPayload> {
  static options: JobOptions = {
    name: 'run-backup',
    queue: 'default',
    maxRetries: 3,
    retry: {
      backoff: exponentialBackoff({ baseDelay: '60s', maxDelay: '30m' }),
    },
  }

  async execute() {
    const { backupId } = this.payload
    logger.info({ backupId }, 'run-backup job started')

    const backup = await Backup.query()
      .where('id', backupId)
      .preload('database')
      .preload('destination')
      .firstOrFail()

    const dest = backup.destination
    if (dest.provider !== 'local') {
      throw new Error('Only local destinations are supported for backup execution')
    }

    const outputPath = join(DEFAULT_BACKUP_PATH, `${backup.id}.dump`)

    await backup.merge({ status: 'running' }).save()
    const startedAt = Date.now()

    try {
      const result = await pgDump({
        database: backup.database,
        outputPath,
        customFormat: true,
      })

      const durationSeconds = Math.round((Date.now() - startedAt) / 1000)
      await backup
        .merge({
          status: 'completed',
          sizeBytes: result.sizeBytes,
          durationSeconds,
          executedAt: DateTime.now(),
        })
        .save()
      logger.info(
        { backupId, sizeBytes: result.sizeBytes, durationSeconds },
        'run-backup job completed',
      )
      await notifyBackupEvent(backup, 'backup.success', {
        backupId: backup.id,
        databaseName: backup.database.name ?? backup.database.databaseName,
        status: 'completed',
        durationSeconds,
        sizeBytes: result.sizeBytes,
      })
    } catch (err) {
      await backup.merge({ status: 'failed' }).save()
      logger.error({ err, backupId }, 'run-backup job failed')
      await notifyBackupEvent(backup, 'backup.failed', {
        backupId: backup.id,
        databaseName: backup.database.name ?? backup.database.databaseName,
        status: 'failed',
        error: err instanceof Error ? err.message : String(err),
      })
      throw err
    }
  }
}
