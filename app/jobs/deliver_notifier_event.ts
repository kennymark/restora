import encryption from '@adonisjs/core/services/encryption'
import logger from '@adonisjs/core/services/logger'
import { exponentialBackoff, Job } from '@adonisjs/queue'
import type { JobOptions } from '@adonisjs/queue/types'
import Notifier from '#models/notifier'
import {
  type BackupEventPayload,
  sendBackupEventToNotifier,
  sendNotifierTest,
} from '#services/notifier_service'

export type DeliverNotifierPayload =
  | { kind: 'test'; notifierId: string }
  | { kind: 'backup'; notifierId: string; backupPayload: BackupEventPayload }

export default class DeliverNotifierEvent extends Job<DeliverNotifierPayload> {
  static options: JobOptions = {
    name: 'deliver-notifier-event',
    /** Same as backups: `queue:work` defaults to `default` only. */
    queue: 'default',
    maxRetries: 5,
    retry: {
      backoff: exponentialBackoff({ baseDelay: '30s', maxDelay: '15m' }),
    },
  }

  async execute() {
    logger.info({ payload: this.payload }, 'deliver-notifier-event: executing')
    const payload = this.payload
    const notifierId = payload.notifierId

    const notifier = await Notifier.find(notifierId)
    if (!notifier) {
      logger.warn({ notifierId }, 'deliver-notifier-event: notifier not found, skipping')
      return
    }

    let config: Record<string, unknown> = {}
    if (notifier.configEncrypted) {
      try {
        config = encryption.decrypt(notifier.configEncrypted) as Record<string, unknown>
      } catch (err) {
        logger.error({ err, notifierId }, 'deliver-notifier-event: decrypt failed')
        throw err
      }
    }

    const type = notifier.type as 'slack' | 'telegram' | 'webhook'

    if (payload.kind === 'test') {
      await sendNotifierTest(type, config)
      return
    }

    await sendBackupEventToNotifier(type, config, payload.backupPayload)
  }

  async failed(error: Error) {
    logger.error(
      { err: error, payload: this.payload },
      'deliver-notifier-event: permanently failed after retries',
    )
  }
}
