import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'notifiers'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table
        .jsonb('trigger_events')
        .defaultTo(
          this.raw("'[\"backup.success\",\"backup.failed\",\"restore.success\",\"restore.failed\"]'::jsonb"),
        )
        .notNullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('trigger_events')
    })
  }
}
