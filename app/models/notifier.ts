import { belongsTo, column, manyToMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, ManyToMany } from '@adonisjs/lucid/types/relations'
import type { DateTime } from 'luxon'
import Database from './database.js'
import SuperBaseModel from './super_base.js'
import User from './user.js'

export type NotifierType = 'slack' | 'telegram' | 'webhook'

export default class Notifier extends SuperBaseModel {
  static table = 'notifiers'

  @column({ isPrimary: true })
  declare id: string

  @column()
  declare type: NotifierType

  @column()
  declare name: string

  /** Encrypted JSON: slack => { webhookUrl }, telegram => { botToken, chatId }, webhook => { url, method?, headers? } */
  @column({ serializeAs: null })
  declare configEncrypted: string

  /** Event keys this notifier is subscribed to (e.g. backup.success, backup.failed). */
  @column({
    prepare: (value: string[] | null) => (value ? JSON.stringify(value) : null),
  })
  declare triggerEvents: string[]

  @column()
  declare createdByUserId: string

  @belongsTo(() => User, { foreignKey: 'createdByUserId' })
  declare createdBy: BelongsTo<typeof User>

  @manyToMany(() => Database, {
    pivotTable: 'database_notifiers',
    pivotForeignKey: 'notifier_id',
    pivotRelatedForeignKey: 'database_id',
  })
  declare databases: ManyToMany<typeof Database>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
}
