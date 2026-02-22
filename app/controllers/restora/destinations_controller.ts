import type { HttpContext } from '@adonisjs/core/http'
import encryption from '@adonisjs/core/services/encryption'
import Destination from '#models/destination'
import { createDestinationValidator } from '#validators/destination'

export default class RestoraDestinationsController {
  async index({ inertia, auth }: HttpContext) {
    const destinations = await Destination.query()
      .where('created_by_user_id', auth.user!.id)
      .orderBy('created_at', 'desc')

    return inertia.render('restora/destinations', { destinations })
  }

  async store({ request, response, auth }: HttpContext) {
    const { name, provider, localPath, s3Bucket, s3Region, s3AccessKey, s3SecretKey } =
      await request.validateUsing(createDestinationValidator)

    let config: Record<string, string>
    if (provider === 'local') {
      config = { path: localPath ?? '/var/backups' }
    } else {
      config = {
        bucket: s3Bucket!,
        region: s3Region ?? '',
        accessKeyId: s3AccessKey ?? '',
        secretAccessKey: s3SecretKey ?? '',
      }
    }

    const configEncrypted = encryption.encrypt(config)
    const destination = await Destination.create({
      name,
      provider,
      configEncrypted,
      createdByUserId: auth.user!.id,
    })

    return response.created({ data: { destination } })
  }
}
