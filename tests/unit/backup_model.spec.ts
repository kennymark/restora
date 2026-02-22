import testUtils from '@adonisjs/core/services/test_utils'
import { test } from '@japa/runner'
import User from '#models/user'
import Database from '#models/database'
import Destination from '#models/destination'
import Backup from '#models/backup'

test.group('Backup Model', (group) => {
  group.each.setup(async () => {
    await testUtils.db().truncate()
  })

  test('should create one-time backup', async ({ assert }) => {
    const user = await User.create({
      fullName: 'Test',
      email: 'restora-backup@example.com',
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
      scheduleCron: null,
      status: 'pending',
      webhookEnabled: true,
      createdByUserId: user.id,
    })

    assert.isDefined(backup.id)
    assert.equal(backup.type, 'one_time')
    assert.equal(backup.status, 'pending')
  })

  test('should create scheduled backup with cron', async ({ assert }) => {
    const user = await User.create({
      fullName: 'Test',
      email: 'restora-backup-sched@example.com',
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
      type: 'scheduled',
      scheduleCron: '0 6 * * *',
      status: 'pending',
      webhookEnabled: false,
      createdByUserId: user.id,
    })

    assert.equal(backup.type, 'scheduled')
    assert.equal(backup.scheduleCron, '0 6 * * *')
  })
})
