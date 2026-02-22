import { belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import type { DateTime } from 'luxon'
import SuperBaseModel from './super_base.js'
import User from './user.js'

export type DestinationProvider = 'local' | 's3'

export default class Destination extends SuperBaseModel {
  static table = 'destinations'

  @column({ isPrimary: true })
  declare id: string

  @column()
  declare name: string

  @column()
  declare provider: DestinationProvider

  /** Encrypted JSON: local => { path }, s3 => { bucket, region, accessKeyId, secretAccessKey, endpoint? } */
  @column({ serializeAs: null })
  declare configEncrypted: string

  @column()
  declare createdByUserId: string

  @belongsTo(() => User, { foreignKey: 'createdByUserId' })
  declare createdBy: BelongsTo<typeof User>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
}
