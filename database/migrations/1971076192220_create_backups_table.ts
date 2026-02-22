import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'backups'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.string('id').defaultTo(this.raw('nanoid()')).primary().unique().notNullable()
      table
        .string('database_id')
        .notNullable()
        .index()
        .references('id')
        .inTable('databases')
        .onDelete('CASCADE')
      table
        .string('destination_id')
        .notNullable()
        .index()
        .references('id')
        .inTable('destinations')
        .onDelete('CASCADE')
      table.string('type').notNullable() // 'one_time' | 'scheduled'
      table.string('schedule_cron').nullable()
      table.string('status').notNullable().defaultTo('pending')
      table.boolean('webhook_enabled').notNullable().defaultTo(true)
      table.timestamp('executed_at').nullable()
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
