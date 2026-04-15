import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'database_notifiers'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.string('id').defaultTo(this.raw('nanoid()')).primary().unique().notNullable()
      table
        .string('database_id')
        .notNullable()
        .references('id')
        .inTable('databases')
        .onDelete('CASCADE')
      table
        .string('notifier_id')
        .notNullable()
        .references('id')
        .inTable('notifiers')
        .onDelete('CASCADE')
      table.timestamps()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
