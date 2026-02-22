import type { SharedProps } from '@adonisjs/inertia/types'
import { Head, router, usePage } from '@inertiajs/react'
import { Database, Play, Plus } from 'lucide-react'
import { useState } from 'react'
import type {
  RawBackup,
  RawDatabase,
  RawDestination,
  RawRestoreOperation,
} from '#types/model-types'
import { DashboardPaneLayout } from '@/components/dashboard/pane-layout'
import { DataTable } from '@/components/dashboard/data-table'
import { AddDatabaseModal } from '@/components/restora/add-database-modal'
import { CreateBackupModal } from '@/components/restora/create-backup-modal'
import { RestoreDatabaseModal } from '@/components/restora/restore-database-modal'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'

type PredefinedSchedule = { label: string; cron: string; value: string }

const VALID_TABS = ['backups', 'restores', 'settings'] as const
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
  stats?: {
    totalBackups: number
    successfulBackups: number
    latestBackupSize: number | null
    avgDuration: number | null
  }
}

const formatBytes = (bytes: number | null, decimals = 2) => {
  if (bytes === null || bytes === 0) return '0 Bytes'
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i]
}

const formatDuration = (seconds: number | null) => {
  if (seconds === null) return '—'
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}m ${remainingSeconds}s`
}

const getDatabaseTypeInfo = (type: string) => {
  switch (type?.toLowerCase()) {
    case 'postgres':
    case 'postgresql':
      return { label: 'PostgreSQL', initials: 'PO', color: 'bg-quick-action-indigo-bg text-quick-action-indigo' }
    case 'mysql':
      return { label: 'MySQL', initials: 'MY', color: 'bg-quick-action-orange-bg text-quick-action-orange' }
    case 'mongodb':
      return { label: 'MongoDB', initials: 'MO', color: 'bg-quick-action-green-bg text-quick-action-green' }
    case 'redis':
      return { label: 'Redis', initials: 'RE', color: 'bg-quick-action-red-bg text-quick-action-red' }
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
  restores: _restores = [],
  lastBackups = [],
  stats,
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

  const selectedDatabase = databases.find((d) => d.id === selectedDatabaseId)
  const typeInfo = selectedDatabase ? getDatabaseTypeInfo(selectedDatabase.type || 'postgres') : null

  const backupOptions = lastBackups.map((b) => ({
    value: b.id,
    label: `${b.database?.name || b.database?.databaseName} — ${b.executedAt ? new Date(b.executedAt).toLocaleString() : '—'}`,
  }))

  const backupColumns = [
    {
      key: 'name',
      header: 'NAME',
      cell: (b: RawBackup) => (
        <span className='font-medium font-mono text-xs'>
          {b.database?.name || b.database?.databaseName}_{b.executedAt ? new Date(b.executedAt).toISOString().split('T')[0] : 'scheduled'}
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
        const variant = b.status === 'completed' ? 'success' : b.status === 'failed' ? 'error' : 'secondary'
        const label = b.status === 'completed' ? 'Success' : b.status.charAt(0).toUpperCase() + b.status.slice(1)
        return (
          <Badge variant={variant} className="gap-1.5 font-normal px-2.5 py-1">
             <div className={cn("h-1.5 w-1.5 rounded-full", variant === 'success' ? 'bg-quick-action-green' : variant === 'error' ? 'bg-quick-action-red' : 'bg-slate-400')} />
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
            <div className="flex items-center gap-2 justify-end">
                <Button variant="outline" size="sm" className="h-7 text-xs">Download</Button>
                <Button variant="secondary" size="sm" className="h-7 text-xs" onClick={() => setRestoreOpen(true)}>Restore</Button>
            </div>
        )
    }
  ]

  return (
    <DashboardPaneLayout
      pane={
        <>
          <div className='flex items-center justify-between p-4 border-b border-border/40'>
            <span className='text-xs font-semibold text-muted-foreground tracking-wider'>DATABASES</span>
            <Button
              variant='ghost'
              size='icon'
              className='h-6 w-6'
              onClick={() => setAddDatabaseOpen(true)}>
              <Plus className='h-4 w-4' />
            </Button>
          </div>
          <div className='p-2 space-y-1'>
            <div className="px-2 py-1.5 mb-2">
                 <div className="relative">
                    <input 
                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                        placeholder="Filter..." 
                    />
                 </div>
            </div>
            {databases.map((d) => {
              const info = getDatabaseTypeInfo(d.type || 'postgres')
              const isSelected = selectedDatabaseId === d.id
              return (
                <button
                  type='button'
                  key={d.id}
                  onClick={() => handleSelectDatabase(d.id)}
                  className={cn(
                    'w-full flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors text-left',
                    isSelected ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground',
                  )}>
                  <div className={cn("flex h-8 w-8 items-center justify-center rounded text-[10px] font-bold", info.color)}>
                    {info.initials}
                  </div>
                  <div className="flex flex-col gap-0.5 overflow-hidden">
                    <span className='truncate leading-none'>{d.name || d.databaseName}</span>
                    <span className="text-[10px] text-muted-foreground truncate leading-none">{info.label}</span>
                  </div>
                  <div className={cn("ml-auto h-1.5 w-1.5 rounded-full", "bg-quick-action-green")} />
                </button>
              )
            })}
          </div>
        </>
      }>
      <>
        <Head title='Databases' />
        {!selectedDatabaseId ? (
          <div className="flex h-full flex-col items-center justify-center space-y-4">
             <div className="rounded-full bg-muted p-4">
                <Database className="h-8 w-8 text-muted-foreground" />
             </div>
             <div className="text-center">
                 <h3 className="font-semibold text-lg">Select a database</h3>
                 <p className="text-muted-foreground text-sm max-w-sm mt-1">Select a database from the sidebar to view its details, backups, and restore history.</p>
             </div>
          </div>
        ) : (
          <div className='space-y-6 h-full flex flex-col'>
            {/* Header Section */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className={cn("flex h-12 w-12 items-center justify-center rounded-lg text-sm font-bold", typeInfo?.color)}>
                        {typeInfo?.initials}
                    </div>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">{selectedDatabase?.name || selectedDatabase?.databaseName}</h1>
                        <p className="text-sm text-muted-foreground">{typeInfo?.label} · {selectedDatabase?.host}:{selectedDatabase?.port}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => setCreateBackupOpen(true)}>
                        <Play className="mr-2 h-4 w-4" />
                        Run backup
                    </Button>
                    <Button onClick={() => setRestoreOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" />
                        New restore
                    </Button>
                </div>
            </div>

            <Tabs value={currentTab} onValueChange={handleTabChange} className='flex-1 flex flex-col space-y-6'>
              <div className="border-b border-border/40">
                  <TabsList className="h-9 w-auto bg-transparent p-0">
                    <TabsTrigger 
                        value='backups' 
                        className="relative h-9 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-2 font-medium text-muted-foreground shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
                    >
                        Backups
                    </TabsTrigger>
                    <TabsTrigger 
                        value='restores'
                        className="relative h-9 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-2 font-medium text-muted-foreground shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
                    >
                        Restores
                    </TabsTrigger>
                    <TabsTrigger 
                        value='settings'
                        className="relative h-9 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-2 font-medium text-muted-foreground shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
                    >
                        Settings
                    </TabsTrigger>
                  </TabsList>
              </div>

              <TabsContent value='backups' className='space-y-6 mt-0 flex-1 flex flex-col min-h-0'>
                {/* Metrics Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Backups</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats?.totalBackups ?? 0}</div>
                            <p className="text-xs text-muted-foreground">all time</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Successful</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats?.successfulBackups ?? 0}</div>
                            <p className="text-xs text-muted-foreground">completed</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Latest Size</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatBytes(stats?.latestBackupSize || 0)}</div>
                            <p className="text-xs text-muted-foreground">Today, 03:00 AM</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Avg Duration</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatDuration(stats?.avgDuration || 0)}</div>
                            <p className="text-xs text-muted-foreground">last 7 days</p>
                        </CardContent>
                    </Card>
                </div>

                <div className="flex-1 rounded-md border border-border bg-card">
                    <div className="p-4 border-b border-border/40 flex items-center justify-between">
                        <h3 className="font-semibold text-sm">Backup history</h3>
                        <Badge variant="secondary">{backups.length} backups</Badge>
                    </div>
                    <DataTable<RawBackup>
                        columns={backupColumns}
                        data={backups}
                        emptyMessage='No backups yet.'
                    />
                </div>
              </TabsContent>
              
              <TabsContent value='restores'>
                 <div className="flex-1 rounded-md border border-border bg-card p-8 text-center text-muted-foreground">
                    Restores content here...
                 </div>
              </TabsContent>

               <TabsContent value='settings'>
                 <div className="flex-1 rounded-md border border-border bg-card p-8 text-center text-muted-foreground">
                    Settings content here...
                 </div>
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
