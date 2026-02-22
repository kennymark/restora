import type { HttpContext } from '@adonisjs/core/http'
import Destination from '#models/destination'

export default class RestoraDestinationsController {
  async index({ inertia, auth }: HttpContext) {
    const destinations = await Destination.query()
      .where('created_by_user_id', auth.user!.id)
      .orderBy('created_at', 'desc')

    return inertia.render('restora/destinations', {
      destinations: destinations.map((d) => d.serialize()),
    })
  }
}
