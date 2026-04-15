import type { HttpContext } from '@adonisjs/core/http'
import encryption from '@adonisjs/core/services/encryption'
import Backup from '#models/backup'
import Database from '#models/database'
import Destination from '#models/destination'
import Notifier from '#models/notifier'
import RestoreOperation from '#models/restore_operation'
import { parsePostgresUrl } from '#utils/parse_postgres_url'
import { PREDEFINED_SCHEDULES } from '#utils/schedules'
import { createDatabaseValidator } from '#validators/database'
import { updateDatabaseNotifiersValidator } from '#validators/database_notifiers'

const VALID_TABS = ['backups', 'restores', 'settings'] as const
type TabValue = (typeof VALID_TABS)[number]

export default class RestoraDatabasesController {
  async index({ inertia, auth, request }: HttpContext) {
    const databases = await Database.query()
      .where('created_by_user_id', auth.user!.id)
      .orderBy('created_at', 'desc')

    const databaseId = request.qs().databaseId
    const tabParam = request.qs().tab
    const tab: TabValue =
      tabParam && VALID_TABS.includes(tabParam as TabValue) ? (tabParam as TabValue) : 'backups'

    const selectedDatabaseId =
      typeof databaseId === 'string' && databaseId.length > 0
        ? (databases.find((d) => d.id === databaseId)?.id ?? null)
        : null

    const payload: Record<string, unknown> = {
      databases,
      selectedDatabaseId,
      tab,
    }

    if (selectedDatabaseId) {
      const [backups, destinations, restores, lastBackups, notifiers, selectedDatabase] =
        await Promise.all([
          Backup.query()
            .where('created_by_user_id', auth.user!.id)
            .where('database_id', selectedDatabaseId)
            .preload('database')
            .preload('destination')
            .orderBy('created_at', 'desc'),
          Destination.query()
            .where('created_by_user_id', auth.user!.id)
            .orderBy('created_at', 'desc'),
          RestoreOperation.query()
            .where('created_by_user_id', auth.user!.id)
            .where('destination_database_id', selectedDatabaseId)
            .preload('destinationDatabase')
            .preload('backup')
            .orderBy('created_at', 'desc'),
          Backup.query()
            .where('created_by_user_id', auth.user!.id)
            .where('database_id', selectedDatabaseId)
            .where('status', 'completed')
            .orderBy('executed_at', 'desc')
            .limit(20)
            .preload('database'),
          Notifier.query().where('created_by_user_id', auth.user!.id).orderBy('created_at', 'desc'),
          Database.query()
            .where('id', selectedDatabaseId)
            .where('created_by_user_id', auth.user!.id)
            .preload('notifiers')
            .first(),
        ])

      const totalBackups = backups.length
      const successfulBackups = backups.filter((b) => b.status === 'completed').length
      const latestBackupSize = lastBackups.length > 0 ? lastBackups[0].sizeBytes : null

      const successfulDurations = backups
        .filter((b) => b.status === 'completed' && b.durationSeconds)
        .map((b) => b.durationSeconds!)

      const avgDuration =
        successfulDurations.length > 0
          ? Math.round(successfulDurations.reduce((a, b) => a + b, 0) / successfulDurations.length)
          : null

      payload.stats = {
        totalBackups,
        successfulBackups,
        latestBackupSize,
        avgDuration,
      }
      payload.backups = backups
      payload.destinations = destinations
      payload.predefinedSchedules = PREDEFINED_SCHEDULES
      payload.restores = restores
      payload.lastBackups = lastBackups
      payload.notifiers = notifiers
      payload.enabledNotifierIds = selectedDatabase?.notifiers?.map((n) => n.id) ?? []
    }

    return inertia.render('restora/databases', payload)
  }

  async store({ request, response, auth }: HttpContext) {
    const payload = await request.validateUsing(createDatabaseValidator)

    const name: string | null = payload.name ?? null
    const type: string = payload.type ?? 'postgres'
    let host: string
    let port: number
    let databaseName: string
    let username: string
    let password: string

    if (payload.connectionUrl && payload.connectionUrl.length > 0) {
      try {
        const parsed = parsePostgresUrl(payload.connectionUrl)
        host = parsed.host
        port = parsed.port
        databaseName = parsed.databaseName
        username = parsed.username
        password = parsed.password
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Invalid connection URL'
        return response.badRequest({ message })
      }
    } else {
      host = payload.host!
      port = payload.port!
      databaseName = payload.databaseName!
      username = payload.username!
      password = payload.password ?? ''
    }

    const passwordEncrypted = encryption.encrypt(password)

    const database = await Database.create({
      name,
      type,
      host,
      port,
      databaseName,
      username,
      passwordEncrypted,
      createdByUserId: auth.user!.id,
    })

    return response.created({ data: { database } })
  }

  async updateNotifiers({ params, request, response, auth }: HttpContext) {
    const database = await Database.query()
      .where('id', params.id)
      .where('created_by_user_id', auth.user!.id)
      .firstOrFail()

    const { notifierIds } = await request.validateUsing(updateDatabaseNotifiersValidator)
    const ids = notifierIds ?? []

    const validIds =
      ids.length === 0
        ? []
        : (
            await Notifier.query().where('created_by_user_id', auth.user!.id).whereIn('id', ids)
          ).map((n) => n.id)

    await database.related('notifiers').sync(validIds)

    return response.ok({ data: { enabledNotifierIds: validIds } })
  }

  async destroy({ params, response, auth }: HttpContext) {
    const database = await Database.query()
      .where('id', params.id)
      .where('created_by_user_id', auth.user!.id)
      .firstOrFail()

    await database.delete()
    return response.noContent()
  }
}
