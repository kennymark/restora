import type { SharedProps } from '@adonisjs/inertia/types'
import { Head, router } from '@inertiajs/react'
import { useMutation } from '@tanstack/react-query'
import { Edit, FolderOutput, HardDrive, Plus, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { EntityPane } from '@/components/dashboard/entity-pane'
import { PaneEmptyState } from '@/components/dashboard/pane-empty-state'
import { DashboardPaneLayout } from '@/components/dashboard/pane-layout'
import { PaneListItem } from '@/components/dashboard/pane-list-item'
import { PaneTabsBar } from '@/components/dashboard/pane-tabs-bar'
import { BaseModal } from '@/components/ui/base-modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SimpleSelect } from '@/components/ui/simple-select'
import { StatCard } from '@/components/ui/stat-card'
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table'
import { TableContainer } from '@/components/ui/table-container'
import { Tabs, TabsContent } from '@/components/ui/tabs'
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

type UpdateDestinationPayload = {
  name: string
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

  const [editOpen, setEditOpen] = useState(false)
  const [editProvider, setEditProvider] = useState<'local' | 's3'>('local')
  const [editName, setEditName] = useState('')
  const [editLocalPath, setEditLocalPath] = useState('')
  const [editS3Bucket, setEditS3Bucket] = useState('')
  const [editS3Region, setEditS3Region] = useState('')
  const [editS3AccessKey, setEditS3AccessKey] = useState('')
  const [editS3SecretKey, setEditS3SecretKey] = useState('')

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

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateDestinationPayload }) =>
      api.put<{ data: { destination: DestinationRow } }>(`/destinations/${id}`, payload),
    onSuccess: () => {
      toast.success('Destination updated')
      setEditOpen(false)
      router.reload()
    },
    onError: (err: ServerErrorResponse) => {
      toast.error(serverErrorResponder(err) || 'Failed to update destination')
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

  function openEdit() {
    if (!selectedDestination) return
    const p = selectedDestination.provider === 's3' ? 's3' : 'local'
    setEditProvider(p)
    setEditName(selectedDestination.name)
    if (p === 'local') {
      setEditLocalPath(configDisplay?.path ?? '')
      setEditS3Bucket('')
      setEditS3Region('')
      setEditS3AccessKey('')
      setEditS3SecretKey('')
    } else {
      setEditLocalPath('')
      setEditS3Bucket(configDisplay?.bucket ?? '')
      setEditS3Region(configDisplay?.region ?? '')
      setEditS3AccessKey('')
      setEditS3SecretKey('')
    }
    setEditOpen(true)
  }

  function handleEditSave() {
    if (!selectedDestination) return
    if (!editName.trim()) {
      toast.error('Name is required')
      return
    }
    const payload: UpdateDestinationPayload = { name: editName.trim() }
    if (editProvider === 'local') {
      payload.localPath = editLocalPath.trim() || undefined
    } else {
      if (!editS3Bucket.trim()) {
        toast.error('Bucket is required for S3')
        return
      }
      payload.s3Bucket = editS3Bucket.trim()
      payload.s3Region = editS3Region.trim()
      if (editS3AccessKey.trim()) {
        payload.s3AccessKey = editS3AccessKey.trim()
      }
      if (editS3SecretKey.length > 0) {
        payload.s3SecretKey = editS3SecretKey
      }
    }
    updateMutation.mutate({ id: selectedDestination.id, payload })
  }

  const handleSelectDestination = (id: string) => {
    router.get('/destinations', { destinationId: id }, { preserveState: true, replace: true })
  }

  const selectedDestination = destinations.find((d) => d.id === selectedDestinationId)
  const providerInfo = selectedDestination ? getProviderInfo(selectedDestination.provider) : null

  useEffect(() => {
    if (!selectedDestination) return
    const p = selectedDestination.provider === 's3' ? 's3' : 'local'
    setEditProvider(p)
    setEditName(selectedDestination.name)
    if (p === 'local') {
      setEditLocalPath(configDisplay?.path ?? '')
      setEditS3Bucket('')
      setEditS3Region('')
      setEditS3AccessKey('')
      setEditS3SecretKey('')
    } else {
      setEditLocalPath('')
      setEditS3Bucket(configDisplay?.bucket ?? '')
      setEditS3Region(configDisplay?.region ?? '')
      setEditS3AccessKey('')
      setEditS3SecretKey('')
    }
  }, [selectedDestination, configDisplay])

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
        <EntityPane>
          {destinations.map((d) => {
            const info = getProviderInfo(d.provider)
            const Icon = info.icon
            return (
              <PaneListItem
                key={d.id}
                isSelected={selectedDestinationId === d.id}
                onClick={() => handleSelectDestination(d.id)}
                icon={<Icon className='h-4 w-4' />}
                iconClassName={info.color}
                title={d.name}
                subtitle={`${info.label} · — GB`}
              />
            )
          })}
        </EntityPane>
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

          {!selectedDestinationId ? (
            <PaneEmptyState
              icon={<FolderOutput />}
              title="Select a destination"
              description="Select a storage destination from the sidebar to view its details and configuration."
            />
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
                <PaneTabsBar tabs={[{ value: 'overview', label: 'Overview' }, { value: 'files', label: 'Files' }, { value: 'settings', label: 'Settings' }]} />

                <TabsContent value='overview' className='space-y-6 mt-0'>
                  <div className='grid gap-4 md:grid-cols-3'>
                    <StatCard
                      title='Total stored'
                      value='—'
                      subtitle='capacity'
                      titleClassName='font-mono'
                    />
                    <StatCard
                      title='Files'
                      value='—'
                      subtitle='backups'
                      titleClassName='font-mono'
                    />
                    <StatCard
                      title='Last used'
                      value='—'
                      subtitle='recent'
                      titleClassName='font-mono'
                    />
                  </div>

                  <TableContainer
                    title='Configuration'
                    titleClassName='font-mono text-xs font-semibold text-muted-foreground uppercase tracking-wider'>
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
                  </TableContainer>

                  <div className='flex items-center gap-2'>
                    <Button variant='outline' leftIcon={<Edit />} onClick={openEdit}>
                      Edit
                    </Button>
                    <Button
                      leftIcon={<Trash2 />}
                      variant='outline'
                      className='text-destructive hover:text-destructive hover:bg-destructive/10'
                      onClick={() => selectedDestination && setDeleteId(selectedDestination.id)}>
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
                  <div className='rounded-md border border-border bg-card p-6 space-y-6'>
                    <div className='space-y-4 max-w-xl'>
                      <div className='grid gap-2'>
                        <Label>Provider</Label>
                        <p className='text-sm text-muted-foreground rounded-md border border-border bg-muted/30 px-3 py-2'>
                          {editProvider === 'local' ? 'Local storage' : 'S3-compatible storage'}
                        </p>
                      </div>

                      <div className='grid gap-2'>
                        <Label htmlFor='settings-dest-name'>Name</Label>
                        <Input
                          id='settings-dest-name'
                          placeholder='My backup storage'
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                        />
                      </div>

                      {editProvider === 'local' && (
                        <div className='grid gap-2'>
                          <Label htmlFor='settings-local-path'>Path</Label>
                          <Input
                            id='settings-local-path'
                            placeholder='/var/backups/restora'
                            value={editLocalPath}
                            onChange={(e) => setEditLocalPath(e.target.value)}
                          />
                        </div>
                      )}

                      {editProvider === 's3' && (
                        <>
                          <div className='grid gap-2'>
                            <Label htmlFor='settings-s3-bucket'>Bucket</Label>
                            <Input
                              id='settings-s3-bucket'
                              placeholder='my-bucket'
                              value={editS3Bucket}
                              onChange={(e) => setEditS3Bucket(e.target.value)}
                            />
                          </div>
                          <div className='grid gap-2'>
                            <Label htmlFor='settings-s3-region'>Region</Label>
                            <Input
                              id='settings-s3-region'
                              placeholder='us-east-1'
                              value={editS3Region}
                              onChange={(e) => setEditS3Region(e.target.value)}
                            />
                          </div>
                          <div className='grid gap-2'>
                            <Label htmlFor='settings-s3-access'>Access Key ID</Label>
                            <Input
                              id='settings-s3-access'
                              placeholder='Leave blank to keep current'
                              value={editS3AccessKey}
                              onChange={(e) => setEditS3AccessKey(e.target.value)}
                              autoComplete='off'
                            />
                          </div>
                          <div className='grid gap-2'>
                            <Label htmlFor='settings-s3-secret'>Secret Access Key</Label>
                            <Input
                              id='settings-s3-secret'
                              type='password'
                              placeholder='Leave blank to keep current'
                              value={editS3SecretKey}
                              onChange={(e) => setEditS3SecretKey(e.target.value)}
                              autoComplete='off'
                            />
                          </div>
                        </>
                      )}
                    </div>

                    <div className='flex items-center gap-2'>
                      <Button onClick={handleEditSave} disabled={updateMutation.isPending}>
                        {updateMutation.isPending ? 'Saving…' : 'Save changes'}
                      </Button>
                      <Button
                        variant='outline'
                        className='text-destructive hover:text-destructive hover:bg-destructive/10'
                        onClick={() => selectedDestination && setDeleteId(selectedDestination.id)}>
                        <Trash2 className='mr-2 h-4 w-4' />
                        Remove destination
                      </Button>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </div>

        <BaseModal
          open={editOpen}
          onOpenChange={(open) => {
            setEditOpen(open)
          }}
          title='Edit destination'
          description='Update this storage location. For S3, leave access keys blank to keep the current values.'
          primaryText='Save'
          secondaryText='Cancel'
          isLoading={updateMutation.isPending}
          onPrimaryAction={handleEditSave}
          className='sm:max-w-md'>
          <div className='grid gap-4'>
            <div className='grid gap-2'>
              <Label>Provider</Label>
              <p className='text-sm text-muted-foreground rounded-md border border-border bg-muted/30 px-3 py-2'>
                {editProvider === 'local' ? 'Local storage' : 'S3-compatible storage'}
              </p>
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='edit-dest-name'>Name</Label>
              <Input
                id='edit-dest-name'
                placeholder='My backup storage'
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
            </div>

            {editProvider === 'local' && (
              <div className='grid gap-2'>
                <Label htmlFor='edit-local-path'>Path</Label>
                <Input
                  id='edit-local-path'
                  placeholder='/var/backups/restora'
                  value={editLocalPath}
                  onChange={(e) => setEditLocalPath(e.target.value)}
                />
              </div>
            )}
            {editProvider === 's3' && (
              <>
                <div className='grid gap-2'>
                  <Label htmlFor='edit-s3-bucket'>Bucket</Label>
                  <Input
                    id='edit-s3-bucket'
                    placeholder='my-bucket'
                    value={editS3Bucket}
                    onChange={(e) => setEditS3Bucket(e.target.value)}
                  />
                </div>
                <div className='grid gap-2'>
                  <Label htmlFor='edit-s3-region'>Region</Label>
                  <Input
                    id='edit-s3-region'
                    placeholder='us-east-1'
                    value={editS3Region}
                    onChange={(e) => setEditS3Region(e.target.value)}
                  />
                </div>
                <div className='grid gap-2'>
                  <Label htmlFor='edit-s3-access'>Access Key ID</Label>
                  <Input
                    id='edit-s3-access'
                    placeholder='Leave blank to keep current'
                    value={editS3AccessKey}
                    onChange={(e) => setEditS3AccessKey(e.target.value)}
                    autoComplete='off'
                  />
                </div>
                <div className='grid gap-2'>
                  <Label htmlFor='edit-s3-secret'>Secret Access Key</Label>
                  <Input
                    id='edit-s3-secret'
                    type='password'
                    placeholder='Leave blank to keep current'
                    value={editS3SecretKey}
                    onChange={(e) => setEditS3SecretKey(e.target.value)}
                    autoComplete='off'
                  />
                </div>
              </>
            )}
          </div>
        </BaseModal>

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
              <SimpleSelect
                value={provider}
                onChange={(v) => setProvider(v as 'local' | 's3')}
                options={[
                  { value: 'local', label: 'Local storage' },
                  { value: 's3', label: 'S3-compatible storage' },
                ]}
              />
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
          onPrimaryAction={() => {
            if (deleteId) deleteMutation.mutate(deleteId)
          }}
          onSecondaryAction={() => {
            setDeleteId(null)
          }}
        />
      </>
    </DashboardPaneLayout>
  )
}
