import type { RawDatabase } from '#types/model-types'
import { useMutation } from '@tanstack/react-query'
import { Link2, MessageSquare, Send, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { TableContainer } from '@/components/ui/table-container'
import api from '@/lib/http'
import { cn } from '@/lib/utils'

type RawNotifier = { id: string; type: string; name: string }

interface DatabaseSettingsTabProps {
  database: RawDatabase | null
  databaseId: string | null
  typeLabel: string
  notifiers: RawNotifier[]
  enabledNotifierIds: string[]
  onNotifiersUpdated: () => void
  onTestConnection: () => void
  onRemoveDatabase: () => void
}

function getNotifierTypeInfo(type: string) {
  switch (type) {
    case 'slack':
      return { label: 'Slack', icon: MessageSquare }
    case 'telegram':
      return { label: 'Telegram', icon: Send }
    case 'webhook':
    default:
      return { label: 'Webhook', icon: Link2 }
  }
}

export function DatabaseSettingsTab({
  database,
  databaseId,
  typeLabel,
  notifiers,
  enabledNotifierIds,
  onNotifiersUpdated,
  onTestConnection,
  onRemoveDatabase,
}: DatabaseSettingsTabProps) {
  const updateNotifiersMutation = useMutation({
    mutationFn: (notifierIds: string[]) =>
      api.put<{ data: { enabledNotifierIds: string[] } }>(`/databases/${databaseId}/notifiers`, {
        notifierIds,
      }),
    onSuccess: () => {
      toast.success('Notification settings updated')
      onNotifiersUpdated()
    },
    onError: () => toast.error('Failed to update notification settings'),
  })

  const handleNotifierToggle = (notifierId: string, enabled: boolean) => {
    if (!databaseId) return
    const next = enabled
      ? [...enabledNotifierIds, notifierId]
      : enabledNotifierIds.filter((id) => id !== notifierId)
    updateNotifiersMutation.mutate(next)
  }

  return (
    <div className='space-y-6'>
      <TableContainer title='Connection settings'>
        <div className='p-4 space-y-4'>
          <div className='grid gap-3 sm:grid-cols-2'>
            <div className='flex flex-col gap-0.5'>
              <span className='text-xs text-muted-foreground'>Database name</span>
              <span className='text-sm font-medium'>{database?.databaseName ?? '—'}</span>
            </div>
            <div className='flex flex-col gap-0.5'>
              <span className='text-xs text-muted-foreground'>Engine</span>
              <span className='text-sm font-medium'>{typeLabel}</span>
            </div>
            <div className='flex flex-col gap-0.5'>
              <span className='text-xs text-muted-foreground'>Host</span>
              <span className='text-sm font-medium'>{database?.host ?? '—'}</span>
            </div>
            <div className='flex flex-col gap-0.5'>
              <span className='text-xs text-muted-foreground'>Port</span>
              <span className='text-sm font-medium'>{database?.port ?? '—'}</span>
            </div>
            <div className='flex flex-col gap-0.5'>
              <span className='text-xs text-muted-foreground'>Status</span>
              <span className='text-sm font-medium text-muted-foreground'>—</span>
            </div>
          </div>
          <div className='flex flex-wrap items-center gap-2 pt-2'>
            <Button variant='outline' onClick={onTestConnection}>
              Test connection
            </Button>
            <Button
              variant='outline'
              className='text-destructive hover:text-destructive hover:bg-destructive/10'
              onClick={onRemoveDatabase}>
              <Trash2 className='mr-2 h-4 w-4' />
              Remove database
            </Button>
          </div>
        </div>
      </TableContainer>

      <TableContainer title='Notifications'>
        <div className='p-4 space-y-3'>
          <p className='text-sm text-muted-foreground'>
            Enable which channels receive backup and restore alerts for this database. Configure
            channels in Notifiers first.
          </p>
          {notifiers.length === 0 ? (
            <p className='text-sm text-muted-foreground'>
              No notifiers configured. Add Slack, Telegram, or webhooks in Notifiers to enable them
              here.
            </p>
          ) : (
            <ul className='space-y-2'>
              {notifiers.map((notifier) => {
                const info = getNotifierTypeInfo(notifier.type)
                const Icon = info.icon
                const enabled = enabledNotifierIds.includes(notifier.id)
                return (
                  <li
                    key={notifier.id}
                    className={cn(
                      'flex items-center justify-between rounded-lg border border-border px-3 py-2',
                      updateNotifiersMutation.isPending && 'opacity-70',
                    )}>
                    <div className='flex items-center gap-2'>
                      <span className='flex h-8 w-8 items-center justify-center rounded-md bg-muted'>
                        <Icon className='h-4 w-4 text-muted-foreground' />
                      </span>
                      <div>
                        <span className='text-sm font-medium'>{notifier.name}</span>
                        <span className='ml-2 text-xs text-muted-foreground'>({info.label})</span>
                      </div>
                    </div>
                    <Switch
                      checked={enabled}
                      onCheckedChange={(checked) => handleNotifierToggle(notifier.id, checked)}
                      disabled={updateNotifiersMutation.isPending}
                    />
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </TableContainer>
    </div>
  )
}
