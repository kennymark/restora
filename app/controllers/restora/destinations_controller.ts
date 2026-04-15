import type { HttpContext } from '@adonisjs/core/http'
import encryption from '@adonisjs/core/services/encryption'
import Destination from '#models/destination'
import { createDestinationValidator, updateDestinationValidator } from '#validators/destination'

function getConfigDisplay(
  provider: string,
  config: Record<string, string>,
): Record<string, string> {
  if (provider === 'local') {
    return { path: config.path ?? '/var/backups' }
  }
  return {
    provider: 'S3',
    bucket: config.bucket ?? '—',
    region: config.region ?? '—',
    endpoint: config.endpoint ?? 'https://s3.amazonaws.com',
    path: config.path ?? '/backups',
  }
}

export default class RestoraDestinationsController {
  async index({ inertia, auth, request }: HttpContext) {
    const destinations = await Destination.query()
      .where('created_by_user_id', auth.user!.id)
      .orderBy('created_at', 'desc')

    const destinationId = request.qs().destinationId
    const selectedDestinationId =
      typeof destinationId === 'string' && destinationId.length > 0
        ? destinations.find((d) => d.id === destinationId)?.id ?? null
        : null

    let configDisplay: Record<string, string> | null = null
    if (selectedDestinationId) {
      const dest = destinations.find((d) => d.id === selectedDestinationId)
      if (dest?.configEncrypted) {
        try {
          const config = encryption.decrypt(dest.configEncrypted) as Record<string, string>
          configDisplay = getConfigDisplay(dest.provider, config)
        } catch {
          configDisplay = {}
        }
      }
    }

    return inertia.render('restora/destinations', {
      destinations,
      selectedDestinationId,
      configDisplay,
    })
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

  async update({ params, request, response, auth }: HttpContext) {
    const destination = await Destination.query()
      .where('id', params.id)
      .where('created_by_user_id', auth.user!.id)
      .firstOrFail()

    const { name, localPath, s3Bucket, s3Region, s3AccessKey, s3SecretKey } =
      await request.validateUsing(updateDestinationValidator)

    let existingConfig: Record<string, string> = {}
    try {
      existingConfig = encryption.decrypt(destination.configEncrypted) as Record<string, string>
    } catch {
      return response.badRequest({ error: 'Could not read destination configuration' })
    }

    let config: Record<string, string>
    if (destination.provider === 'local') {
      const path =
        localPath !== undefined && localPath.trim().length > 0
          ? localPath.trim()
          : (existingConfig.path ?? '/var/backups')
      config = { path }
    } else {
      const bucket = (s3Bucket?.trim() || existingConfig.bucket || '').trim()
      if (!bucket) {
        return response.badRequest({ error: 'Bucket is required for S3 destinations' })
      }
      config = {
        bucket,
        region: s3Region?.trim() || existingConfig.region || '',
        accessKeyId: s3AccessKey?.trim() || existingConfig.accessKeyId || '',
        secretAccessKey:
          s3SecretKey !== undefined && s3SecretKey.length > 0
            ? s3SecretKey
            : (existingConfig.secretAccessKey ?? ''),
      }
      if (existingConfig.endpoint) {
        config.endpoint = existingConfig.endpoint
      }
    }

    const configEncrypted = encryption.encrypt(config)
    await destination.merge({ name: name.trim(), configEncrypted }).save()

    return response.ok({ data: { destination } })
  }

  async destroy({ params, response, auth }: HttpContext) {
    const destination = await Destination.query()
      .where('id', params.id)
      .where('created_by_user_id', auth.user!.id)
      .firstOrFail()

    await destination.delete()
    return response.noContent()
  }
}
