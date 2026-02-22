import type { SharedProps } from '@adonisjs/inertia/types'
import { Head, router } from '@inertiajs/react'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  Bell,
  Link2,
  MessageSquare,
  Plus,
  Send,
  Trash2,
} from 'lucide-react'
import { DashboardPaneLayout } from '@/components/dashboard/pane-layout'
import { type ServerErrorResponse, serverErrorResponder } from '@/lib/error'
import api from '@/lib/http'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { cn } from '@/lib/utils'

type NotifierRow = {
  id: string
  type: string
  name: string
  createdAt: string
}

interface NotifiersProps extends SharedProps {
  notifiers: NotifierRow[]
  selectedNotifierId: string | null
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

export default function RestoraNotifiers({
  notifiers,
  selectedNotifierId,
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
  const [triggerEnabled, setTriggerEnabled] = useState<Record<string, boolean>>({
    'backup.success': true,
    'backup.failed': true,
    'restore.success': true,
    'restore.failed': true,
  })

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
  const selectedTypeInfo = selectedNotifier
    ? getNotifierTypeInfo(selectedNotifier.type)
    : null
  const enabledCount = Object.values(triggerEnabled).filter(Boolean).length

  return (
    <DashboardPaneLayout
      pane={
        <>
          <div className='flex items-center justify-between p-4 border-b border-border/40'>
            <span className='font-mono text-xs font-semibold text-muted-foreground tracking-wider uppercase'>
              NOTIFIERS
            </span>
            <Button
              variant='ghost'
              size='icon'
              className='h-6 w-6'
              onClick={() => setAddOpen(true)}>
              <Plus className='h-4 w-4' />
            </Button>
          </div>
          <div className='p-2 space-y-1'>
            <div className='px-2 py-1.5 mb-2'>
              <input
                className='flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring'
                placeholder='Filter...'
              />
            </div>
            {notifiers.map((n) => {
              const info = getNotifierTypeInfo(n.type)
              const Icon = info.icon
              const isSelected = selectedNotifierId === n.id
              return (
                <button
                  type='button'
                  key={n.id}
                  onClick={() => handleSelectNotifier(n.id)}
                  className={cn(
                    'w-full flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors text-left',
                    isSelected
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground',
                  )}>
                  <div
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded text-[10px] font-bold',
                      info.color,
                    )}>
                    <Icon className='h-4 w-4' />
                  </div>
                  <div className='flex flex-col gap-0.5 overflow-hidden min-w-0'>
                    <span className='truncate leading-none'>{n.name}</span>
                    <span className='text-[10px] text-muted-foreground truncate leading-none'>
                      {info.label} 0 events
                    </span>
                  </div>
                  <div className='ml-auto h-1.5 w-1.5 rounded-full bg-quick-action-green shrink-0' />
                </button>
              )
            })}
          </div>
        </>
      }>
      <>
        <Head title='Notifiers' />
        {!selectedNotifierId ? (
          <div className='flex h-full flex-col items-center justify-center space-y-4'>
            <div className='rounded-full bg-muted p-4'>
              <Bell className='h-8 w-8 text-muted-foreground' />
            </div>
            <div className='text-center'>
              <h3 className='font-semibold text-lg'>Select a notifier</h3>
              <p className='text-muted-foreground text-sm max-w-sm mt-1'>
                Select a notifier from the sidebar to view its details, events, and
                settings.
              </p>
            </div>
          </div>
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
                    <h1 className='text-xl font-bold tracking-tight'>
                      {selectedNotifier?.name}
                    </h1>
                    <Badge variant='success' className='gap-1.5 font-normal px-2.5 py-1'>
                      <div className='h-1.5 w-1.5 rounded-full bg-quick-action-green' />
                      Active
                    </Badge>
                  </div>
                  <p className='text-sm text-muted-foreground'>
                    {selectedTypeInfo?.label} #{selectedNotifier?.name?.toLowerCase().replace(/\s+/g, '-') ?? 'alerts'}
                  </p>
                </div>
              </div>
              <div className='flex items-center gap-2'>
                <Button
                  variant='outline'
                  onClick={() => toast.info('Send test not yet implemented')}>
                  <Send className='mr-2 h-4 w-4' />
                  Send test
                </Button>
                <Button onClick={() => setAddOpen(true)}>
                  <Plus className='mr-2 h-4 w-4' />
                  Add notifier
                </Button>
              </div>
            </div>

            <Tabs defaultValue='overview' className='flex-1 flex flex-col space-y-6'>
              <div className='border-b border-border/40'>
                <TabsList className='h-9 w-auto bg-transparent p-0'>
                  <TabsTrigger
                    value='overview'
                    className='relative h-9 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-2 font-medium text-muted-foreground shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none'>
                    Overview
                  </TabsTrigger>
                  <TabsTrigger
                    value='events'
                    className='relative h-9 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-2 font-medium text-muted-foreground shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none'>
                    Events
                  </TabsTrigger>
                  <TabsTrigger
                    value='settings'
                    className='relative h-9 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-2 font-medium text-muted-foreground shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none'>
                    Settings
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value='overview' className='space-y-6 mt-0 flex-1 flex flex-col min-h-0'>
                <div className='grid gap-4 md:grid-cols-3'>
                  <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                      <CardTitle className='text-xs font-medium text-muted-foreground uppercase tracking-wider'>
                        Total fired
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className='text-2xl font-bold'>0</div>
                      <p className='text-xs text-muted-foreground'>all time</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                      <CardTitle className='text-xs font-medium text-muted-foreground uppercase tracking-wider'>
                        Fail rate
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className='text-2xl font-bold'>0%</div>
                      <p className='text-xs text-muted-foreground'>delivery failures</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                      <CardTitle className='text-xs font-medium text-muted-foreground uppercase tracking-wider'>
                        Last fired
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className='text-2xl font-bold'>—</div>
                      <p className='text-xs text-muted-foreground'>most recent event</p>
                    </CardContent>
                  </Card>
                </div>

                <div className='rounded-md border border-border bg-card'>
                  <div className='p-4 border-b border-border/40 flex items-center justify-between'>
                    <h3 className='font-semibold text-sm'>Trigger events</h3>
                    <Badge variant='secondary'>{enabledCount} enabled</Badge>
                  </div>
                  <div className='p-4 space-y-3'>
                    {TRIGGER_EVENTS.map((ev) => (
                      <div
                        key={ev.key}
                        className='flex items-center justify-between gap-4'>
                        <div className='flex items-center gap-2'>
                          <div
                            className={cn('h-2 w-2 rounded-full shrink-0', ev.dot)}
                          />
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
                </div>

                <div className='flex-1 rounded-md border border-border bg-card'>
                  <div className='p-4 border-b border-border/40 flex items-center justify-between'>
                    <h3 className='font-semibold text-sm'>Recent deliveries</h3>
                    <Badge variant='secondary'>0 recent</Badge>
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className='font-mono text-xs uppercase text-muted-foreground'>
                          Event
                        </TableHead>
                        <TableHead className='font-mono text-xs uppercase text-muted-foreground'>
                          Database
                        </TableHead>
                        <TableHead className='font-mono text-xs uppercase text-muted-foreground'>
                          Time
                        </TableHead>
                        <TableHead className='font-mono text-xs uppercase text-muted-foreground'>
                          Delivery
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell
                          colSpan={4}
                          className='text-center text-muted-foreground py-8'>
                          No deliveries yet.
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </TabsContent>

              <TabsContent value='events' className='mt-0'>
                <div className='rounded-md border border-border bg-card'>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className='font-mono text-xs uppercase text-muted-foreground'>
                          Event
                        </TableHead>
                        <TableHead className='font-mono text-xs uppercase text-muted-foreground'>
                          Database
                        </TableHead>
                        <TableHead className='font-mono text-xs uppercase text-muted-foreground'>
                          Time
                        </TableHead>
                        <TableHead className='font-mono text-xs uppercase text-muted-foreground'>
                          Delivery
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell className='font-mono text-sm'>
                          <Badge variant='success' className='font-mono text-xs font-normal'>
                            backup.success
                          </Badge>
                        </TableCell>
                        <TableCell className='text-sm'>prod-postgres</TableCell>
                        <TableCell className='text-sm text-muted-foreground'>2m ago</TableCell>
                        <TableCell className='text-sm'>
                          <span className='inline-flex items-center gap-1.5'>
                            <span className='h-1.5 w-1.5 rounded-full bg-quick-action-green' />
                            Delivered
                          </span>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className='font-mono text-sm'>
                          <Badge variant='success' className='font-mono text-xs font-normal'>
                            backup.success
                          </Badge>
                        </TableCell>
                        <TableCell className='text-sm'>analytics-pg</TableCell>
                        <TableCell className='text-sm text-muted-foreground'>3m ago</TableCell>
                        <TableCell className='text-sm'>
                          <span className='inline-flex items-center gap-1.5'>
                            <span className='h-1.5 w-1.5 rounded-full bg-quick-action-green' />
                            Delivered
                          </span>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className='font-mono text-sm'>
                          <Badge variant='warning' className='font-mono text-xs font-normal'>
                            restore.failed
                          </Badge>
                        </TableCell>
                        <TableCell className='text-sm'>staging-db</TableCell>
                        <TableCell className='text-sm text-muted-foreground'>1h ago</TableCell>
                        <TableCell className='text-sm'>
                          <span className='inline-flex items-center gap-1.5'>
                            <span className='h-1.5 w-1.5 rounded-full bg-quick-action-green' />
                            Delivered
                          </span>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className='font-mono text-sm'>
                          <Badge variant='error' className='font-mono text-xs font-normal'>
                            backup.failed
                          </Badge>
                        </TableCell>
                        <TableCell className='text-sm'>mysql-legacy</TableCell>
                        <TableCell className='text-sm text-muted-foreground'>4h ago</TableCell>
                        <TableCell className='text-sm'>
                          <span className='inline-flex items-center gap-1.5 text-quick-action-red'>
                            <span className='h-1.5 w-1.5 rounded-full bg-quick-action-red' />
                            Failed
                          </span>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className='font-mono text-sm'>
                          <Badge variant='success' className='font-mono text-xs font-normal'>
                            backup.success
                          </Badge>
                        </TableCell>
                        <TableCell className='text-sm'>mongo-logs</TableCell>
                        <TableCell className='text-sm text-muted-foreground'>6h ago</TableCell>
                        <TableCell className='text-sm'>
                          <span className='inline-flex items-center gap-1.5'>
                            <span className='h-1.5 w-1.5 rounded-full bg-quick-action-green' />
                            Delivered
                          </span>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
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
                    <Button onClick={() => toast.info('Save not yet implemented')}>
                      Save changes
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

        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogContent className='sm:max-w-md'>
            <DialogHeader>
              <DialogTitle>Add Notifier</DialogTitle>
              <DialogDescription>
                Choose where to send events (backup/restore success or failure).
                Slack and Telegram use their webhook/bot APIs; Webhook sends JSON
                to any URL.
              </DialogDescription>
            </DialogHeader>
            <div className='grid gap-4 py-4'>
              <div className='grid gap-2'>
                <Label>Type</Label>
                <Select value={type} onValueChange={(v) => setType(v as NotifierType)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='slack'>Slack</SelectItem>
                    <SelectItem value='telegram'>Telegram</SelectItem>
                    <SelectItem value='webhook'>Webhook</SelectItem>
                  </SelectContent>
                </Select>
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
                    Create a bot with @BotFather and start a chat; use getUpdates or
                    @userinfobot to get the chat ID.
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
                    <Select
                      value={method}
                      onValueChange={(v) =>
                        setMethod(v as 'POST' | 'PUT' | 'PATCH')
                      }>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='POST'>POST</SelectItem>
                        <SelectItem value='PUT'>PUT</SelectItem>
                        <SelectItem value='PATCH'>PATCH</SelectItem>
                      </SelectContent>
                    </Select>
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
            <DialogFooter>
              <Button
                variant='outline'
                onClick={() => setAddOpen(false)}
                disabled={createMutation.isPending}>
                Cancel
              </Button>
              <Button onClick={handleAdd} disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Adding…' : 'Add'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Remove notifier</AlertDialogTitle>
              <AlertDialogDescription>
                This notifier will stop receiving events. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
                onClick={() => deleteId && deleteMutation.mutate(deleteId)}
                disabled={deleteMutation.isPending}>
                {deleteMutation.isPending ? 'Removing…' : 'Remove'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
    </DashboardPaneLayout>
  )
}
