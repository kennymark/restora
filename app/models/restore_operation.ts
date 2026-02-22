import { belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import type { DateTime } from 'luxon'
import SuperBaseModel from './super_base.js'
import User from './user.js'
import Backup from './backup.js'
import Database from './database.js'

export type RestoreStatus = 'pending' | 'running' | 'completed' | 'failed' | 'interrupted'

export default class RestoreOperation extends SuperBaseModel {
  static table = 'restore_operations'

  @column({ isPrimary: true })
  declare id: string

  @column()
  declare backupId: string | null

  @column()
  declare sourceFilePath: string | null

  @column()
  declare destinationDatabaseId: string

  @column()
  declare status: RestoreStatus

  @column.dateTime()
  declare startedAt: DateTime | null

  @column.dateTime()
  declare completedAt: DateTime | null

  @column()
  declare createdByUserId: string

  @belongsTo(() => User, { foreignKey: 'createdByUserId' })
  declare createdBy: BelongsTo<typeof User>

  @belongsTo(() => Backup, { foreignKey: 'backupId' })
  declare backup: BelongsTo<typeof Backup>

  @belongsTo(() => Database, { foreignKey: 'destinationDatabaseId' })
  declare destinationDatabase: BelongsTo<typeof Database>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
}
