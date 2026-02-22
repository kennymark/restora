import { useState } from 'react'
import { BaseModal } from '@/components/ui/base-modal'
import { Combobox } from '@/components/ui/combobox'
import { Label } from '@/components/ui/label'
import { SimpleSelect } from '@/components/ui/simple-select'
import { cn } from '@/lib/utils'

export type RestoreBackupOption = { value: string; label: string }

interface RestoreDatabaseModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Database name for the description (e.g. selected database display name). */
  databaseLabel: string
  /** Options for the backup combobox when source is "backup". */
  backupOptions: RestoreBackupOption[]
  onRestore?: (payload: { sourceType: 'file' | 'backup'; backupId?: string; file?: File }) => void
}

export function RestoreDatabaseModal({
  open,
  onOpenChange,
  databaseLabel,
  backupOptions,
  onRestore,
}: RestoreDatabaseModalProps) {
  const [sourceType, setSourceType] = useState<'file' | 'backup'>('backup')
  const [selectedBackupId, setSelectedBackupId] = useState<string | undefined>()
  const [dragOver, setDragOver] = useState(false)

  const handlePrimaryAction = () => {
    if (sourceType === 'backup' && selectedBackupId) {
      onRestore?.({ sourceType: 'backup', backupId: selectedBackupId })
    } else if (sourceType === 'file') {
      onRestore?.({ sourceType: 'file' })
    }
    onOpenChange(false)
  }

  return (
    <BaseModal
      open={open}
      onOpenChange={onOpenChange}
      title='Restore Database'
      description={`Restore into ${databaseLabel}. Choose source (file or existing backup).`}
      primaryText='Restore'
      secondaryText='Cancel'
      onPrimaryAction={handlePrimaryAction}
      className='sm:max-w-md'>
      <div className='grid gap-4'>
        <div className='grid gap-2'>
          <Label>Restore source</Label>
          <SimpleSelect
            value={sourceType}
            options={[
              { value: 'file', label: 'File' },
              { value: 'backup', label: 'Existing database backup' },
            ]}
            onChange={(v) => setSourceType(v as 'file' | 'backup')}
          />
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
      </div>
    </BaseModal>
  )
}
