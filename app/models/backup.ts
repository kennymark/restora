import { belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import type { DateTime } from 'luxon'
import SuperBaseModel from './super_base.js'
import User from './user.js'
import Database from './database.js'
import Destination from './destination.js'

export type BackupType = 'one_time' | 'scheduled'
export type BackupStatus = 'pending' | 'running' | 'completed' | 'failed' | 'interrupted'

export default class Backup extends SuperBaseModel {
  static table = 'backups'

  @column({ isPrimary: true })
  declare id: string

  @column()
  declare databaseId: string

  @column()
  declare destinationId: string

  @column()
  declare type: BackupType

  @column()
  declare scheduleCron: string | null

  @column()
  declare status: BackupStatus

  @column()
  declare sizeBytes: number | null

  @column()
  declare durationSeconds: number | null

  @column()
  declare webhookEnabled: boolean

  @column.dateTime()
  declare executedAt: DateTime | null

  @column()
  declare createdByUserId: string

  @belongsTo(() => User, { foreignKey: 'createdByUserId' })
  declare createdBy: BelongsTo<typeof User>

  @belongsTo(() => Database, { foreignKey: 'databaseId' })
  declare database: BelongsTo<typeof Database>

  @belongsTo(() => Destination, { foreignKey: 'destinationId' })
  declare destination: BelongsTo<typeof Destination>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
}
