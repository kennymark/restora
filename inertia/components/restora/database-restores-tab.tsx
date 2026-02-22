import type { RawRestoreOperation } from '#types/model-types'
import { DataTable } from '@/components/dashboard/data-table'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface DatabaseRestoresTabProps {
  restores: RawRestoreOperation[]
}

function statusVariant(status: string): 'success' | 'error' | 'secondary' {
  if (status === 'completed') return 'success'
  if (status === 'failed' || status === 'interrupted') return 'error'
  return 'secondary'
}

function formatDate(date: string | null) {
  if (!date) return '—'
  return new Date(date).toLocaleString()
}

export function DatabaseRestoresTab({ restores }: DatabaseRestoresTabProps) {
  const columns = [
    {
      key: 'source',
      header: 'SOURCE',
      cell: (r: RawRestoreOperation) => {
        if (r.backup) {
          const db = r.backup.database
          const name = (db?.name || db?.databaseName) ?? 'backup'
          const d = r.backup.executedAt ? new Date(r.backup.executedAt).toISOString().split('T')[0] : '—'
          return <span className='font-medium font-mono text-xs'>{name}_{d}</span>
        }
        return <span className='font-mono text-xs'>{r.sourceFilePath ?? '—'}</span>
      },
    },
    {
      key: 'restoredTo',
      header: 'RESTORED TO',
      cell: (r: RawRestoreOperation) => (
        <span className='text-sm'>{(r.destinationDatabase?.name || r.destinationDatabase?.databaseName) ?? '—'}</span>
      ),
    },
    {
      key: 'status',
      header: 'STATUS',
      cell: (r: RawRestoreOperation) => {
        const variant = statusVariant(r.status)
        const label = r.status.charAt(0).toUpperCase() + r.status.slice(1)
        return (
          <Badge variant={variant} className='gap-1.5 font-normal px-2.5 py-1'>
            <div
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                variant === 'success' ? 'bg-quick-action-green' : variant === 'error' ? 'bg-quick-action-red' : 'bg-slate-400',
              )}
            />
            <span>{label}</span>
          </Badge>
        )
      },
    },
    {
      key: 'started',
      header: 'STARTED',
      cell: (r: RawRestoreOperation) => <span className='text-muted-foreground text-sm'>{formatDate(r.startedAt)}</span>,
    },
    {
      key: 'completed',
      header: 'COMPLETED',
      cell: (r: RawRestoreOperation) => <span className='text-muted-foreground text-sm'>{formatDate(r.completedAt)}</span>,
    },
  ]

  return (
    <div className='flex-1 rounded-md border border-border bg-card'>
      <div className='p-4 border-b border-border/40 flex items-center justify-between'>
        <h3 className='font-semibold text-sm'>Restore history</h3>
        <Badge variant='secondary'>{restores.length} restores</Badge>
      </div>
      <DataTable<RawRestoreOperation>
        columns={columns}
        data={restores}
        emptyMessage='No restores yet. Run a restore from a backup to see history here.'
      />
    </div>
  )
}
