import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'databases'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('type').defaultTo('postgres').notNullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('type')
    })
  }
}
