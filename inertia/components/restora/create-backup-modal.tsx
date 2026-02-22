import { useFormik } from 'formik'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import * as yup from 'yup'
import type { RawBackup, RawDestination } from '#types/model-types'
import { BaseModal } from '@/components/ui/base-modal'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SimpleSelect } from '@/components/ui/simple-select'
import { Switch } from '@/components/ui/switch'
import type { ServerErrorResponse } from '@/lib/error'
import { serverErrorResponder } from '@/lib/error'
import api from '@/lib/http'

export type PredefinedSchedule = { label: string; cron: string; value: string }

type CreateBackupValues = {
  type: 'one_time' | 'scheduled'
  schedulePreset: string
  customCron: string
  destinationId: string
  webhookEnabled: boolean
  scheduleCron?: string
}

const createBackupSchema = yup.object<CreateBackupValues>({
  type: yup.string().oneOf(['one_time', 'scheduled']).required(),
  schedulePreset: yup.string(),
  customCron: yup.string(),
  destinationId: yup.string().required('Select a destination'),
  webhookEnabled: yup.boolean().required(),
}).test({
  name: 'scheduleCron',
  message: 'Select a schedule or enter a custom cron',
  test: (value) => {
    const v = value as CreateBackupValues | undefined
    if (v?.type === 'scheduled') {
      return Boolean((v.schedulePreset ?? '').trim() || (v.customCron ?? '').trim())
    }
    return true
  },
})

interface CreateBackupModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  databaseId: string | null
  databaseLabel: string
  destinations: RawDestination[]
  predefinedSchedules: PredefinedSchedule[]
  onSuccess?: () => void
}

export function CreateBackupModal({
  open,
  onOpenChange,
  databaseId,
  databaseLabel,
  destinations,
  predefinedSchedules,
  onSuccess,
}: CreateBackupModalProps) {
  const formik = useFormik<CreateBackupValues>({
    initialValues: {
      type: 'one_time',
      schedulePreset: '',
      customCron: '',
      destinationId: '',
      webhookEnabled: true,
    },
    validationSchema: createBackupSchema,
    onSubmit: (values) => {
      if (!databaseId) {
        toast.error('Select a database first')
        return
      }
      const scheduleCron =
        values.type === 'scheduled'
          ? (values.schedulePreset?.trim() || values.customCron?.trim()) || undefined
          : undefined
      createBackupMutation.mutate({
        databaseId,
        destinationId: values.destinationId,
        type: values.type,
        scheduleCron,
        webhookEnabled: values.webhookEnabled,
      })
    },
  })

  const createBackupMutation = useMutation({
    mutationFn: (payload: {
      databaseId: string
      destinationId: string
      type: 'one_time' | 'scheduled'
      scheduleCron?: string
      webhookEnabled: boolean
    }) => api.post<{ data: { backup: RawBackup } }>('/backups', payload),
    onSuccess: () => {
      toast.success('Backup created')
      onOpenChange(false)
      formik.resetForm()
      onSuccess?.()
    },
    onError: (err: ServerErrorResponse) => {
      toast.error(serverErrorResponder(err) ?? 'Failed to create backup')
    },
  })

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next)
    if (!next) formik.resetForm()
  }

  return (
    <BaseModal
      open={open}
      onOpenChange={handleOpenChange}
      title='Create Backup'
      description={`Backup for ${databaseLabel}. Select destination. Webhook notifications can be toggled.`}
      primaryText='Create'
      secondaryText='Cancel'
      isLoading={createBackupMutation.isPending}
      onPrimaryAction={() => formik.handleSubmit()}
      className='sm:max-w-md'>
      <form onSubmit={formik.handleSubmit} className='grid gap-4'>
        <div className='grid gap-2'>
          <Label>Type</Label>
          <SimpleSelect
            value={formik.values.type}
            options={[
              { value: 'one_time', label: 'One-time' },
              { value: 'scheduled', label: 'Scheduled' },
            ]}
            onChange={(v) => formik.setFieldValue('type', v)}
          />
        </div>
        {formik.values.type === 'scheduled' && (
          <>
            <div className='grid gap-2'>
              <Label>Schedule</Label>
              <SimpleSelect
                value={formik.values.schedulePreset}
                options={predefinedSchedules.map((s) => ({ value: s.value, label: s.label }))}
                placeholder='Predefined or custom'
                onChange={(v) => formik.setFieldValue('schedulePreset', v)}
              />
            </div>
            <div className='grid gap-2'>
              <Label>Custom cron (if not using preset)</Label>
              <Input
                placeholder='e.g. 0 6 * * *'
                value={formik.values.customCron}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                name='customCron'
              />
            </div>
            {formik.errors.scheduleCron && (
              <p className='text-sm text-destructive'>{formik.errors.scheduleCron}</p>
            )}
          </>
        )}
        <div className='grid gap-2'>
          <Label>Destination</Label>
          <SimpleSelect
            value={formik.values.destinationId}
            options={destinations.map((d) => ({
              value: d.id,
              label: `${d.name} (${d.provider})`,
            }))}
            placeholder='Select destination'
            onChange={(v) => formik.setFieldValue('destinationId', v)}
          />
          {formik.touched.destinationId && formik.errors.destinationId && (
            <p className='text-sm text-destructive'>{formik.errors.destinationId}</p>
          )}
        </div>
        <div className='flex items-center justify-between'>
          <Label htmlFor='webhook'>Webhook notifications</Label>
          <Switch
            id='webhook'
            checked={formik.values.webhookEnabled}
            onCheckedChange={(checked) => formik.setFieldValue('webhookEnabled', checked)}
          />
        </div>
      </form>
    </BaseModal>
  )
}
