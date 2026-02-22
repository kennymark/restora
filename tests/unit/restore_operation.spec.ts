import testUtils from '@adonisjs/core/services/test_utils'
import { test } from '@japa/runner'
import User from '#models/user'
import Database from '#models/database'
import Backup from '#models/backup'
import Destination from '#models/destination'
import RestoreOperation from '#models/restore_operation'

test.group('RestoreOperation Model', (group) => {
  group.each.setup(async () => {
    await testUtils.db().truncate()
  })

  test('should create restore operation from backup', async ({ assert }) => {
    const user = await User.create({
      fullName: 'Test',
      email: 'restora-restore@example.com',
      password: 'secret',
      role: 'normal_user',
    })

    const db = await Database.create({
      host: 'localhost',
      port: 5432,
      databaseName: 'mydb',
      username: 'postgres',
      passwordEncrypted: 'enc',
      createdByUserId: user.id,
    })

    const dest = await Destination.create({
      name: 'Local',
      provider: 'local',
      configEncrypted: 'enc',
      createdByUserId: user.id,
    })

    const backup = await Backup.create({
      databaseId: db.id,
      destinationId: dest.id,
      type: 'one_time',
      status: 'completed',
      webhookEnabled: true,
      createdByUserId: user.id,
    })

    const restore = await RestoreOperation.create({
      backupId: backup.id,
      destinationDatabaseId: db.id,
      status: 'pending',
      createdByUserId: user.id,
    })

    assert.isDefined(restore.id)
    assert.equal(restore.backupId, backup.id)
    assert.equal(restore.destinationDatabaseId, db.id)
    assert.equal(restore.status, 'pending')
  })

  test('should create restore operation from file', async ({ assert }) => {
    const user = await User.create({
      fullName: 'Test',
      email: 'restora-restore-file@example.com',
      password: 'secret',
      role: 'normal_user',
    })

    const db = await Database.create({
      host: 'localhost',
      port: 5432,
      databaseName: 'mydb',
      username: 'postgres',
      passwordEncrypted: 'enc',
      createdByUserId: user.id,
    })

    const restore = await RestoreOperation.create({
      sourceFilePath: '/tmp/backup.sql',
      destinationDatabaseId: db.id,
      status: 'pending',
      createdByUserId: user.id,
    })

    assert.isFalse(restore.backupId != null)
    assert.equal(restore.sourceFilePath, '/tmp/backup.sql')
  })
})
