import testUtils from '@adonisjs/core/services/test_utils'
import { test } from '@japa/runner'
import User from '#models/user'

test.group('Backup app routes', (group) => {
  group.each.setup(async () => {
    await testUtils.db().truncate()
  })

  test('GET /backups redirects to login when not authenticated', async ({ client }) => {
    const response = await client.get('/backups')
    response.assertRedirectsTo('/login')
  })

  test('GET /restore redirects to login when not authenticated', async ({ client }) => {
    const response = await client.get('/restore')
    response.assertRedirectsTo('/login')
  })

  test('GET /databases redirects to login when not authenticated', async ({ client }) => {
    const response = await client.get('/databases')
    response.assertRedirectsTo('/login')
  })

  test('GET /destinations redirects to login when not authenticated', async ({ client }) => {
    const response = await client.get('/destinations')
    response.assertRedirectsTo('/login')
  })

  test('GET /backups returns 200 when authenticated', async ({ client, assert }) => {
    const user = await User.create({
      fullName: 'Test',
      email: 'restora-backups@example.com',
      password: 'password123',
      role: 'normal_user',
    })

    await client
      .post('/api/v1/auth/login')
      .json({ email: user.email, password: 'password123' })
      .withCsrfToken()

    const response = await client.get('/backups').header('X-Inertia', 'true')
    response.assertStatus(200)
    const body = response.body()
    assert.property(body, 'page')
    assert.equal(body.page?.component, 'restora/backups')
    assert.property(body.page?.props, 'backups')
    assert.property(body.page?.props, 'databases')
    assert.property(body.page?.props, 'destinations')
  })

  test('GET /restore returns 200 when authenticated', async ({ client, assert }) => {
    const user = await User.create({
      fullName: 'Test',
      email: 'restora-restore@example.com',
      password: 'password123',
      role: 'normal_user',
    })

    await client
      .post('/api/v1/auth/login')
      .json({ email: user.email, password: 'password123' })
      .withCsrfToken()

    const response = await client.get('/restore').header('X-Inertia', 'true')
    response.assertStatus(200)
    const body = response.body()
    assert.property(body, 'page')
    assert.equal(body.page?.component, 'restora/restore')
    assert.property(body.page?.props, 'restores')
    assert.property(body.page?.props, 'lastBackups')
  })

  test('GET /databases returns 200 when authenticated', async ({ client, assert }) => {
    const user = await User.create({
      fullName: 'Test',
      email: 'restora-databases@example.com',
      password: 'password123',
      role: 'normal_user',
    })

    await client
      .post('/api/v1/auth/login')
      .json({ email: user.email, password: 'password123' })
      .withCsrfToken()

    const response = await client.get('/databases').header('X-Inertia', 'true')
    response.assertStatus(200)
    const body = response.body()
    assert.property(body, 'page')
    assert.equal(body.page?.component, 'restora/databases')
    assert.property(body.page?.props, 'databases')
  })

  test('GET /destinations returns 200 when authenticated', async ({ client, assert }) => {
    const user = await User.create({
      fullName: 'Test',
      email: 'restora-destinations@example.com',
      password: 'password123',
      role: 'normal_user',
    })

    await client
      .post('/api/v1/auth/login')
      .json({ email: user.email, password: 'password123' })
      .withCsrfToken()

    const response = await client.get('/destinations').header('X-Inertia', 'true')
    response.assertStatus(200)
    const body = response.body()
    assert.property(body, 'page')
    assert.equal(body.page?.component, 'restora/destinations')
    assert.property(body.page?.props, 'destinations')
  })
})
