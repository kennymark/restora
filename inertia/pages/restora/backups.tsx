import type { SharedProps } from '@adonisjs/inertia/types'
import { Head } from '@inertiajs/react'
import { useState } from 'react'
import { DashboardLayout } from '@/components/dashboard/layout'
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
import { Switch } from '@/components/ui/switch'
import { Input } from '@/components/ui/input'

type BackupRow = {
  id: string
  type: string
  scheduleCron: string | null
  status: string
  executedAt: string | null
  webhookEnabled: boolean
  createdAt: string
  database: { id: string; name: string | null; databaseName: string }
  destination: { id: string; name: string; provider: string }
}

type DatabaseOption = { id: string; name: string | null; databaseName: string }
type DestinationOption = { id: string; name: string; provider: string }

type PredefinedSchedule = { label: string; cron: string; value: string }

interface BackupsProps extends SharedProps {
  backups: BackupRow[]
  databases: DatabaseOption[]
  destinations: DestinationOption[]
  predefinedSchedules: PredefinedSchedule[]
}

const statusVariant = (status: string) => {
  switch (status) {
    case 'completed':
      return 'default'
    case 'failed':
    case 'interrupted':
      return 'destructive'
    case 'running':
      return 'secondary'
    default:
      return 'outline'
  }
}

export default function RestoraBackups({
  backups,
  databases,
  destinations,
  predefinedSchedules,
}: BackupsProps) {
  const [createOpen, setCreateOpen] = useState(false)
  const [backupType, setBackupType] = useState<'one_time' | 'scheduled'>('one_time')
  const [schedulePreset, setSchedulePreset] = useState<string>('')
  const [customCron, setCustomCron] = useState('')
  const [selectedDatabaseId, setSelectedDatabaseId] = useState<string>('')
  const [selectedDestinationId, setSelectedDestinationId] = useState<string>('')
  const [webhookEnabled, setWebhookEnabled] = useState(true)

  const scheduleCronDisplay = (cron: string | null) => {
    if (!cron) return '—'
    const preset = predefinedSchedules.find((s) => s.value === cron)
    return preset ? preset.label : cron
  }

  return (
    <DashboardLayout>
      <Head title='Backups' />
      <div className='space-y-6'>
        <PageHeader
          title='Backups'
          description='View and create PostgreSQL backups. Backups use pg_dump.'
          actions={
            <Button onClick={() => setCreateOpen(true)}>Create Backup</Button>
          }
        />

        <AppCard title='All backups' description='Execution time, type, schedule, and status.'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Execution time</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {backups.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className='text-center text-muted-foreground'>
                    No backups yet. Create one to get started.
                  </TableCell>
                </TableRow>
              ) : (
                backups.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell>
                      {b.executedAt
                        ? new Date(b.executedAt).toLocaleString()
                        : b.status === 'pending'
                          ? 'Scheduled'
                          : '—'}
                    </TableCell>
                    <TableCell>{b.type === 'scheduled' ? 'Scheduled' : 'One-time'}</TableCell>
                    <TableCell>{scheduleCronDisplay(b.scheduleCron)}</TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(b.status)}>{b.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </AppCard>
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Create Backup</DialogTitle>
            <DialogDescription>
              Select database and destination. Backups use pg_dump. Webhook notifications can be
              toggled.
            </DialogDescription>
          </DialogHeader>
          <div className='grid gap-4 py-4'>
            <div className='grid gap-2'>
              <Label>Type</Label>
              <Select
                value={backupType}
                onValueChange={(v) => setBackupType(v as 'one_time' | 'scheduled')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='one_time'>One-time</SelectItem>
                  <SelectItem value='scheduled'>Scheduled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {backupType === 'scheduled' && (
              <>
                <div className='grid gap-2'>
                  <Label>Schedule</Label>
                  <Select value={schedulePreset} onValueChange={setSchedulePreset}>
                    <SelectTrigger>
                      <SelectValue placeholder='Predefined or custom' />
                    </SelectTrigger>
                    <SelectContent>
                      {predefinedSchedules.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className='grid gap-2'>
                  <Label>Custom cron (if not using preset)</Label>
                  <Input
                    placeholder='e.g. 0 6 * * *'
                    value={customCron}
                    onChange={(e) => setCustomCron(e.target.value)}
                  />
                </div>
              </>
            )}
            <div className='grid gap-2'>
              <Label>Database</Label>
              <Select value={selectedDatabaseId} onValueChange={setSelectedDatabaseId}>
                <SelectTrigger>
                  <SelectValue placeholder='Select database' />
                </SelectTrigger>
                <SelectContent>
                  {databases.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name || d.databaseName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className='grid gap-2'>
              <Label>Destination</Label>
              <Select value={selectedDestinationId} onValueChange={setSelectedDestinationId}>
                <SelectTrigger>
                  <SelectValue placeholder='Select destination' />
                </SelectTrigger>
                <SelectContent>
                  {destinations.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name} ({d.provider})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className='flex items-center justify-between'>
              <Label htmlFor='webhook'>Webhook notifications</Label>
              <Switch id='webhook' checked={webhookEnabled} onCheckedChange={setWebhookEnabled} />
            </div>
          </div>
          <DialogFooter>
            <Button variant='outline' onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                // TODO: submit to API
                setCreateOpen(false)
              }}>
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
