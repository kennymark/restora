import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'backups'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.bigInteger('size_bytes').nullable()
      table.integer('duration_seconds').nullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('size_bytes')
      table.dropColumn('duration_seconds')
    })
  }
}
