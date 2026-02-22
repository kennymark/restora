import type { RawDatabase } from '#types/model-types'
import { Button } from '@/components/ui/button'
import { Trash2 } from 'lucide-react'

interface DatabaseSettingsTabProps {
  database: RawDatabase | null
  typeLabel: string
  onTestConnection: () => void
  onRemoveDatabase: () => void
}

export function DatabaseSettingsTab({
  database,
  typeLabel,
  onTestConnection,
  onRemoveDatabase,
}: DatabaseSettingsTabProps) {
  return (
    <div className='rounded-md border border-border bg-card'>
      <div className='border-b border-border/40 px-4 py-3'>
        <h3 className='font-semibold text-sm'>Connection settings</h3>
      </div>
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
    </div>
  )
}
