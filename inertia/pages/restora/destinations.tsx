import type { SharedProps } from '@adonisjs/inertia/types'
import { Head, router } from '@inertiajs/react'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { DashboardLayout } from '@/components/dashboard/layout'
import { PageHeader } from '@/components/dashboard/page_header'
import { AppCard } from '@/components/ui/app-card'
import { BaseModal } from '@/components/ui/base-modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { type ServerErrorResponse, serverErrorResponder } from '@/lib/error'
import api from '@/lib/http'

type DestinationRow = {
  id: string
  name: string
  provider: string
  createdAt: string
}

interface DestinationsProps extends SharedProps {
  destinations: DestinationRow[]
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

export default function RestoraDestinations({ destinations }: DestinationsProps) {
  const [addOpen, setAddOpen] = useState(false)
  const [provider, setProvider] = useState<'local' | 's3'>('local')
  const [name, setName] = useState('')
  const [localPath, setLocalPath] = useState('')
  const [s3Bucket, setS3Bucket] = useState('')
  const [s3Region, setS3Region] = useState('')
  const [s3AccessKey, setS3AccessKey] = useState('')
  const [s3SecretKey, setS3SecretKey] = useState('')

  const createMutation = useMutation({
    mutationFn: (payload: CreateDestinationPayload) =>
      api.post<{ data: { destination: DestinationRow } }>('/destinations', payload),
    onSuccess: () => {
      toast.success('Destination added')
      setAddOpen(false)
      resetForm()
      router.visit('/destinations')
    },
    onError: (err: ServerErrorResponse) => {
      toast.error(serverErrorResponder(err) || 'Failed to add destination')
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

  return (
    <DashboardLayout>
      <Head title='Destinations' />
      <div className='space-y-6'>
        <PageHeader
          title='Destinations'
          description='Manage backup storage: local or S3-compatible. Select when creating backups or restores.'
          actions={<Button onClick={() => setAddOpen(true)}>Add Destination</Button>}
        />

        <AppCard
          title='Storage destinations'
          description='Local storage or S3-compatible. Each includes name, provider, and required settings.'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Provider</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {destinations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={2} className='text-center text-muted-foreground py-8'>
                    No destinations. Add one to store backups.
                  </TableCell>
                </TableRow>
              ) : (
                destinations.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell>{d.name}</TableCell>
                    <TableCell>{d.provider}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </AppCard>
      </div>

      <BaseModal
        open={addOpen}
        onOpenChange={setAddOpen}
        title='Add Destination'
        description='Configure where backups are stored. Local or S3-compatible storage.'
        primaryText='Add'
        secondaryText='Cancel'
        isLoading={createMutation.isPending}
        onPrimaryAction={handleAdd}
        className='sm:max-w-md'
      >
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
    </DashboardLayout>
  )
}
