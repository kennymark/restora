import type { HttpContext } from '@adonisjs/core/http'
import encryption from '@adonisjs/core/services/encryption'
import Notifier from '#models/notifier'
import { sendNotifierTest } from '#services/notifier_service'
import {
  createNotifierValidator,
  updateNotifierTriggerEventsValidator,
} from '#validators/notifier'

export default class RestoraNotifiersController {
  async index({ inertia, auth, request }: HttpContext) {
    const notifiers = await Notifier.query()
      .where('created_by_user_id', auth.user!.id)
      .orderBy('created_at', 'desc')

    const notifierId = request.qs().notifierId
    const selectedNotifierId =
      typeof notifierId === 'string' && notifierId.length > 0
        ? notifiers.find((n) => n.id === notifierId)?.id ?? null
        : null

    return inertia.render('restora/notifiers', {
      notifiers,
      selectedNotifierId,
      notifierEvents: [], // TODO: load notifier delivery events for selectedNotifierId when API exists
    })
  }

  async store({ request, response, auth }: HttpContext) {
    const payload = await request.validateUsing(createNotifierValidator)

    let config: Record<string, unknown>
    if (payload.type === 'slack') {
      config = { webhookUrl: payload.webhookUrl! }
    } else if (payload.type === 'telegram') {
      config = { botToken: payload.botToken!, chatId: payload.chatId! }
    } else {
      let headers: Record<string, string> | undefined
      if (payload.headersJson?.trim()) {
        try {
          headers = JSON.parse(payload.headersJson) as Record<string, string>
        } catch {
          return response.badRequest({ message: 'Headers must be valid JSON' })
        }
      }
      config = {
        url: payload.url!,
        method: payload.method ?? 'POST',
        headers,
      }
    }

    const configEncrypted = encryption.encrypt(config)
    const notifier = await Notifier.create({
      type: payload.type,
      name: payload.name,
      configEncrypted,
      createdByUserId: auth.user!.id,
    })

    return response.created({ data: { notifier } })
  }

  async update({ params, request, response, auth }: HttpContext) {
    const notifier = await Notifier.query()
      .where('id', params.id)
      .where('created_by_user_id', auth.user!.id)
      .firstOrFail()

    const { triggerEvents } = await request.validateUsing(
      updateNotifierTriggerEventsValidator,
    )
    notifier.triggerEvents = triggerEvents
    await notifier.save()
    return response.ok({ data: { notifier: notifier.serialize() } })
  }

  async sendTest({ params, response, auth }: HttpContext) {
    const notifier = await Notifier.query()
      .where('id', params.id)
      .where('created_by_user_id', auth.user!.id)
      .firstOrFail()

    const config =
      notifier.configEncrypted != null && notifier.configEncrypted !== ''
        ? (encryption.decrypt(notifier.configEncrypted) as Record<string, unknown>)
        : {}
    try {
      await sendNotifierTest(notifier.type, config)
      return response.ok({ message: 'Test notification sent' })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to send test'
      return response.badRequest({ message })
    }
  }

  async destroy({ params, response, auth }: HttpContext) {
    const notifier = await Notifier.query()
      .where('id', params.id)
      .where('created_by_user_id', auth.user!.id)
      .firstOrFail()

    await notifier.delete()
    return response.noContent()
  }
}
