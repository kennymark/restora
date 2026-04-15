import type { SharedProps } from '@adonisjs/inertia/types'
import { Head, router, usePage } from '@inertiajs/react'
import { useMutation } from '@tanstack/react-query'
import { Database, Play, Plus } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import type {
  RawBackup,
  RawDatabase,
  RawDestination,
  RawRestoreOperation,
} from '#types/model-types'
import { EntityPane } from '@/components/dashboard/entity-pane'
import { PaneEmptyState } from '@/components/dashboard/pane-empty-state'
import { DashboardPaneLayout } from '@/components/dashboard/pane-layout'
import { PaneListItem } from '@/components/dashboard/pane-list-item'
import { PaneTabsBar } from '@/components/dashboard/pane-tabs-bar'
import { AddDatabaseModal } from '@/components/restora/add-database-modal'
import { CreateBackupModal } from '@/components/restora/create-backup-modal'
import { DatabaseBackupsTab } from '@/components/restora/database-backups-tab'
import { DatabaseRestoresTab } from '@/components/restora/database-restores-tab'
import { DatabaseSettingsTab } from '@/components/restora/database-settings-tab'
import { RestoreDatabaseModal } from '@/components/restora/restore-database-modal'
import { BaseModal } from '@/components/ui/base-modal'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { useInertiaParams } from '@/hooks/use-inertia-params'
import api from '@/lib/http'
import { cn } from '@/lib/utils'

type PredefinedSchedule = { label: string; cron: string; value: string }

const VALID_TABS = ['backups', 'restores', 'settings'] as const
type TabValue = (typeof VALID_TABS)[number]

type RawNotifier = { id: string; type: string; name: string }

interface DatabasesProps extends SharedProps {
  databases: RawDatabase[]
  selectedDatabaseId: string | null
  tab: TabValue
  backups?: RawBackup[]
  destinations?: RawDestination[]
  predefinedSchedules?: PredefinedSchedule[]
  restores?: RawRestoreOperation[]
  lastBackups?: RawBackup[]
  notifiers?: RawNotifier[]
  enabledNotifierIds?: string[]
  stats?: {
    totalBackups: number
    successfulBackups: number
    latestBackupSize: number | null
    avgDuration: number | null
  }
}

const getDatabaseTypeInfo = (type: string) => {
  switch (type?.toLowerCase()) {
    case 'postgres':
    case 'postgresql':
      return {
        label: 'PostgreSQL',
        initials: 'PO',
        color: 'bg-quick-action-indigo-bg text-quick-action-indigo',
      }
    case 'mysql':
      return {
        label: 'MySQL',
        initials: 'MY',
        color: 'bg-quick-action-orange-bg text-quick-action-orange',
      }
    case 'mongodb':
      return {
        label: 'MongoDB',
        initials: 'MO',
        color: 'bg-quick-action-green-bg text-quick-action-green',
      }
    case 'redis':
      return {
        label: 'Redis',
        initials: 'RE',
        color: 'bg-quick-action-red-bg text-quick-action-red',
      }
    default:
      return { label: 'Database', initials: 'DB', color: 'bg-slate-500/20 text-slate-400' }
  }
}

export default function RestoraDatabases({
  databases,
  selectedDatabaseId,
  tab,
  backups = [],
  destinations = [],
  predefinedSchedules = [],
  restores = [],
  lastBackups = [],
  notifiers = [],
  enabledNotifierIds = [],
  stats,
}: DatabasesProps) {
  const { query, updateQuery } = useInertiaParams()
  const currentTab = (query.tab as TabValue) || 'backups'

  const [addDatabaseOpen, setAddDatabaseOpen] = useState(false)
  const [createBackupOpen, setCreateBackupOpen] = useState(false)
  const [restoreOpen, setRestoreOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/databases/${id}`),
    onSuccess: () => {
      setDeleteId(null)
      router.get('/databases', {}, { replace: true })
    },
    onError: () => toast.error('Failed to remove database'),
  })

  const handleSelectDatabase = (id: string) => {
    updateQuery({ databaseId: id })
  }

  const handleTabChange = (value: string) => {
    updateQuery({ tab: value as TabValue })
  }

  const selectedDatabase = databases.find((d) => d.id === selectedDatabaseId)
  const typeInfo = selectedDatabase
    ? getDatabaseTypeInfo(selectedDatabase.type || 'postgres')
    : null

  const backupOptions = lastBackups.map((b) => ({
    value: b.id,
    label: `${b.database?.name || b.database?.databaseName} — ${b.executedAt ? new Date(b.executedAt).toLocaleString() : '—'}`,
  }))

  return (
    <DashboardPaneLayout
      pane={
        <EntityPane title='DATABASES' onAddClick={() => setAddDatabaseOpen(true)}>
          {databases.map((d) => {
            const info = getDatabaseTypeInfo(d.type || 'postgres')
            return (
              <PaneListItem
                key={d.id}
                isSelected={selectedDatabaseId === d.id}
                onClick={() => handleSelectDatabase(d.id)}
                icon={<span className='text-[10px] font-bold'>{info.initials}</span>}
                iconClassName={info.color}
                title={d.name || d.databaseName}
                subtitle={info.label}
              />
            )
          })}
        </EntityPane>
      }>
      <>
        <Head title='Databases' />
        {!selectedDatabaseId ? (
          <PaneEmptyState
            icon={<Database />}
            title='Select a database'
            description='Select a database from the sidebar to view its details, backups, and restore history.'
          />
        ) : (
          <div className='space-y-6 h-full flex flex-col'>
            {/* Header Section */}
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-4'>
                <div
                  className={cn(
                    'flex h-12 w-12 items-center justify-center rounded-lg text-sm font-bold',
                    typeInfo?.color,
                  )}>
                  {typeInfo?.initials}
                </div>
                <div>
                  <h1 className='text-xl font-bold tracking-tight'>
                    {selectedDatabase?.name || selectedDatabase?.databaseName}
                  </h1>
                  <p className='text-sm text-muted-foreground'>
                    {typeInfo?.label} · {selectedDatabase?.host}:{selectedDatabase?.port}
                  </p>
                </div>
              </div>
              <div className='flex items-center gap-2'>
                <Button variant='outline' onClick={() => setCreateBackupOpen(true)} leftIcon={<Play />}>
                  Create backup
                </Button>
                <Button onClick={() => setRestoreOpen(true)} leftIcon={<Plus />}>
                  New restore
                </Button>
              </div>
            </div>

            <Tabs
              value={currentTab}
              onValueChange={handleTabChange}
              className='flex-1 flex flex-col space-y-6'>
              <PaneTabsBar
                tabs={[
                  { value: 'backups', label: 'Backups' },
                  { value: 'restores', label: 'Restores' },
                  { value: 'settings', label: 'Settings' },
                ]}
              />

              <TabsContent value='backups' className='mt-0 flex-1 flex flex-col min-h-0'>
                <DatabaseBackupsTab
                  backups={backups}
                  stats={stats ?? null}
                  onRestoreClick={() => setRestoreOpen(true)}
                />
              </TabsContent>

              <TabsContent value='restores' className='mt-0 flex-1 flex flex-col min-h-0'>
                <DatabaseRestoresTab restores={restores} />
              </TabsContent>

              <TabsContent value='settings' className='mt-0'>
                <DatabaseSettingsTab
                  database={selectedDatabase ?? null}
                  databaseId={selectedDatabaseId}
                  typeLabel={typeInfo?.label ?? '—'}
                  notifiers={notifiers}
                  enabledNotifierIds={enabledNotifierIds}
                  onNotifiersUpdated={() => router.reload()}
                  onTestConnection={() => toast.info('Test connection not yet implemented')}
                  onRemoveDatabase={() => selectedDatabase && setDeleteId(selectedDatabase.id)}
                />
              </TabsContent>
            </Tabs>
          </div>
        )}

        <AddDatabaseModal
          open={addDatabaseOpen}
          onOpenChange={setAddDatabaseOpen}
          onSuccess={() => router.reload()}
        />

        <CreateBackupModal
          open={createBackupOpen}
          onOpenChange={setCreateBackupOpen}
          databaseId={selectedDatabaseId}
          databaseLabel={selectedDatabase?.name || selectedDatabase?.databaseName || 'database'}
          destinations={destinations}
          predefinedSchedules={predefinedSchedules}
          onSuccess={() => router.reload()}
        />

        <RestoreDatabaseModal
          open={restoreOpen}
          onOpenChange={setRestoreOpen}
          databaseLabel={selectedDatabase?.name || selectedDatabase?.databaseName || 'database'}
          backupOptions={backupOptions}
        />

        <BaseModal
          open={!!deleteId}
          onOpenChange={(open) => !open && setDeleteId(null)}
          title='Remove database'
          description='This database connection will be removed. Backups that used this database will also be removed. This cannot be undone.'
          primaryText='Remove'
          secondaryText='Cancel'
          primaryVariant='destructive'
          isLoading={deleteMutation.isPending}
          onPrimaryAction={() => {
            if (deleteId) deleteMutation.mutate(deleteId)
          }}
          onSecondaryAction={() => setDeleteId(null)}
        />
      </>
    </DashboardPaneLayout>
  )
}
