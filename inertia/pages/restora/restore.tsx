import type { SharedProps } from '@adonisjs/inertia/types'
import { Head } from '@inertiajs/react'
import { useState } from 'react'
import { DashboardLayout } from '@/components/dashboard/layout'
import { PageHeader } from '@/components/dashboard/page_header'
import { AppCard } from '@/components/ui/app-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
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
import { cn } from '@/lib/utils'

type RestoreRow = {
  id: string
  status: string
  startedAt: string | null
  completedAt: string | null
  createdAt: string
  destinationDatabase: { id: string; name: string | null; databaseName: string }
  backup: { id: string } | null
}

type BackupOption = {
  id: string
  executedAt: string | null
  database: { name: string | null; databaseName: string }
}
type DatabaseOption = { id: string; name: string | null; databaseName: string }

interface RestoreProps extends SharedProps {
  restores: RestoreRow[]
  lastBackups: BackupOption[]
  databases: DatabaseOption[]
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

export default function RestoraRestore({ restores, lastBackups, databases }: RestoreProps) {
  const [restoreOpen, setRestoreOpen] = useState(false)
  const [sourceType, setSourceType] = useState<'file' | 'backup'>('backup')
  const [selectedBackupId, setSelectedBackupId] = useState<string | undefined>()
  const [selectedDestinationId, setSelectedDestinationId] = useState<string>('')
  const [dragOver, setDragOver] = useState(false)

  const backupOptions = lastBackups.map((b) => ({
    value: b.id,
    label: `${b.database?.name || b.database?.databaseName} — ${b.executedAt ? new Date(b.executedAt).toLocaleString() : '—'}`,
  }))

  return (
    <DashboardLayout>
      <Head title='Restore' />
      <div className='space-y-6'>
        <PageHeader
          title='Restore'
          description='Restore a database from a file or an existing backup.'
          actions={<Button onClick={() => setRestoreOpen(true)}>Restore Database</Button>}
        />

        <AppCard title='Recent restore operations' description='Status and destination.'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Destination</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Started</TableHead>
                <TableHead>Completed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {restores.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className='text-center text-muted-foreground'>
                    No restore operations yet.
                  </TableCell>
                </TableRow>
              ) : (
                restores.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>
                      {r.destinationDatabase?.name || r.destinationDatabase?.databaseName}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(r.status)}>{r.status}</Badge>
                    </TableCell>
                    <TableCell>
                      {r.startedAt ? new Date(r.startedAt).toLocaleString() : '—'}
                    </TableCell>
                    <TableCell>
                      {r.completedAt ? new Date(r.completedAt).toLocaleString() : '—'}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </AppCard>
      </div>

      <Dialog open={restoreOpen} onOpenChange={setRestoreOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Restore Database</DialogTitle>
            <DialogDescription>
              Choose source (file or existing backup) and destination database. Verify destination
              storage is configured.
            </DialogDescription>
          </DialogHeader>
            <div className='grid gap-4 py-4'>
              <div className='grid gap-2'>
                <Label>Restore source</Label>
                <Select value={sourceType} onValueChange={(v) => setSourceType(v as 'file' | 'backup')}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='file'>File</SelectItem>
                    <SelectItem value='backup'>Existing database backup</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {sourceType === 'file' && (
                <div className='grid gap-2'>
                  <Label>Backup file</Label>
                  <label
                    className={cn(
                      'border-2 border-dashed rounded-lg p-8 text-center text-muted-foreground cursor-pointer block',
                      dragOver && 'border-primary bg-primary/5',
                    )}
                    onDragOver={(e) => {
                      e.preventDefault()
                      setDragOver(true)
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault()
                      setDragOver(false)
                      // TODO: handle file
                    }}>
                    <input type='file' className='sr-only' accept='.sql,.dump,.custom' />
                    Drop backup file here or click to browse
                  </label>
                </div>
              )}
              {sourceType === 'backup' && (
                <div className='grid gap-2'>
                  <Label>Select backup (last 20)</Label>
                  <Combobox
                    options={backupOptions}
                    value={selectedBackupId}
                    onValueChange={setSelectedBackupId}
                    placeholder='Search backups...'
                    searchPlaceholder='Search...'
                  />
                </div>
              )}
              <div className='grid gap-2'>
                <Label>Destination database</Label>
                <Select value={selectedDestinationId} onValueChange={setSelectedDestinationId}>
                  <SelectTrigger>
                    <SelectValue placeholder='Select destination' />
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
            </div>
            <DialogFooter>
              <Button variant='outline' onClick={() => setRestoreOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  // TODO: verify destination config, then submit
                  setRestoreOpen(false)
                }}>
                Restore
              </Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
