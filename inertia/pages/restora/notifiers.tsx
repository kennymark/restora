import type { SharedProps } from '@adonisjs/inertia/types'
import { Head, router } from '@inertiajs/react'
import { useMutation } from '@tanstack/react-query'
import { Bell, Link2, MessageSquare, Plus, Send, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { EntityPane } from '@/components/dashboard/entity-pane'
import { DashboardPaneLayout } from '@/components/dashboard/pane-layout'
import { PaneEmptyState } from '@/components/dashboard/pane-empty-state'
import { PaneListItem } from '@/components/dashboard/pane-list-item'
import { BaseModal } from '@/components/ui/base-modal'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { StatCard } from '@/components/ui/stat-card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SimpleSelect } from '@/components/ui/simple-select'
import { Switch } from '@/components/ui/switch'
import { TableContainer } from '@/components/ui/table-container'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { PaneTabsBar } from '@/components/dashboard/pane-tabs-bar'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { type ServerErrorResponse, serverErrorResponder } from '@/lib/error'
import api from '@/lib/http'
import { cn } from '@/lib/utils'

type NotifierRow = {
  id: string
  type: string
  name: string
  createdAt: string
  triggerEvents?: string[]
}

type NotifierEventRow = {
  id: string
  eventType: string
  databaseName: string
  time: string
  deliveryStatus: 'delivered' | 'failed'
}

interface NotifiersProps extends SharedProps {
  notifiers: NotifierRow[]
  selectedNotifierId: string | null
  notifierEvents?: NotifierEventRow[]
}

type NotifierType = 'slack' | 'telegram' | 'webhook'

type CreateNotifierPayload = {
  type: NotifierType
  name: string
  webhookUrl?: string
  botToken?: string
  chatId?: string
  url?: string
  method?: 'POST' | 'PUT' | 'PATCH'
  headersJson?: string
}

function getNotifierTypeInfo(type: string) {
  switch (type) {
    case 'slack':
      return {
        label: 'Slack',
        icon: MessageSquare,
        color: 'bg-quick-action-indigo-bg text-quick-action-indigo',
      }
    case 'telegram':
      return {
        label: 'Telegram',
        icon: Send,
        color: 'bg-quick-action-cyan-bg text-quick-action-cyan',
      }
    case 'webhook':
    default:
      return {
        label: 'Webhook',
        icon: Link2,
        color: 'bg-quick-action-orange-bg text-quick-action-orange',
      }
  }
}

const TRIGGER_EVENTS = [
  { key: 'backup.success', label: 'backup.success', dot: 'bg-quick-action-green' },
  { key: 'backup.failed', label: 'backup.failed', dot: 'bg-quick-action-red' },
  { key: 'restore.success', label: 'restore.success', dot: 'bg-quick-action-blue' },
  { key: 'restore.failed', label: 'restore.failed', dot: 'bg-quick-action-orange' },
] as const

function eventBadgeVariant(
  eventType: string,
): 'success' | 'error' | 'warning' | 'secondary' {
  if (eventType.includes('success')) return 'success'
  if (eventType.includes('failed')) return 'error'
  return 'warning'
}

export default function RestoraNotifiers({
  notifiers,
  selectedNotifierId,
  notifierEvents = [],
}: NotifiersProps) {
  const [addOpen, setAddOpen] = useState(false)
  const [type, setType] = useState<NotifierType>('webhook')
  const [name, setName] = useState('')
  const [webhookUrl, setWebhookUrl] = useState('')
  const [botToken, setBotToken] = useState('')
  const [chatId, setChatId] = useState('')
  const [url, setUrl] = useState('')
  const [method, setMethod] = useState<'POST' | 'PUT' | 'PATCH'>('POST')
  const [headersJson, setHeadersJson] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const selectedNotifierForTriggers = notifiers.find((n) => n.id === selectedNotifierId)
  const buildTriggerState = (notifier: NotifierRow | undefined): Record<string, boolean> => {
    const keys = TRIGGER_EVENTS.map((e) => e.key)
    const enabled = notifier?.triggerEvents ?? keys
    return Object.fromEntries(keys.map((k) => [k, enabled.includes(k)]))
  }
  const [triggerEnabled, setTriggerEnabled] = useState<Record<string, boolean>>(() =>
    buildTriggerState(selectedNotifierForTriggers),
  )

  useEffect(() => {
    const notifier = notifiers.find((n) => n.id === selectedNotifierId)
    const keys = TRIGGER_EVENTS.map((e) => e.key)
    const enabled = notifier?.triggerEvents ?? keys
    setTriggerEnabled(
      Object.fromEntries(keys.map((k) => [k, enabled.includes(k)])),
    )
  }, [selectedNotifierId, notifiers])

  const createMutation = useMutation({
    mutationFn: (payload: CreateNotifierPayload) =>
      api.post<{ data: { notifier: NotifierRow } }>('/notifiers', payload),
    onSuccess: () => {
      toast.success('Notifier added')
      setAddOpen(false)
      resetForm()
      router.reload()
    },
    onError: (err: ServerErrorResponse) => {
      toast.error(serverErrorResponder(err) ?? 'Failed to add notifier')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/notifiers/${id}`),
    onSuccess: () => {
      toast.success('Notifier removed')
      setDeleteId(null)
      router.reload()
    },
    onError: (err: ServerErrorResponse) => {
      toast.error(serverErrorResponder(err) ?? 'Failed to remove notifier')
    },
  })

  const updateTriggerEventsMutation = useMutation({
    mutationFn: ({
      id,
      triggerEvents,
    }: {
      id: string
      triggerEvents: string[]
    }) => api.put(`/notifiers/${id}`, { triggerEvents }),
    onSuccess: () => {
      toast.success('Trigger events saved')
      router.reload()
    },
    onError: (err: ServerErrorResponse) => {
      toast.error(serverErrorResponder(err) ?? 'Failed to save trigger events')
    },
  })

  const sendTestMutation = useMutation({
    mutationFn: (id: string) =>
      api.post(`/notifiers/${id}/send-test` as '/notifiers/:id/send-test'),
    onSuccess: () => {
      toast.success('Test notification sent')
    },
    onError: (err: ServerErrorResponse) => {
      toast.error(serverErrorResponder(err) ?? 'Failed to send test')
    },
  })

  function handleSaveTriggerEvents() {
    if (!selectedNotifierId) return
    const triggerEvents = Object.entries(triggerEnabled)
      .filter(([, v]) => v)
      .map(([k]) => k)
    updateTriggerEventsMutation.mutate({ id: selectedNotifierId, triggerEvents })
  }

  function resetForm() {
    setName('')
    setWebhookUrl('')
    setBotToken('')
    setChatId('')
    setUrl('')
    setMethod('POST')
    setHeadersJson('')
  }

  function handleAdd() {
    const payload: CreateNotifierPayload = { type, name: name.trim() }
    if (type === 'slack') payload.webhookUrl = webhookUrl.trim()
    else if (type === 'telegram') {
      payload.botToken = botToken.trim()
      payload.chatId = chatId.trim()
    } else {
      payload.url = url.trim()
      payload.method = method
      if (headersJson.trim()) payload.headersJson = headersJson.trim()
    }
    if (!payload.name) {
      toast.error('Name is required')
      return
    }
    if (type === 'slack' && !payload.webhookUrl) {
      toast.error('Slack webhook URL is required')
      return
    }
    if (type === 'telegram' && (!payload.botToken || !payload.chatId)) {
      toast.error('Bot token and Chat ID are required for Telegram')
      return
    }
    if (type === 'webhook' && !payload.url) {
      toast.error('Webhook URL is required')
      return
    }
    createMutation.mutate(payload)
  }

  const handleSelectNotifier = (id: string) => {
    router.get('/notifiers', { notifierId: id }, { preserveState: true, replace: true })
  }

  const selectedNotifier = notifiers.find((n) => n.id === selectedNotifierId)
  const selectedTypeInfo = selectedNotifier ? getNotifierTypeInfo(selectedNotifier.type) : null
  const enabledCount = Object.values(triggerEnabled).filter(Boolean).length

  return (
    <DashboardPaneLayout
      pane={
        <EntityPane
          title='NOTIFIERS'
          onAddClick={() => setAddOpen(true)}
          titleClassName='font-mono text-xs font-semibold text-muted-foreground tracking-wider uppercase'>
          {notifiers.map((n) => {
            const info = getNotifierTypeInfo(n.type)
            const Icon = info.icon
            return (
              <PaneListItem
                key={n.id}
                isSelected={selectedNotifierId === n.id}
                onClick={() => handleSelectNotifier(n.id)}
                icon={<Icon className='h-4 w-4' />}
                iconClassName={info.color}
                title={n.name}
                subtitle={`${info.label} 0 events`}
              />
            )
          })}
        </EntityPane>
      }>
      <>
        <Head title='Notifiers' />
        {!selectedNotifierId ? (
          <PaneEmptyState
            icon={<Bell />}
            title="Select a notifier"
            description="Select a notifier from the sidebar to view its details, events, and settings."
          />
        ) : (
          <div className='space-y-6 h-full flex flex-col'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-4'>
                {selectedTypeInfo && (
                  <div
                    className={cn(
                      'flex h-12 w-12 items-center justify-center rounded-lg text-sm font-bold',
                      selectedTypeInfo.color,
                    )}>
                    <selectedTypeInfo.icon className='h-6 w-6' />
                  </div>
                )}
                <div>
                  <div className='flex items-center gap-2'>
                    <h1 className='text-xl font-bold tracking-tight'>{selectedNotifier?.name}</h1>
                    <Badge variant='success' className='gap-1.5 font-normal px-2.5 py-1'>
                      <div className='h-1.5 w-1.5 rounded-full bg-quick-action-green' />
                      Active
                    </Badge>
                  </div>
                  <p className='text-sm text-muted-foreground'>
                    {selectedTypeInfo?.label} #
                    {selectedNotifier?.name?.toLowerCase().replace(/\s+/g, '-') ?? 'alerts'}
                  </p>
                </div>
              </div>
              <div className='flex items-center gap-2'>
                <Button
                  variant='outline'
                  onClick={() =>
                    selectedNotifierId && sendTestMutation.mutate(selectedNotifierId)
                  }
                  disabled={sendTestMutation.isPending}>
                  <Send className='mr-2 h-4 w-4' />
                  {sendTestMutation.isPending ? 'Sending…' : 'Send test'}
                </Button>
                <Button onClick={() => setAddOpen(true)}>
                  <Plus className='mr-2 h-4 w-4' />
                  Add notifier
                </Button>
              </div>
            </div>

            <Tabs defaultValue='overview' className='flex-1 flex flex-col space-y-6'>
              <PaneTabsBar tabs={[{ value: 'overview', label: 'Overview' }, { value: 'events', label: 'Events' }, { value: 'settings', label: 'Settings' }]} />

              <TabsContent value='overview' className='space-y-6 mt-0 flex-1 flex flex-col min-h-0'>
                <div className='grid gap-4 md:grid-cols-3'>
                  <StatCard title='Total fired' value='0' subtitle='all time' />
                  <StatCard title='Fail rate' value='0%' subtitle='delivery failures' />
                  <StatCard title='Last fired' value='—' subtitle='most recent event' />
                </div>

                <TableContainer
                  title='Trigger events'
                  headerRight={
                    <div className='flex items-center gap-2'>
                      <Badge variant='secondary'>{enabledCount} enabled</Badge>
                      <Button
                        size='sm'
                        variant='outline'
                        onClick={handleSaveTriggerEvents}
                        disabled={updateTriggerEventsMutation.isPending}>
                        {updateTriggerEventsMutation.isPending ? 'Saving…' : 'Save'}
                      </Button>
                    </div>
                  }>
                  <div className='p-4 space-y-3'>
                    {TRIGGER_EVENTS.map((ev) => (
                      <div key={ev.key} className='flex items-center justify-between gap-4'>
                        <div className='flex items-center gap-2'>
                          <div className={cn('h-2 w-2 rounded-full shrink-0', ev.dot)} />
                          <span className='font-mono text-sm'>{ev.label}</span>
                        </div>
                        <Switch
                          checked={triggerEnabled[ev.key] ?? false}
                          onCheckedChange={(v) =>
                            setTriggerEnabled((prev) => ({ ...prev, [ev.key]: v }))
                          }
                        />
                      </div>
                    ))}
                  </div>
                </TableContainer>
              </TabsContent>

              <TabsContent value='events' className='mt-0'>
                <TableContainer
                  title='Notifier events'
                  headerRight={<Badge variant='secondary'>{notifierEvents.length} events</Badge>}
                  className='overflow-hidden'>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Event</TableHead>
                        <TableHead>Database</TableHead>
                        <TableHead>Time</TableHead>
                        <TableHead>Delivery</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {notifierEvents.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={4}
                            className='text-center text-muted-foreground py-8'>
                            No events yet.
                          </TableCell>
                        </TableRow>
                      ) : (
                        notifierEvents.map((ev) => (
                          <TableRow key={ev.id}>
                            <TableCell className='font-mono'>
                              <Badge
                                variant={eventBadgeVariant(ev.eventType)}
                                className='font-mono text-xs font-normal'>
                                {ev.eventType}
                              </Badge>
                            </TableCell>
                            <TableCell className='text-sm'>{ev.databaseName}</TableCell>
                            <TableCell className='text-sm text-muted-foreground'>
                              {ev.time}
                            </TableCell>
                            <TableCell className='text-sm'>
                              {ev.deliveryStatus === 'delivered' ? (
                                <span className='inline-flex items-center gap-1.5'>
                                  <span className='h-1.5 w-1.5 rounded-full bg-quick-action-green' />
                                  Delivered
                                </span>
                              ) : (
                                <span className='inline-flex items-center gap-1.5 text-quick-action-red'>
                                  <span className='h-1.5 w-1.5 rounded-full bg-quick-action-red' />
                                  Failed
                                </span>
                              )}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </TabsContent>

              <TabsContent value='settings' className='mt-0'>
                <div className='rounded-md border border-border bg-card p-6 space-y-6'>
                  <div>
                    <h3 className='text-sm font-semibold mb-4'>Connection</h3>
                    <Table>
                      <TableBody>
                        <TableRow>
                          <TableCell className='text-muted-foreground w-40 py-2 align-top text-sm'>
                            Name
                          </TableCell>
                          <TableCell className='py-2'>
                            <Input
                              defaultValue={selectedNotifier?.name}
                              className='font-mono h-9'
                              readOnly
                            />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className='text-muted-foreground w-40 py-2 align-top text-sm'>
                            Type
                          </TableCell>
                          <TableCell className='py-2'>
                            <Input
                              defaultValue={selectedTypeInfo?.label ?? selectedNotifier?.type}
                              className='font-mono h-9 bg-muted/50'
                              readOnly
                            />
                          </TableCell>
                        </TableRow>
                        {selectedNotifier?.type === 'slack' && (
                          <TableRow>
                            <TableCell className='text-muted-foreground w-40 py-2 align-top text-sm'>
                              Webhook URL
                            </TableCell>
                            <TableCell className='py-2'>
                              <Input
                                type='password'
                                defaultValue='**********'
                                className='font-mono h-9 bg-muted/50'
                                readOnly
                              />
                            </TableCell>
                          </TableRow>
                        )}
                        {selectedNotifier?.type === 'telegram' && (
                          <>
                            <TableRow>
                              <TableCell className='text-muted-foreground w-40 py-2 align-top text-sm'>
                                Bot Token
                              </TableCell>
                              <TableCell className='py-2'>
                                <Input
                                  type='password'
                                  defaultValue='**********'
                                  className='font-mono h-9 bg-muted/50'
                                  readOnly
                                />
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell className='text-muted-foreground w-40 py-2 align-top text-sm'>
                                Chat ID
                              </TableCell>
                              <TableCell className='py-2'>
                                <Input
                                  defaultValue='—'
                                  className='font-mono h-9 bg-muted/50'
                                  readOnly
                                />
                              </TableCell>
                            </TableRow>
                          </>
                        )}
                        {selectedNotifier?.type === 'webhook' && (
                          <>
                            <TableRow>
                              <TableCell className='text-muted-foreground w-40 py-2 align-top text-sm'>
                                URL
                              </TableCell>
                              <TableCell className='py-2'>
                                <Input
                                  defaultValue='—'
                                  className='font-mono h-9 bg-muted/50'
                                  readOnly
                                />
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell className='text-muted-foreground w-40 py-2 align-top text-sm'>
                                Method
                              </TableCell>
                              <TableCell className='py-2'>
                                <Input
                                  defaultValue='POST'
                                  className='font-mono h-9 bg-muted/50'
                                  readOnly
                                />
                              </TableCell>
                            </TableRow>
                          </>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                  <div>
                    <h3 className='text-sm font-semibold mb-4'>Status</h3>
                    <div className='flex items-center gap-2'>
                      <span className='text-sm'>Enabled</span>
                      <Switch defaultChecked />
                    </div>
                  </div>
                  <div className='flex items-center gap-2 pt-2'>
                    <Button
                      onClick={handleSaveTriggerEvents}
                      disabled={updateTriggerEventsMutation.isPending}>
                      {updateTriggerEventsMutation.isPending ? 'Saving…' : 'Save changes'}
                    </Button>
                    <Button
                      variant='outline'
                      className='text-destructive hover:text-destructive hover:bg-destructive/10'
                      onClick={() => selectedNotifier && setDeleteId(selectedNotifier.id)}>
                      <Trash2 className='mr-2 h-4 w-4' />
                      Delete notifier
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}

        <BaseModal
          open={addOpen}
          onOpenChange={setAddOpen}
          title='Add Notifier'
          description='Choose where to send events (backup/restore success or failure). Slack and Telegram use their webhook/bot APIs; Webhook sends JSON to any URL.'
          primaryText='Add'
          secondaryText='Cancel'
          isLoading={createMutation.isPending}
          onPrimaryAction={handleAdd}
          onSecondaryAction={() => setAddOpen(false)}
          className='sm:max-w-md'>
          <div className='grid gap-4'>
            <div className='grid gap-2'>
              <Label>Type</Label>
              <SimpleSelect
                value={type}
                options={[
                  { value: 'slack', label: 'Slack' },
                  { value: 'telegram', label: 'Telegram' },
                  { value: 'webhook', label: 'Webhook' },
                ]}
                onChange={(v) => setType(v as NotifierType)}
              />
            </div>
              <div className='grid gap-2'>
                <Label htmlFor='notifier-name'>Name</Label>
                <Input
                  id='notifier-name'
                  placeholder='e.g. Team alerts'
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              {type === 'slack' && (
                <div className='grid gap-2'>
                  <Label htmlFor='slack-webhook'>Slack Webhook URL</Label>
                  <Input
                    id='slack-webhook'
                    type='url'
                    placeholder='https://hooks.slack.com/services/...'
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                  />
                  <p className='text-xs text-muted-foreground'>
                    Create an Incoming Webhook in your Slack app to get this URL.
                  </p>
                </div>
              )}
              {type === 'telegram' && (
                <>
                  <div className='grid gap-2'>
                    <Label htmlFor='telegram-token'>Bot Token</Label>
                    <Input
                      id='telegram-token'
                      type='password'
                      placeholder='123456:ABC-DEF...'
                      value={botToken}
                      onChange={(e) => setBotToken(e.target.value)}
                    />
                  </div>
                  <div className='grid gap-2'>
                    <Label htmlFor='telegram-chat'>Chat ID</Label>
                    <Input
                      id='telegram-chat'
                      placeholder='-1001234567890 or 123456789'
                      value={chatId}
                      onChange={(e) => setChatId(e.target.value)}
                    />
                  </div>
                  <p className='text-xs text-muted-foreground'>
                    Create a bot with @BotFather and start a chat; use getUpdates or @userinfobot to
                    get the chat ID.
                  </p>
                </>
              )}
              {type === 'webhook' && (
                <>
                  <div className='grid gap-2'>
                    <Label htmlFor='webhook-url'>Webhook URL</Label>
                    <Input
                      id='webhook-url'
                      type='url'
                      placeholder='https://your-server.com/events'
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                    />
                  </div>
                  <div className='grid gap-2'>
                    <Label>HTTP Method</Label>
                    <SimpleSelect
                      value={method}
                      options={[
                        { value: 'POST', label: 'POST' },
                        { value: 'PUT', label: 'PUT' },
                        { value: 'PATCH', label: 'PATCH' },
                      ]}
                      onChange={(v) => setMethod(v as 'POST' | 'PUT' | 'PATCH')}
                    />
                  </div>
                  <div className='grid gap-2'>
                    <Label htmlFor='webhook-headers'>Headers (optional JSON)</Label>
                    <Textarea
                      id='webhook-headers'
                      placeholder='{"Authorization": "Bearer ..."}'
                      value={headersJson}
                      onChange={(e) => setHeadersJson(e.target.value)}
                      rows={2}
                      className='font-mono text-sm'
                    />
                  </div>
                </>
              )}
          </div>
        </BaseModal>

        <BaseModal
          open={!!deleteId}
          onOpenChange={(open) => { if (!open) setDeleteId(null) }}
          title='Remove notifier'
          description='This notifier will stop receiving events. This cannot be undone.'
          primaryText='Remove'
          secondaryText='Cancel'
          primaryVariant='destructive'
          isLoading={deleteMutation.isPending}
          onPrimaryAction={() => { if (deleteId) deleteMutation.mutate(deleteId) }}
          onSecondaryAction={() => { setDeleteId(null) }}
        />
      </>
    </DashboardPaneLayout>
  )
}
