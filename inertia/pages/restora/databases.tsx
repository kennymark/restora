import type { SharedProps } from '@adonisjs/inertia/types'
import { Head, router, usePage } from '@inertiajs/react'
import { ChevronDown, ChevronRight, Plus } from 'lucide-react'
import { useState } from 'react'
import type {
  RawBackup,
  RawDatabase,
  RawDestination,
  RawRestoreOperation,
} from '#types/model-types'
import { PageHeader } from '@/components/dashboard/page_header'
import { DashboardPaneLayout } from '@/components/dashboard/pane-layout'
import { DataTable } from '@/components/dashboard/data-table'
import { AddDatabaseModal } from '@/components/restora/add-database-modal'
import { CreateBackupModal } from '@/components/restora/create-backup-modal'
import { RestoreDatabaseModal } from '@/components/restora/restore-database-modal'
import { AppCard } from '@/components/ui/app-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'

type PredefinedSchedule = { label: string; cron: string; value: string }

const VALID_TABS = ['backups', 'restore'] as const
type TabValue = (typeof VALID_TABS)[number]

interface DatabasesProps extends SharedProps {
  databases: RawDatabase[]
  selectedDatabaseId: string | null
  tab: TabValue
  backups?: RawBackup[]
  destinations?: RawDestination[]
  predefinedSchedules?: PredefinedSchedule[]
  restores?: RawRestoreOperation[]
  lastBackups?: RawBackup[]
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

export default function RestoraDatabases({
  databases,
  selectedDatabaseId,
  tab,
  backups = [],
  destinations = [],
  predefinedSchedules = [],
  restores = [],
  lastBackups = [],
}: DatabasesProps) {
  const page = usePage()
  const qs = (page.props.qs as { tab?: string; databaseId?: string }) || {}
  const currentTab = (qs.tab && VALID_TABS.includes(qs.tab as TabValue) ? qs.tab : tab) as TabValue

  const [addDatabaseOpen, setAddDatabaseOpen] = useState(false)
  const [createBackupOpen, setCreateBackupOpen] = useState(false)
  const [restoreOpen, setRestoreOpen] = useState(false)

  const handleSelectDatabase = (id: string) => {
    router.get(
      '/databases',
      { databaseId: id, tab: currentTab },
      { preserveState: true, replace: true },
    )
  }

  const handleTabChange = (value: string) => {
    if (VALID_TABS.includes(value as TabValue) && selectedDatabaseId) {
      router.get(
        '/databases',
        { databaseId: selectedDatabaseId, tab: value },
        { preserveState: true, preserveScroll: true, replace: true },
      )
    }
  }

  const scheduleCronDisplay = (cron: string | null) => {
    if (!cron) return '—'
    const preset = predefinedSchedules.find((s) => s.value === cron)
    return preset ? preset.label : cron
  }

  const backupOptions = lastBackups.map((b) => ({
    value: b.id,
    label: `${b.database?.name || b.database?.databaseName} — ${b.executedAt ? new Date(b.executedAt).toLocaleString() : '—'}`,
  }))

  const selectedDatabase = databases.find((d) => d.id === selectedDatabaseId)

  const backupColumns = [
    {
      key: 'executionTime',
      header: 'Execution time',
      cell: (b: RawBackup) =>
        b.executedAt
          ? new Date(b.executedAt).toLocaleString()
          : b.status === 'pending'
            ? 'Scheduled'
            : '—',
    },
    {
      key: 'type',
      header: 'Type',
      cell: (b: RawBackup) => (b.type === 'scheduled' ? 'Scheduled' : 'One-time'),
    },
    {
      key: 'scheduleCron',
      header: 'Schedule',
      cell: (b: RawBackup) => scheduleCronDisplay(b.scheduleCron),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (b: RawBackup) => <Badge variant={statusVariant(b.status)}>{b.status}</Badge>,
    },
  ]

  const restoreColumns = [
    {
      key: 'destination',
      header: 'Destination',
      cell: (r: RawRestoreOperation) =>
        r.destinationDatabase?.name ||
        r.destinationDatabase?.databaseName ||
        '—',
    },
    {
      key: 'status',
      header: 'Status',
      cell: (r: RawRestoreOperation) => <Badge variant={statusVariant(r.status)}>{r.status}</Badge>,
    },
    {
      key: 'startedAt',
      header: 'Started',
      cell: (r: RawRestoreOperation) =>
        r.startedAt ? new Date(r.startedAt).toLocaleString() : '—',
    },
    {
      key: 'completedAt',
      header: 'Completed',
      cell: (r: RawRestoreOperation) =>
        r.completedAt ? new Date(r.completedAt).toLocaleString() : '—',
    },
  ]

  return (
    <DashboardPaneLayout
      header={
        <PageHeader
          title='Databases'
          description='Manage PostgreSQL connections. Select a database to view backups and restore.'
        />
      }
      pane={
        <>
          <div className='border-b border-border p-2'>
            <Button
              variant='ghost'
              size='sm'
              className='w-full justify-start gap-2 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground rounded-md px-2 py-1.5 text-[13px] font-normal'
              onClick={() => setAddDatabaseOpen(true)}>
              <Plus className='h-4 w-4 shrink-0' />
              Add Database
            </Button>
          </div>
          <nav className='flex-1 min-h-0 overflow-y-auto p-2 space-y-0.5'>
            {databases.length === 0 ? (
              <p className='px-2 py-6 text-center text-[13px] text-muted-foreground'>
                No databases yet
              </p>
            ) : (
              databases.map((d) => {
                const label = d.name || d.databaseName || `${d.host}/${d.databaseName}`
                const isSelected = selectedDatabaseId === d.id
                return (
                  <button
                    key={d.id}
                    type='button'
                    onClick={() => handleSelectDatabase(d.id)}
                    className={cn(
                      'w-full flex items-center gap-2 rounded-md px-2 py-1.5 text-[13px] font-normal text-left transition-colors',
                      'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                      isSelected && 'bg-primary/10 text-primary',
                    )}>
                    {isSelected ? (
                      <ChevronDown className='h-4 w-4 shrink-0' />
                    ) : (
                      <ChevronRight className='h-4 w-4 shrink-0' />
                    )}
                    <span className='truncate'>{label}</span>
                  </button>
                )
              })
            )}
          </nav>
        </>
      }>
      <>
        <Head title='Databases' />
        {!selectedDatabaseId ? (
          <AppCard>
            <div className='flex flex-col items-center justify-center py-12 text-center text-muted-foreground'>
              <p className='font-medium'>Select a database</p>
              <p className='mt-1 text-sm'>
                Choose a database from the list to view its backups and restore options.
              </p>
            </div>
          </AppCard>
        ) : (
          <div className='space-y-4'>
            <Tabs value={currentTab} onValueChange={handleTabChange} className='space-y-4'>
              <TabsList>
                <TabsTrigger value='backups'>Backups</TabsTrigger>
                <TabsTrigger value='restore'>Restore</TabsTrigger>
              </TabsList>

              <TabsContent value='backups' className='space-y-4 mt-0'>
                <AppCard
                  title={`Backups for ${selectedDatabase?.name || selectedDatabase?.databaseName || 'database'}`}
                  description='Execution time, type, schedule, and status.'
                  headerActions={
                    <Button onClick={() => setCreateBackupOpen(true)}>Create Backup</Button>
                  }>
                  <DataTable<RawBackup>
                    columns={backupColumns}
                    data={backups}
                    emptyMessage='No backups yet. Create one to get started.'
                  />
                </AppCard>
              </TabsContent>

              <TabsContent value='restore' className='space-y-4 mt-0'>
                <AppCard
                  title='Restore into this database'
                  description='Restore from a file or an existing backup.'
                  headerActions={
                    <Button onClick={() => setRestoreOpen(true)}>Restore Database</Button>
                  }>
                  <DataTable<RawRestoreOperation>
                    columns={restoreColumns}
                    data={restores}
                    emptyMessage='No restore operations yet.'
                  />
                </AppCard>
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
      </>
    </DashboardPaneLayout>
  )
}
