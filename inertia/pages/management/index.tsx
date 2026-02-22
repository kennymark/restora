import type { SharedProps } from '@adonisjs/inertia/types'
import { Head, Link } from '@inertiajs/react'
import { Activity, Users } from 'lucide-react'
import type { PaginatedResponse } from '#types/extra'
import { DashboardLayout } from '@/components/dashboard/layout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { AppCard } from '@/components/ui/app-card'
import { StatCard } from '@/components/ui/stat-card'
import { HStack } from '@/components/ui/hstack'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

type ActivityRow = {
  id: number
  event: string
  auditable_type: string
  auditable_id: number
  user_id: string | null
  user_email: string | null
  user_full_name: string | null
  created_at: string | null
}

interface AdminIndexProps extends SharedProps {
  stats: {
    totalUsers: number
    totalActivity: number
  }
  activities: PaginatedResponse<ActivityRow>
}

export default function AdminIndex({ stats, activities }: AdminIndexProps) {
  return (
    <DashboardLayout>
      <Head title='Dashboard' />
      <div className='space-y-6'>
        <HStack justify='between' align='center' className='flex-col sm:flex-row gap-4'>
          <div>
            <h1 className='text-3xl font-bold tracking-tight'>Overview</h1>
            <p className='text-muted-foreground'>Manage users and monitor platform activity.</p>
          </div>
          <Button asChild>
            <Link href='/users'>View users</Link>
          </Button>
        </HStack>

        <div className='grid gap-4 md:grid-cols-2'>
          <StatCard
            title='Total users'
            value={stats.totalUsers}
            subtitle='All accounts in the system'
            icon={<Users className='h-4 w-4' />}
          />
          <StatCard
            title='Total activity'
            value={stats.totalActivity}
            subtitle='Audit events recorded'
            icon={<Activity className='h-4 w-4' />}
          />
        </div>

        <AppCard title='Recent activity' description='Latest audit events across the platform.'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>User</TableHead>
                <TableHead className='text-right'>When</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activities.data.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <Badge variant='secondary'>{row.event}</Badge>
                  </TableCell>
                  <TableCell className='text-muted-foreground'>
                    {row.auditable_type}#{row.auditable_id}
                  </TableCell>
                  <TableCell className='text-muted-foreground'>
                    {row.user_full_name || row.user_email || row.user_id || '—'}
                  </TableCell>
                  <TableCell className='text-right text-muted-foreground'>
                    {row.created_at ? new Date(row.created_at).toLocaleString() : '—'}
                  </TableCell>
                </TableRow>
              ))}
              {!activities.data.length ? (
                <TableRow>
                  <TableCell colSpan={4} className='text-center text-muted-foreground py-8'>
                    No activity yet.
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>

          <HStack justify='between' align='center' className='mt-4'>
            <div className='text-sm text-muted-foreground'>
              Page {activities.meta.currentPage} of {activities.meta.lastPage}
            </div>
            <Button variant='outline' asChild>
              <Link href='/users'>Manage users</Link>
            </Button>
          </HStack>
        </AppCard>
      </div>
    </DashboardLayout>
  )
}
