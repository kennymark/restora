import testUtils from '@adonisjs/core/services/test_utils'
import { test } from '@japa/runner'
import User from '#models/user'
import Destination from '#models/destination'

test.group('Destination Model', (group) => {
  group.each.setup(async () => {
    await testUtils.db().truncate()
  })

  test('should create a local destination', async ({ assert }) => {
    const user = await User.create({
      fullName: 'Test User',
      email: 'restora-dest@example.com',
      password: 'secret',
      role: 'normal_user',
    })

    const dest = await Destination.create({
      name: 'Local backups',
      provider: 'local',
      configEncrypted: 'encrypted-json-path',
      createdByUserId: user.id,
    })

    assert.isDefined(dest.id)
    assert.equal(dest.name, 'Local backups')
    assert.equal(dest.provider, 'local')
    assert.equal(dest.createdByUserId, user.id)
  })

  test('should create an s3 destination', async ({ assert }) => {
    const user = await User.create({
      fullName: 'Test User',
      email: 'restora-dest-s3@example.com',
      password: 'secret',
      role: 'normal_user',
    })

    const dest = await Destination.create({
      name: 'S3 bucket',
      provider: 's3',
      configEncrypted: 'encrypted-s3-config',
      createdByUserId: user.id,
    })

    assert.equal(dest.provider, 's3')
  })

  test('should not serialize config to JSON', async ({ assert }) => {
    const user = await User.create({
      fullName: 'Test',
      email: 'restora-dest-serialize@example.com',
      password: 'secret',
      role: 'normal_user',
    })

    const dest = await Destination.create({
      name: 'Local',
      provider: 'local',
      configEncrypted: 'secret-config',
      createdByUserId: user.id,
    })

    const json = dest.serialize()
    assert.isUndefined((json as Record<string, unknown>).configEncrypted)
  })
})
