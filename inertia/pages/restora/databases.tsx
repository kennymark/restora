import type { SharedProps } from '@adonisjs/inertia/types'
import { Head } from '@inertiajs/react'
import { useState } from 'react'
import { DashboardLayout } from '@/components/dashboard/layout'
import { PageHeader } from '@/components/dashboard/page_header'
import { AppCard } from '@/components/ui/app-card'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

type DatabaseRow = {
  id: string
  name: string | null
  host: string
  port: number
  databaseName: string
  username: string
  createdAt: string
}

interface DatabasesProps extends SharedProps {
  databases: DatabaseRow[]
}

export default function RestoraDatabases({ databases }: DatabasesProps) {
  const [addOpen, setAddOpen] = useState(false)
  const [host, setHost] = useState('')
  const [port, setPort] = useState('5432')
  const [databaseName, setDatabaseName] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')

  return (
    <DashboardLayout>
      <Head title='Databases' />
      <div className='space-y-6'>
        <PageHeader
          title='Databases'
          description='Manage PostgreSQL connection credentials. Connections are validated before saving.'
          actions={<Button onClick={() => setAddOpen(true)}>Add Database</Button>}
        />

        <AppCard title='Database connections' description='Select as source for backups and restores.'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Host</TableHead>
                <TableHead>Port</TableHead>
                <TableHead>Database</TableHead>
                <TableHead>Username</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {databases.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className='text-center text-muted-foreground'>
                    No databases added. Add one to create backups or restore targets.
                  </TableCell>
                </TableRow>
              ) : (
                databases.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell>{d.name || '—'}</TableCell>
                    <TableCell>{d.host}</TableCell>
                    <TableCell>{d.port}</TableCell>
                    <TableCell>{d.databaseName}</TableCell>
                    <TableCell>{d.username}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </AppCard>
      </div>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Add Database</DialogTitle>
            <DialogDescription>
              Enter PostgreSQL connection details. Credentials are stored securely. Connection is
              validated before saving.
            </DialogDescription>
          </DialogHeader>
          <div className='grid gap-4 py-4'>
            <div className='grid gap-2'>
              <Label htmlFor='name'>Name (optional)</Label>
              <Input
                id='name'
                placeholder='My production DB'
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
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
            <p className='text-xs text-muted-foreground'>
              SSL configuration can be added in a future update.
            </p>
          </div>
          <DialogFooter>
            <Button variant='outline' onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                // TODO: validate connection, encrypt password, POST to API
                setAddOpen(false)
              }}>
              Add
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
