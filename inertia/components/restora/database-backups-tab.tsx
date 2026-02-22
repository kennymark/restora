import type { RawBackup } from '#types/model-types'
import { DataTable } from '@/components/dashboard/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { StatCard } from '@/components/ui/stat-card'
import { TableContainer } from '@/components/ui/table-container'
import { cn } from '@/lib/utils'

const formatBytes = (bytes: number | null, decimals = 2) => {
  if (bytes === null || bytes === 0) return '0 Bytes'
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / k ** i).toFixed(dm))} ${sizes[i]}`
}

const formatDuration = (seconds: number | null) => {
  if (seconds === null) return '—'
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}m ${remainingSeconds}s`
}

interface DatabaseBackupsTabProps {
  backups: RawBackup[]
  stats?: {
    totalBackups: number
    successfulBackups: number
    latestBackupSize: number | null
    avgDuration: number | null
  } | null
  onRestoreClick: () => void
}

const backupColumns = (
  onRestoreClick: () => void,
): { key: string; header: string; cell: (b: RawBackup) => React.ReactNode }[] => [
    {
      key: 'name',
      header: 'NAME',
      cell: (b: RawBackup) => (
        <span className='font-medium font-mono text-xs'>
          {b.database?.name || b.database?.databaseName}_
          {b.executedAt ? new Date(b.executedAt).toISOString().split('T')[0] : 'scheduled'}
        </span>
      ),
    },
    {
      key: 'size',
      header: 'SIZE',
      cell: (b: RawBackup) => formatBytes(b.sizeBytes),
    },
    {
      key: 'duration',
      header: 'DURATION',
      cell: (b: RawBackup) => formatDuration(b.durationSeconds),
    },
    {
      key: 'destination',
      header: 'DESTINATION',
      cell: (b: RawBackup) => (
        <Badge variant='outline' className='text-xs font-normal'>
          {b.destination?.name || 'local'}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'STATUS',
      cell: (b: RawBackup) => {
        const variant =
          b.status === 'completed' ? 'success' : b.status === 'failed' ? 'error' : 'secondary'
        const label =
          b.status === 'completed' ? 'Success' : b.status.charAt(0).toUpperCase() + b.status.slice(1)
        return (
          <Badge variant={variant} className='gap-1.5 font-normal px-2.5 py-1'>
            <div
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                variant === 'success'
                  ? 'bg-quick-action-green'
                  : variant === 'error'
                    ? 'bg-quick-action-red'
                    : 'bg-slate-400',
              )}
            />
            <span>{label}</span>
          </Badge>
        )
      },
    },
    {
      key: 'created',
      header: 'CREATED',
      cell: (b: RawBackup) => (
        <span className='text-muted-foreground'>
          {b.executedAt ? new Date(b.executedAt).toLocaleString() : 'Scheduled'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      cell: (_b: RawBackup) => (
        <div className='flex items-center gap-2 justify-end'>
          <Button variant='outline' size='sm' className='h-7 text-xs'>
            Download
          </Button>
          <Button variant='secondary' size='sm' className='h-7 text-xs' onClick={onRestoreClick}>
            Restore
          </Button>
        </div>
      ),
    },
  ]

export function DatabaseBackupsTab({ backups, stats, onRestoreClick }: DatabaseBackupsTabProps) {
  return (
    <div className='space-y-6 flex-1 flex flex-col min-h-0'>
      <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
        <StatCard title='Total Backups' value={stats?.totalBackups ?? 0} subtitle='all time' />
        <StatCard title='Successful' value={stats?.successfulBackups ?? 0} subtitle='completed' />
        <StatCard
          title='Latest Size'
          value={formatBytes(stats?.latestBackupSize || 0)}
          subtitle='Today, 03:00 AM'
        />
        <StatCard
          title='Avg Duration'
          value={formatDuration(stats?.avgDuration || 0)}
          subtitle='last 7 days'
        />
      </div>

      <TableContainer
        title='Backup history'
        headerRight={<Badge variant='secondary'>{backups.length} backups</Badge>}
        fill>
        <DataTable<RawBackup>
          columns={backupColumns(onRestoreClick)}
          data={backups}
          emptyMessage='No backups yet.'
        />
      </TableContainer>
    </div>
  )
}
