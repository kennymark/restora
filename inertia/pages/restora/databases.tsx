import type { SharedProps } from '@adonisjs/inertia/types'
import { Head, router, usePage } from '@inertiajs/react'
import { useMutation } from '@tanstack/react-query'
import { ChevronDown, ChevronRight, Plus } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { DashboardLayout } from '@/components/dashboard/layout'
import { PageHeader } from '@/components/dashboard/page_header'
import { AppCard } from '@/components/ui/app-card'
import { Badge } from '@/components/ui/badge'
import { BaseModal } from '@/components/ui/base-modal'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { ServerErrorResponse } from '@/lib/error'
import { serverErrorResponder } from '@/lib/error'
import api from '@/lib/http'
import { cn } from '@/lib/utils'

type DatabaseRow = {
  id: string
  name: string | null
  host: string
  port: number
  databaseName: string
  username: string
  createdAt: string
}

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

type RestoreRow = {
  id: string
  status: string
  startedAt: string | null
  completedAt: string | null
  createdAt: string
  destinationDatabase: { id: string; name: string | null; databaseName: string }
  backup: { id: string } | null
}

type DestinationOption = { id: string; name: string; provider: string }
type PredefinedSchedule = { label: string; cron: string; value: string }
type BackupOption = {
  id: string
  executedAt: string | null
  database: { name: string | null; databaseName: string }
}

const VALID_TABS = ['backups', 'restore'] as const
type TabValue = (typeof VALID_TABS)[number]

interface DatabasesProps extends SharedProps {
  databases: DatabaseRow[]
  selectedDatabaseId: string | null
  tab: TabValue
  backups?: BackupRow[]
  destinations?: DestinationOption[]
  predefinedSchedules?: PredefinedSchedule[]
  restores?: RestoreRow[]
  lastBackups?: BackupOption[]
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

  const [addOpen, setAddOpen] = useState(false)
  const [connectionUrl, setConnectionUrl] = useState('')
  const [showManualFields, setShowManualFields] = useState(false)
  const [host, setHost] = useState('')
  const [port, setPort] = useState('5432')
  const [databaseName, setDatabaseName] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')

  const addDatabaseMutation = useMutation({
    mutationFn: (payload: {
      name?: string
      connectionUrl?: string
      host?: string
      port?: number
      databaseName?: string
      username?: string
      password?: string
    }) => api.post<{ data: { database: DatabaseRow } }>('/databases', payload),
    onSuccess: () => {
      toast.success('Database added')
      setAddOpen(false)
      setConnectionUrl('')
      setShowManualFields(false)
      setHost('')
      setPort('5432')
      setDatabaseName('')
      setUsername('')
      setPassword('')
      setName('')
      router.reload()
    },
    onError: (err: ServerErrorResponse) => {
      toast.error(serverErrorResponder(err) ?? 'Failed to add database')
    },
  })

  const [createBackupOpen, setCreateBackupOpen] = useState(false)
  const [backupType, setBackupType] = useState<'one_time' | 'scheduled'>('one_time')
  const [schedulePreset, setSchedulePreset] = useState<string>('')
  const [customCron, setCustomCron] = useState('')
  const [selectedDestinationId, setSelectedDestinationId] = useState<string>('')
  const [webhookEnabled, setWebhookEnabled] = useState(true)

  const createBackupMutation = useMutation({
    mutationFn: (payload: {
      databaseId: string
      destinationId: string
      type: 'one_time' | 'scheduled'
      scheduleCron?: string
      webhookEnabled: boolean
    }) => api.post<{ data: { backup: BackupRow } }>('/backups', payload),
    onSuccess: () => {
      toast.success('Backup created')
      setCreateBackupOpen(false)
      router.reload()
    },
    onError: (err: ServerErrorResponse) => {
      toast.error(serverErrorResponder(err) ?? 'Failed to create backup')
    },
  })

  const [restoreOpen, setRestoreOpen] = useState(false)
  const [sourceType, setSourceType] = useState<'file' | 'backup'>('backup')
  const [selectedBackupId, setSelectedBackupId] = useState<string | undefined>()
  const [dragOver, setDragOver] = useState(false)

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

  return (
    <DashboardLayout>
      <Head title='Databases' />
      <div className='flex flex-col min-h-[calc(100vh-5rem)]'>
        <div className='shrink-0 px-4 sm:px-6 pb-4'>
          <PageHeader
            title='Databases'
            description='Manage PostgreSQL connections. Select a database to view backups and restore.'
          />
        </div>

        <div className='flex flex-1 min-h-0 lg:-ml-4 sm:lg:-ml-6'>
          <aside
            className={cn(
              'flex flex-col w-full border-b border-border bg-sidebar shrink-0',
              'lg:fixed lg:top-16 lg:bottom-0 lg:left-64 lg:w-64 lg:border-b-0 lg:border-r lg:z-10',
              'group-data-[sidebar-collapsed]:lg:!left-16',
            )}
            style={{
              backgroundColor: 'var(--sidebar-background)',
              color: 'var(--sidebar-foreground)',
            }}>
            <div className='border-b border-border p-2'>
              <Button
                variant='ghost'
                size='sm'
                className='w-full justify-start gap-2 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground rounded-md px-2 py-1.5 text-[13px] font-normal'
                onClick={() => setAddOpen(true)}>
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
          </aside>

          <div
            className={cn(
              'flex-1 min-w-0 pl-4 sm:pl-6 pr-4 sm:pr-6 pb-4 sm:pb-6',
              'lg:ml-64 group-data-[sidebar-collapsed]:lg:ml-16',
            )}>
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
                                <TableCell>
                                  {b.type === 'scheduled' ? 'Scheduled' : 'One-time'}
                                </TableCell>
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
                  </TabsContent>

                  <TabsContent value='restore' className='space-y-4 mt-0'>
                    <AppCard
                      title='Restore into this database'
                      description='Restore from a file or an existing backup.'
                      headerActions={
                        <Button onClick={() => setRestoreOpen(true)}>Restore Database</Button>
                      }>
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
                                  {r.destinationDatabase?.name ||
                                    r.destinationDatabase?.databaseName}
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
                  </TabsContent>
                </Tabs>
              </div>
            )}
          </div>
        </div>
      </div>

      <BaseModal
        open={addOpen}
        onOpenChange={setAddOpen}
        title='Add Database'
        description='Paste your PostgreSQL connection URL or enter details manually. Credentials are stored securely.'
        primaryText='Add'
        secondaryText='Cancel'
        isLoading={addDatabaseMutation.isPending}
        onPrimaryAction={() => {
          const urlTrimmed = connectionUrl.trim()
          if (urlTrimmed) {
            addDatabaseMutation.mutate({ name: name || undefined, connectionUrl: urlTrimmed })
          } else if (showManualFields && host && databaseName && username) {
            addDatabaseMutation.mutate({
              name: name || undefined,
              host,
              port: parseInt(port, 10) || 5432,
              databaseName,
              username,
              password: password || undefined,
            })
          } else {
            toast.error('Enter a connection URL or fill in the manual fields')
          }
        }}
        className='sm:max-w-xl'
      >
        <div className='grid gap-4'>
          <div className='grid gap-2'>
            <Label htmlFor='connectionUrl'>Database connection URL</Label>
            <Input
              id='connectionUrl'
              placeholder='postgresql://username:password@host:5432/database'
              value={connectionUrl}
              onChange={(e) => setConnectionUrl(e.target.value)}
              className='font-mono text-sm'
            />
            <p className='text-xs text-muted-foreground'>
              Example: postgresql://user:password@localhost:5432/mydb
            </p>
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='name'>Name (optional)</Label>
            <Input
              id='name'
              placeholder='My production DB'
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className='border-t pt-4'>
            <Button
              type='button'
              variant='ghost'
              size='sm'
              className='mb-2 -ml-2'
              onClick={() => setShowManualFields((v) => !v)}>
              {showManualFields ? (
                <ChevronDown className='mr-2 h-4 w-4' />
              ) : (
                <ChevronRight className='mr-2 h-4 w-4' />
              )}
              Or enter connection details manually
            </Button>
            {showManualFields && (
              <div className='grid gap-4'>
                <div className='grid gap-2'>
                  <Label htmlFor='host'>Host</Label>
                  <Input
                    id='host'
                    placeholder='localhost'
                    value={host}
                    onChange={(e) => setHost(e.target.value)}
                  />
                </div>
                <div className='grid gap-2'>
                  <Label htmlFor='port'>Port</Label>
                  <Input
                    id='port'
                    type='number'
                    placeholder='5432'
                    value={port}
                    onChange={(e) => setPort(e.target.value)}
                  />
                </div>
                <div className='grid gap-2'>
                  <Label htmlFor='databaseName'>Database name</Label>
                  <Input
                    id='databaseName'
                    placeholder='mydb'
                    value={databaseName}
                    onChange={(e) => setDatabaseName(e.target.value)}
                  />
                </div>
                <div className='grid gap-2'>
                  <Label htmlFor='username'>Username</Label>
                  <Input
                    id='username'
                    placeholder='postgres'
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
                <div className='grid gap-2'>
                  <Label htmlFor='password'>Password</Label>
                  <Input
                    id='password'
                    type='password'
                    placeholder='••••••••'
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </BaseModal>

      <BaseModal
        open={createBackupOpen}
        onOpenChange={setCreateBackupOpen}
        title='Create Backup'
        description={`Backup for ${selectedDatabase?.name || selectedDatabase?.databaseName}. Select destination. Webhook notifications can be toggled.`}
        primaryText='Create'
        secondaryText='Cancel'
        isLoading={createBackupMutation.isPending}
        onPrimaryAction={() => {
          if (!selectedDatabaseId) {
            toast.error('Select a database first')
            return
          }
          if (!selectedDestinationId) {
            toast.error('Select a destination')
            return
          }
          const scheduleCron =
            backupType === 'scheduled' ? (schedulePreset || customCron || undefined) : undefined
          if (backupType === 'scheduled' && !scheduleCron) {
            toast.error('Select a schedule or enter a custom cron')
            return
          }
          createBackupMutation.mutate({
            databaseId: selectedDatabaseId,
            destinationId: selectedDestinationId,
            type: backupType,
            scheduleCron,
            webhookEnabled,
          })
        }}
        className='sm:max-w-md'
      >
        <div className='grid gap-4'>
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
                <Select value={schedulePreset} onValueChange={(v) => setSchedulePreset(v ?? '')}>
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
            <Label>Destination</Label>
            <Select value={selectedDestinationId} onValueChange={(v) => setSelectedDestinationId(v ?? '')}>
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
      </BaseModal>

      <BaseModal
        open={restoreOpen}
        onOpenChange={setRestoreOpen}
        title='Restore Database'
        description={`Restore into ${selectedDatabase?.name || selectedDatabase?.databaseName}. Choose source (file or existing backup).`}
        primaryText='Restore'
        secondaryText='Cancel'
        onPrimaryAction={() => setRestoreOpen(false)}
        className='sm:max-w-md'
      >
        <div className='grid gap-4'>
          <div className='grid gap-2'>
            <Label>Restore source</Label>
            <Select
              value={sourceType}
              onValueChange={(v) => setSourceType(v as 'file' | 'backup')}>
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
    </DashboardLayout>
  )
}
