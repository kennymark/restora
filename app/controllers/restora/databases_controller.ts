import type { HttpContext } from '@adonisjs/core/http'
import Database from '#models/database'

export default class RestoraDatabasesController {
  async index({ inertia, auth }: HttpContext) {
    const databases = await Database.query()
      .where('created_by_user_id', auth.user!.id)
      .orderBy('created_at', 'desc')

    return inertia.render('restora/databases', {
      databases: databases.map((d) => d.serialize()),
    })
  }
}
