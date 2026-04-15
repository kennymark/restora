import { belongsTo, column, hasMany, manyToMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany, ManyToMany } from '@adonisjs/lucid/types/relations'
import type { DateTime } from 'luxon'
import Backup from './backup.js'
import Notifier from './notifier.js'
import SuperBaseModel from './super_base.js'
import User from './user.js'

export default class Database extends SuperBaseModel {
  static table = 'databases'

  @column({ isPrimary: true })
  declare id: string

  @column()
  declare name: string | null

  @column()
  declare type: string

  @column()
  declare host: string

  @column()
  declare port: number

  @column()
  declare databaseName: string

  @column()
  declare username: string

  @column({ serializeAs: null })
  declare passwordEncrypted: string

  @column({
    prepare: (value: Record<string, unknown> | null) => (value ? JSON.stringify(value) : null),
    consume: (value: string | null) =>
      value ? (JSON.parse(value) as Record<string, unknown>) : null,
  })
  declare sslConfig: Record<string, unknown> | null

  @column()
  declare createdByUserId: string

  @belongsTo(() => User, { foreignKey: 'createdByUserId' })
  declare createdBy: BelongsTo<typeof User>

  @hasMany(() => Backup, { foreignKey: 'databaseId' })
  declare backups: HasMany<typeof Backup>

  @manyToMany(() => Notifier, {
    pivotTable: 'database_notifiers',
    pivotForeignKey: 'database_id',
    pivotRelatedForeignKey: 'notifier_id',
  })
  declare notifiers: ManyToMany<typeof Notifier>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
}
