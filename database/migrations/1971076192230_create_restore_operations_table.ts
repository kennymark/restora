import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'restore_operations'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.string('id').defaultTo(this.raw('nanoid()')).primary().unique().notNullable()
      table
        .string('backup_id')
        .nullable()
        .index()
        .references('id')
        .inTable('backups')
        .onDelete('SET NULL')
      table.string('source_file_path').nullable()
      table
        .string('destination_database_id')
        .notNullable()
        .index()
        .references('id')
        .inTable('databases')
        .onDelete('CASCADE')
      table.string('status').notNullable().defaultTo('pending')
      table.timestamp('started_at').nullable()
      table.timestamp('completed_at').nullable()
      table
        .string('created_by_user_id')
        .notNullable()
        .index()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
