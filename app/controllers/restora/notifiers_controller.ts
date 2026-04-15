import type { HttpContext } from '@adonisjs/core/http'
import encryption from '@adonisjs/core/services/encryption'
import DeliverNotifierEvent from '#jobs/deliver_notifier_event'
import Notifier from '#models/notifier'
import { createNotifierValidator, updateNotifierValidator } from '#validators/notifier'

export default class RestoraNotifiersController {
  async index({ inertia, auth, request }: HttpContext) {
    const notifiers = await Notifier.query()
      .where('created_by_user_id', auth.user!.id)
      .orderBy('created_at', 'desc')

    const notifierId = request.qs().notifierId
    const selectedNotifierId =
      typeof notifierId === 'string' && notifierId.length > 0
        ? (notifiers.find((n) => n.id === notifierId)?.id ?? null)
        : null

    let settingsConfig: Record<string, unknown> | null = null
    if (selectedNotifierId) {
      const selected = notifiers.find((n) => n.id === selectedNotifierId)
      if (selected?.configEncrypted) {
        try {
          settingsConfig = encryption.decrypt(selected.configEncrypted) as Record<string, unknown>
        } catch {
          settingsConfig = null
        }
      }
    }

    return inertia.render('restora/notifiers', {
      notifiers,
      selectedNotifierId,
      settingsConfig,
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

    const payload = await request.validateUsing(updateNotifierValidator)

    if (payload.name !== undefined && payload.name.trim().length > 0) {
      notifier.name = payload.name.trim()
    }

    if (payload.triggerEvents !== undefined) {
      notifier.triggerEvents = payload.triggerEvents
    }

    let nextConfig: Record<string, unknown> = {}
    if (notifier.configEncrypted) {
      try {
        nextConfig = encryption.decrypt(notifier.configEncrypted) as Record<string, unknown>
      } catch {
        return response.badRequest({ message: 'Could not read notifier configuration' })
      }
    }

    let configTouched = false

    if (notifier.type === 'slack') {
      if (payload.webhookUrl !== undefined && payload.webhookUrl.trim().length > 0) {
        nextConfig = { webhookUrl: payload.webhookUrl.trim() }
        configTouched = true
      }
    } else if (notifier.type === 'telegram') {
      if (payload.botToken !== undefined && payload.botToken.trim().length > 0) {
        nextConfig.botToken = payload.botToken.trim()
        configTouched = true
      }
      if (payload.chatId !== undefined && payload.chatId.trim().length > 0) {
        nextConfig.chatId = payload.chatId.trim()
        configTouched = true
      }
      if (configTouched) {
        const bot = String(nextConfig.botToken ?? '').trim()
        const chat = String(nextConfig.chatId ?? '').trim()
        if (!bot || !chat) {
          return response.badRequest({
            message: 'Bot token and Chat ID are required for Telegram notifiers',
          })
        }
        nextConfig = { botToken: bot, chatId: chat }
      }
    } else if (notifier.type === 'webhook') {
      if (payload.url !== undefined && payload.url.trim().length > 0) {
        nextConfig.url = payload.url.trim()
        configTouched = true
      }
      if (payload.method !== undefined) {
        nextConfig.method = payload.method
        configTouched = true
      }
      if (payload.headersJson !== undefined) {
        if (payload.headersJson.trim().length > 0) {
          try {
            nextConfig.headers = JSON.parse(payload.headersJson) as Record<string, string>
          } catch {
            return response.badRequest({ message: 'Headers must be valid JSON' })
          }
        } else {
          delete nextConfig.headers
        }
        configTouched = true
      }
    }

    if (configTouched) {
      notifier.configEncrypted = encryption.encrypt(nextConfig)
    }

    await notifier.save()
    return response.ok({ data: { notifier: notifier.serialize() } })
  }

  async sendTest({ params, response, auth }: HttpContext) {
    const notifier = await Notifier.query()
      .where('id', params.id)
      .where('created_by_user_id', auth.user!.id)
      .firstOrFail()

    await DeliverNotifierEvent.dispatch({
      kind: 'test',
      notifierId: notifier.id,
    })

    return response.ok({
      message: 'Test notification queued.',
    })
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
