import type { SharedProps } from '@adonisjs/inertia/types'
import { Head, router } from '@inertiajs/react'
import { useMutation } from '@tanstack/react-query'
import { FolderOutput, HardDrive, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { DashboardPaneLayout } from '@/components/dashboard/pane-layout'
import { BaseModal } from '@/components/ui/base-modal'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { type ServerErrorResponse, serverErrorResponder } from '@/lib/error'
import api from '@/lib/http'
import { cn } from '@/lib/utils'

type DestinationRow = {
  id: string
  name: string
  provider: string
  createdAt: string
}

interface DestinationsProps extends SharedProps {
  destinations: DestinationRow[]
  selectedDestinationId: string | null
  configDisplay: Record<string, string> | null
}

type CreateDestinationPayload = {
  name: string
  provider: 'local' | 's3'
  localPath?: string
  s3Bucket?: string
  s3Region?: string
  s3AccessKey?: string
  s3SecretKey?: string
}

function getProviderInfo(provider: string) {
  switch (provider) {
    case 's3':
      return {
        label: 'S3 Storage',
        initials: 'S3',
        color: 'bg-quick-action-orange-bg text-quick-action-orange',
        icon: FolderOutput,
      }
    case 'local':
    default:
      return {
        label: 'Local',
        initials: 'L',
        color: 'bg-muted text-muted-foreground',
        icon: HardDrive,
      }
  }
}

export default function RestoraDestinations({
  destinations,
  selectedDestinationId,
  configDisplay = null,
}: DestinationsProps) {
  const [addOpen, setAddOpen] = useState(false)
  const [provider, setProvider] = useState<'local' | 's3'>('local')
  const [name, setName] = useState('')
  const [localPath, setLocalPath] = useState('')
  const [s3Bucket, setS3Bucket] = useState('')
  const [s3Region, setS3Region] = useState('')
  const [s3AccessKey, setS3AccessKey] = useState('')
  const [s3SecretKey, setS3SecretKey] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const createMutation = useMutation({
    mutationFn: (payload: CreateDestinationPayload) =>
      api.post<{ data: { destination: DestinationRow } }>('/destinations', payload),
    onSuccess: () => {
      toast.success('Storage added')
      setAddOpen(false)
      resetForm()
      router.reload()
    },
    onError: (err: ServerErrorResponse) => {
      toast.error(serverErrorResponder(err) || 'Failed to add storage')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/destinations/${id}`),
    onSuccess: () => {
      toast.success('Storage removed')
      setDeleteId(null)
      router.reload()
    },
    onError: (err: ServerErrorResponse) => {
      toast.error(serverErrorResponder(err) || 'Failed to remove storage')
    },
  })

  function resetForm() {
    setName('')
    setLocalPath('')
    setS3Bucket('')
    setS3Region('')
    setS3AccessKey('')
    setS3SecretKey('')
  }

  function handleAdd() {
    const payload: CreateDestinationPayload = {
      name: name.trim(),
      provider,
    }
    if (provider === 'local') {
      payload.localPath = localPath.trim() || undefined
    } else {
      payload.s3Bucket = s3Bucket.trim()
      payload.s3Region = s3Region.trim()
      payload.s3AccessKey = s3AccessKey.trim() || undefined
      payload.s3SecretKey = s3SecretKey || undefined
    }
    if (!payload.name) {
      toast.error('Name is required')
      return
    }
    if (provider === 's3' && !payload.s3Bucket) {
      toast.error('Bucket is required for S3')
      return
    }
    createMutation.mutate(payload)
  }

  const handleSelectDestination = (id: string) => {
    router.get('/destinations', { destinationId: id }, { preserveState: true, replace: true })
  }

  const selectedDestination = destinations.find((d) => d.id === selectedDestinationId)
  const providerInfo = selectedDestination ? getProviderInfo(selectedDestination.provider) : null

  const configEntries: [string, string][] = (() => {
    if (!configDisplay) return []
    if (selectedDestination?.provider === 'local') {
      return [
        ['Provider', 'Local'],
        ['Path', configDisplay.path ?? '—'],
      ]
    }
    const ordered = ['provider', 'bucket', 'region', 'endpoint', 'path'] as const
    return ordered
      .filter((key) => configDisplay[key] !== undefined)
      .map((key) => [key.charAt(0).toUpperCase() + key.slice(1), configDisplay[key]])
  })()

  return (
    <DashboardPaneLayout
      pane={
        <>

          <div className='p-2 space-y-1'>
            <div className='px-2 py-1.5 mb-2'>
              <input
                className='flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring'
                placeholder='Filter...'
              />
            </div>
            {destinations.map((d) => {
              const info = getProviderInfo(d.provider)
              const Icon = info.icon
              const isSelected = selectedDestinationId === d.id
              return (
                <button
                  type='button'
                  key={d.id}
                  onClick={() => handleSelectDestination(d.id)}
                  className={cn(
                    'w-full flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors text-left',
                    isSelected
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground',
                  )}>
                  <div
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded shrink-0',
                      info.color,
                    )}>
                    <Icon className='h-4 w-4' />
                  </div>
                  <div className='flex flex-col gap-0.5 overflow-hidden min-w-0'>
                    <span className='truncate leading-none'>{d.name}</span>
                    <span className='text-[10px] text-muted-foreground truncate leading-none'>
                      {info.label} · — GB
                    </span>
                  </div>
                  <div className='ml-auto h-1.5 w-1.5 rounded-full bg-quick-action-green shrink-0' />
                </button>
              )
            })}
          </div>
        </>
      }>
      <>
        <Head title='Destinations' />
        <div className='flex flex-col gap-4'>
          <div className='flex items-center justify-between'>
            <div>
              <h1 className='text-xl font-bold tracking-tight'>Destinations</h1>
              <p className='text-sm text-muted-foreground'>Manage backup storage locations.</p>
            </div>
            <Button onClick={() => setAddOpen(true)}>
              <Plus className='mr-2 h-4 w-4' />
              Add storage
            </Button>
          </div>

          <Tabs defaultValue='storage' className='w-full'>
            <div className='border-b border-border/40'>
              <TabsList className='h-9 w-auto bg-transparent p-0'>
                <TabsTrigger
                  value='storage'
                  className='relative h-9 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-2 font-medium text-muted-foreground shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none'>
                  Storage
                </TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value='storage' className='mt-4 flex-1 min-h-0'>
              {!selectedDestinationId ? (
                <div className='flex h-full flex-col items-center justify-center space-y-4'>
                  <div className='rounded-full bg-muted p-4'>
                    <FolderOutput className='h-8 w-8 text-muted-foreground' />
                  </div>
                  <div className='text-center'>
                    <h3 className='font-semibold text-lg'>Select a destination</h3>
                    <p className='text-muted-foreground text-sm max-w-sm mt-1'>
                      Select a storage destination from the sidebar to view its details and
                      configuration.
                    </p>
                  </div>
                </div>
              ) : (
                <div className='space-y-6 h-full flex flex-col'>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-4'>
                      {providerInfo && (
                        <div
                          className={cn(
                            'flex h-12 w-12 items-center justify-center rounded-lg shrink-0',
                            providerInfo.color,
                          )}>
                          <providerInfo.icon className='h-6 w-6' />
                        </div>
                      )}
                      <div>
                        <div className='flex items-center gap-2'>
                          <h1 className='text-xl font-bold tracking-tight'>
                            {selectedDestination?.name}
                          </h1>
                          <span className='inline-flex items-center gap-1.5 rounded-full border border-transparent bg-quick-action-green-bg px-2.5 py-1 text-xs font-normal text-quick-action-green'>
                            <span className='h-1.5 w-1.5 rounded-full bg-quick-action-green' />
                            Active
                          </span>
                        </div>
                        <p className='text-sm text-muted-foreground'>{providerInfo?.label}</p>
                      </div>
                    </div>
                  </div>

                  <Tabs defaultValue='overview' className='flex-1 flex flex-col space-y-6'>
                    <div className='border-b border-border/40'>
                      <TabsList className='h-9 w-auto bg-transparent p-0'>
                        <TabsTrigger
                          value='overview'
                          className='relative h-9 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-2 font-medium text-muted-foreground shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none'>
                          Overview
                        </TabsTrigger>
                        <TabsTrigger
                          value='files'
                          className='relative h-9 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-2 font-medium text-muted-foreground shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none'>
                          Files
                        </TabsTrigger>
                        <TabsTrigger
                          value='settings'
                          className='relative h-9 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-2 font-medium text-muted-foreground shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none'>
                          Settings
                        </TabsTrigger>
                      </TabsList>
                    </div>

                    <TabsContent value='overview' className='space-y-6 mt-0'>
                      <div className='grid gap-4 md:grid-cols-3'>
                        <Card>
                          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                            <CardTitle className='font-mono text-xs font-medium text-muted-foreground uppercase tracking-wider'>
                              Total stored
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className='text-2xl font-bold'>—</div>
                            <p className='text-xs text-muted-foreground'>capacity</p>
                          </CardContent>
                        </Card>
                        <Card>
                          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                            <CardTitle className='font-mono text-xs font-medium text-muted-foreground uppercase tracking-wider'>
                              Files
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className='text-2xl font-bold'>—</div>
                            <p className='text-xs text-muted-foreground'>backups</p>
                          </CardContent>
                        </Card>
                        <Card>
                          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                            <CardTitle className='font-mono text-xs font-medium text-muted-foreground uppercase tracking-wider'>
                              Last used
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className='text-2xl font-bold'>—</div>
                            <p className='text-xs text-muted-foreground'>recent</p>
                          </CardContent>
                        </Card>
                      </div>

                      <div className='rounded-md border border-border bg-card'>
                        <div className='p-4 border-b border-border/40'>
                          <h3 className='font-mono text-xs font-semibold text-muted-foreground uppercase tracking-wider'>
                            Configuration
                          </h3>
                        </div>
                        <Table>
                          <TableBody>
                            {configEntries.length === 0 ? (
                              <TableRow>
                                <TableCell
                                  colSpan={2}
                                  className='text-center text-muted-foreground py-8'>
                                  No configuration to display.
                                </TableCell>
                              </TableRow>
                            ) : (
                              configEntries.map(([label, value]) => (
                                <TableRow key={label}>
                                  <TableCell className='font-mono text-xs text-muted-foreground w-40 py-3 align-top'>
                                    {label}
                                  </TableCell>
                                  <TableCell className='font-mono text-sm py-3'>{value}</TableCell>
                                </TableRow>
                              ))
                            )}
                          </TableBody>
                        </Table>
                      </div>

                      <div className='flex items-center gap-2'>
                        <Button
                          variant='outline'
                          onClick={() => toast.info('Edit not yet implemented')}>
                          <Pencil className='mr-2 h-4 w-4' />
                          Edit
                        </Button>
                        <Button
                          variant='outline'
                          className='text-destructive hover:text-destructive hover:bg-destructive/10'
                          onClick={() =>
                            selectedDestination && setDeleteId(selectedDestination.id)
                          }>
                          <Trash2 className='mr-2 h-4 w-4' />
                          Remove
                        </Button>
                      </div>
                    </TabsContent>

                    <TabsContent value='files' className='mt-0'>
                      <div className='rounded-md border border-border bg-card p-8 text-center text-muted-foreground'>
                        Files and backups in this destination will appear here.
                      </div>
                    </TabsContent>

                    <TabsContent value='settings' className='mt-0'>
                      <div className='rounded-md border border-border bg-card p-8 text-center text-muted-foreground'>
                        Destination settings.
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        <BaseModal
          open={addOpen}
          onOpenChange={setAddOpen}
          title='Add storage'
          description='Configure where backups are stored. Local or S3-compatible storage.'
          primaryText='Add'
          secondaryText='Cancel'
          isLoading={createMutation.isPending}
          onPrimaryAction={handleAdd}
          className='sm:max-w-md'>
          <div className='grid gap-4'>
            <div className='grid gap-2'>
              <Label>Provider</Label>
              <Select value={provider} onValueChange={(v) => setProvider(v as 'local' | 's3')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='local'>Local storage</SelectItem>
                  <SelectItem value='s3'>S3-compatible storage</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='dest-name'>Name</Label>
              <Input
                id='dest-name'
                placeholder='My backup storage'
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            {provider === 'local' && (
              <div className='grid gap-2'>
                <Label htmlFor='local-path'>Path</Label>
                <Input
                  id='local-path'
                  placeholder='/var/backups/restora'
                  value={localPath}
                  onChange={(e) => setLocalPath(e.target.value)}
                />
              </div>
            )}
            {provider === 's3' && (
              <>
                <div className='grid gap-2'>
                  <Label htmlFor='s3-bucket'>Bucket</Label>
                  <Input
                    id='s3-bucket'
                    placeholder='my-bucket'
                    value={s3Bucket}
                    onChange={(e) => setS3Bucket(e.target.value)}
                  />
                </div>
                <div className='grid gap-2'>
                  <Label htmlFor='s3-region'>Region</Label>
                  <Input
                    id='s3-region'
                    placeholder='us-east-1'
                    value={s3Region}
                    onChange={(e) => setS3Region(e.target.value)}
                  />
                </div>
                <div className='grid gap-2'>
                  <Label htmlFor='s3-access'>Access Key ID</Label>
                  <Input
                    id='s3-access'
                    placeholder='Access key'
                    value={s3AccessKey}
                    onChange={(e) => setS3AccessKey(e.target.value)}
                  />
                </div>
                <div className='grid gap-2'>
                  <Label htmlFor='s3-secret'>Secret Access Key</Label>
                  <Input
                    id='s3-secret'
                    type='password'
                    placeholder='Secret key'
                    value={s3SecretKey}
                    onChange={(e) => setS3SecretKey(e.target.value)}
                  />
                </div>
              </>
            )}
          </div>
        </BaseModal>

        <BaseModal
          open={!!deleteId}
          onOpenChange={(open) => !open && setDeleteId(null)}
          title='Remove destination'
          description='This storage destination will be removed. Backups stored here will not be deleted from disk. This cannot be undone.'
          primaryText='Remove'
          secondaryText='Cancel'
          primaryVariant='destructive'
          isLoading={deleteMutation.isPending}
          onPrimaryAction={() => { if (deleteId) deleteMutation.mutate(deleteId) }}
          onSecondaryAction={() => { setDeleteId(null) }}
        />
      </>
    </DashboardPaneLayout>
  )
}
