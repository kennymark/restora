import type { SharedProps } from '@adonisjs/inertia/types'
import { Head, router } from '@inertiajs/react'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { DashboardLayout } from '@/components/dashboard/layout'
import { type ServerErrorResponse, serverErrorResponder } from '@/lib/error'
import api from '@/lib/http'
import { PageHeader } from '@/components/dashboard/page_header'
import { AppCard } from '@/components/ui/app-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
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
import { Trash2 } from 'lucide-react'

type NotifierRow = {
  id: string
  type: string
  name: string
  createdAt: string
}

interface NotifiersProps extends SharedProps {
  notifiers: NotifierRow[]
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

const typeLabel: Record<NotifierType, string> = {
  slack: 'Slack',
  telegram: 'Telegram',
  webhook: 'Webhook',
}

export default function RestoraNotifiers({ notifiers }: NotifiersProps) {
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

  return (
    <DashboardLayout>
      <Head title='Notifiers' />
      <div className='space-y-6'>
        <PageHeader
          title='Notifiers'
          description='Configure Slack, Telegram, or custom webhooks to receive backup and restore events.'
          actions={<Button onClick={() => setAddOpen(true)}>Add Notifier</Button>}
        />

        <AppCard
          title='Event notifiers'
          description='Events (e.g. backup completed or failed) can be sent to these endpoints.'
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className='w-[80px]' />
              </TableRow>
            </TableHeader>
            <TableBody>
              {notifiers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className='text-center text-muted-foreground'>
                    No notifiers configured. Add one to receive events.
                  </TableCell>
                </TableRow>
              ) : (
                notifiers.map((n) => (
                  <TableRow key={n.id}>
                    <TableCell>
                      <Badge variant='secondary'>{typeLabel[n.type as NotifierType] ?? n.type}</Badge>
                    </TableCell>
                    <TableCell>{n.name}</TableCell>
                    <TableCell className='text-muted-foreground'>
                      {new Date(n.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant='ghost'
                        size='icon'
                        className='text-destructive hover:text-destructive'
                        onClick={() => setDeleteId(n.id)}
                      >
                        <Trash2 className='h-4 w-4' />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </AppCard>
      </div>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Add Notifier</DialogTitle>
            <DialogDescription>
              Choose where to send events (backup/restore success or failure). Slack and Telegram
              use their webhook/bot APIs; Webhook sends JSON to any URL.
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
                  Create a bot with @BotFather and start a chat; use a getUpdates request or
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
                  <Select value={method} onValueChange={(v) => setMethod(v as 'POST' | 'PUT' | 'PATCH')}>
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
                    placeholder='{"Authorization": "Bearer ...", "X-Custom": "value"}'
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
            <Button variant='outline' onClick={() => setAddOpen(false)} disabled={createMutation.isPending}>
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
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Removing…' : 'Remove'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  )
}
