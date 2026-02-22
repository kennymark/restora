import { join } from 'node:path'
import app from '@adonisjs/core/services/app'
import encryption from '@adonisjs/core/services/encryption'
import vine from '@vinejs/vine'
import { DateTime } from 'luxon'
import { worker } from '#boss/base'
import Backup from '#models/backup'
import { pgDump } from '#services/pg_backup_service'

/** Default backup directory when destination has no path (writable by the app). */
const DEFAULT_BACKUP_PATH = app.makePath('storage/backups')

async function runBackupWork(payload: { backupId: string }) {
  const backup = await Backup.query()
    .where('id', payload.backupId)
    .preload('database')
    .preload('destination')
    .firstOrFail()

  const dest = backup.destination
  if (dest.provider !== 'local') {
    throw new Error('Only local destinations are supported for backup execution')
  }

  const config =
    dest.configEncrypted != null && dest.configEncrypted !== ''
      ? (encryption.decrypt(dest.configEncrypted) as Record<string, string>)
      : {}
  const basePath = (config.path?.trim() && config.path.trim().length > 0)
    ? config.path.trim()
    : DEFAULT_BACKUP_PATH
  const outputPath = join(basePath, `${backup.id}.dump`)

  await backup.merge({ status: 'running' }).save()
  const startedAt = Date.now()

  try {
    const result = await pgDump({
      database: backup.database,
      outputPath,
      customFormat: true,
    })
    await backup
      .merge({
        status: 'completed',
        sizeBytes: result.sizeBytes,
        durationSeconds: Math.round((Date.now() - startedAt) / 1000),
        executedAt: DateTime.now(),
      })
      .save()
  } catch (err) {
    await backup.merge({ status: 'failed' }).save()
    throw err
  }
}

export const runBackupJob = worker
  .createJob('run-backup')
  .input(vine.object({ backupId: vine.string() }))
  .retry({ limit: 3, backoff: true, delay: 60 })
  .deadLetter('failed-backups')
  .work(async (payload) => {
    await runBackupWork(payload)
  })
