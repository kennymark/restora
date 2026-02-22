import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'databases'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.string('id').defaultTo(this.raw('nanoid()')).primary().unique().notNullable()
      table.string('name').nullable()
      table.string('host').notNullable()
      table.integer('port').notNullable().defaultTo(5432)
      table.string('database_name').notNullable()
      table.string('username').notNullable()
      table.text('password_encrypted').notNullable()
      table.json('ssl_config').nullable()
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
