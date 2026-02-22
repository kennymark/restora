import { useMutation } from '@tanstack/react-query'
import { useFormik } from 'formik'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import * as yup from 'yup'
import type { RawDatabase } from '#types/model-types'
import { BaseModal } from '@/components/ui/base-modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { ServerErrorResponse } from '@/lib/error'
import { serverErrorResponder } from '@/lib/error'
import api from '@/lib/http'

type AddDatabaseValues = {
  connectionUrl: string
  name: string
  type: string
  host: string
  port: string
  databaseName: string
  username: string
  password: string
}

const addDatabaseSchema = yup.object<AddDatabaseValues>({
  connectionUrl: yup.string(),
  name: yup.string(),
  type: yup.string().required(),
  host: yup.string(),
  port: yup.string(),
  databaseName: yup.string(),
  username: yup.string(),
  password: yup.string(),
}).test({
  name: 'connectionUrl',
  message: 'Enter a connection URL or fill in the manual fields (host, database name, username)',
  test: (value) => {
    if (!value) return false
    const urlTrimmed = (value.connectionUrl ?? '').trim()
    if (urlTrimmed) return true
    const host = (value.host ?? '').trim()
    const databaseName = (value.databaseName ?? '').trim()
    const username = (value.username ?? '').trim()
    return Boolean(host && databaseName && username)
  },
})

interface AddDatabaseModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export function AddDatabaseModal({
  open,
  onOpenChange,
  onSuccess,
}: AddDatabaseModalProps) {
  const [showManualFields, setShowManualFields] = useState(false)

  const formik = useFormik<AddDatabaseValues>({
    initialValues: {
      connectionUrl: '',
      name: '',
      type: 'postgres',
      host: '',
      port: '5432',
      databaseName: '',
      username: '',
      password: '',
    },
    validationSchema: addDatabaseSchema,
    onSubmit: (values) => {
      const urlTrimmed = values.connectionUrl.trim()
      if (urlTrimmed) {
        addDatabaseMutation.mutate({
          name: values.name.trim() || undefined,
          type: values.type,
          connectionUrl: urlTrimmed,
        })
      } else {
        addDatabaseMutation.mutate({
          name: values.name.trim() || undefined,
          type: values.type,
          host: values.host.trim(),
          port: parseInt(values.port, 10) || 5432,
          databaseName: values.databaseName.trim(),
          username: values.username.trim(),
          password: values.password.trim() || undefined,
        })
      }
    },
  })

  const addDatabaseMutation = useMutation({
    mutationFn: (payload: {
      name?: string
      type?: string
      connectionUrl?: string
      host?: string
      port?: number
      databaseName?: string
      username?: string
      password?: string
    }) => api.post<{ data: { database: RawDatabase } }>('/databases', payload),
    onSuccess: () => {
      toast.success('Database added')
      onOpenChange(false)
      formik.resetForm()
      onSuccess?.()
    },
    onError: (err: ServerErrorResponse) => {
      toast.error(serverErrorResponder(err) ?? 'Failed to add database')
    },
  })

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next)
    if (!next) {
      formik.resetForm()
      setShowManualFields(false)
    }
  }

  return (
    <BaseModal
      open={open}
      onOpenChange={handleOpenChange}
      title='Add Database'
      description='Connect a database to manage backups.'
      primaryText='Add'
      secondaryText='Cancel'
      isLoading={addDatabaseMutation.isPending}
      onPrimaryAction={() => formik.handleSubmit()}
      className='sm:max-w-xl'>
      <form onSubmit={formik.handleSubmit} className='grid gap-4'>
        <div className='grid gap-2'>
          <Label htmlFor='type'>Database Type</Label>
          <Select
            value={formik.values.type}
            onValueChange={(val) => formik.setFieldValue('type', val)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="postgres">PostgreSQL</SelectItem>
              <SelectItem value="mysql">MySQL</SelectItem>
              <SelectItem value="mongodb">MongoDB</SelectItem>
              <SelectItem value="redis">Redis</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className='grid gap-2'>
          <Label htmlFor='name'>Name (optional)</Label>
          <Input
            id='name'
            name='name'
            placeholder='My Production DB'
            value={formik.values.name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />
        </div>

        <div className='grid gap-2'>
          <Label htmlFor='connectionUrl'>Connection URL</Label>
          <Input
            id='connectionUrl'
            name='connectionUrl'
            placeholder='postgresql://user:pass@host:5432/db'
            value={formik.values.connectionUrl}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className='font-mono text-sm'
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
                  name='host'
                  placeholder='localhost'
                  value={formik.values.host}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </div>
              <div className='grid gap-2'>
                <Label htmlFor='port'>Port</Label>
                <Input
                  id='port'
                  name='port'
                  type='number'
                  placeholder='5432'
                  value={formik.values.port}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </div>
              <div className='grid gap-2'>
                <Label htmlFor='databaseName'>Database name</Label>
                <Input
                  id='databaseName'
                  name='databaseName'
                  placeholder='mydb'
                  value={formik.values.databaseName}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </div>
              <div className='grid gap-2'>
                <Label htmlFor='username'>Username</Label>
                <Input
                  id='username'
                  name='username'
                  placeholder='postgres'
                  value={formik.values.username}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </div>
              <div className='grid gap-2'>
                <Label htmlFor='password'>Password</Label>
                <Input
                  id='password'
                  name='password'
                  type='password'
                  placeholder='••••••••'
                  value={formik.values.password}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </div>
            </div>
          )}
        </div>
        {formik.errors.connectionUrl && (
          <p className='text-sm text-destructive'>{formik.errors.connectionUrl}</p>
        )}
      </form>
    </BaseModal>
  )
}
