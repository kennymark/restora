import testUtils from '@adonisjs/core/services/test_utils'
import { test } from '@japa/runner'
import User from '#models/user'
import Database from '#models/database'

test.group('Database Model', (group) => {
  group.each.setup(async () => {
    await testUtils.db().truncate()
  })

  test('should create a database connection', async ({ assert }) => {
    const user = await User.create({
      fullName: 'Test',
      email: 'restora-db@example.com',
      password: 'secret',
      role: 'normal_user',
    })

    const db = await Database.create({
      name: 'My DB',
      host: 'localhost',
      port: 5432,
      databaseName: 'mydb',
      username: 'postgres',
      passwordEncrypted: 'enc',
      createdByUserId: user.id,
    })

    assert.isDefined(db.id)
    assert.equal(db.host, 'localhost')
    assert.equal(db.databaseName, 'mydb')
  })

  test('should not serialize passwordEncrypted', async ({ assert }) => {
    const user = await User.create({
      fullName: 'Test',
      email: 'restora-db-serialize@example.com',
      password: 'secret',
      role: 'normal_user',
    })

    const db = await Database.create({
      host: 'localhost',
      port: 5432,
      databaseName: 'mydb',
      username: 'postgres',
      passwordEncrypted: 'secret-encrypted',
      createdByUserId: user.id,
    })

    const json = db.serialize()
    assert.isUndefined((json as Record<string, unknown>).passwordEncrypted)
  })
})
