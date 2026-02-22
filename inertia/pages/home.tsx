import type { SharedProps } from '@adonisjs/inertia/types'
import { Head, Link } from '@inertiajs/react'
import {
  ArrowRight,
  CheckCircle2,
  Database,
  HardDrive,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { PublicLayout } from '@/components/layouts/public'
import { AppCard } from '@/components/ui/app-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { HStack } from '@/components/ui/hstack'
import { SimpleGrid } from '@/components/ui/simplegrid'
import { Stack } from '@/components/ui/stack'

export default function Home(props: SharedProps) {
  const isLoggedIn = props.isLoggedIn

  return (
    <PublicLayout>
      <Head title='Home' />

      {/* Hero */}
      <section className='relative overflow-hidden'>
        {/* Background: soft gradient mesh + grid */}
        <div
          className='absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,var(--primary)_15%,transparent_50%)] opacity-[0.07] dark:opacity-[0.12]'
          aria-hidden
        />
        <div
          className='absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--border)_0.5px,transparent_0.5px),linear-gradient(to_bottom,var(--border)_0.5px,transparent_0.5px)] bg-[size:4rem_4rem] opacity-40 dark:opacity-20'
          aria-hidden
        />

        <div className='max-w-screen-xl mx-auto px-6 py-20 sm:py-28 lg:py-32'>
          <SimpleGrid cols={{ base: 1, lg: 2 }} spacing={12} className='items-center gap-12 lg:gap-16'>
            <Stack spacing={8}>
              <Badge
                variant='secondary'
                className='w-fit gap-1.5 px-3 py-1 text-xs font-medium border border-primary/20 bg-primary/5 text-primary dark:bg-primary/10'>
                <Sparkles className='h-3.5 w-3.5' />
                PostgreSQL backup manager
              </Badge>

              <h1 className='text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl text-foreground'>
                Backup and restore,
                <span className='text-primary'> simplified</span>
              </h1>

              <p className='max-w-xl text-base text-muted-foreground sm:text-lg leading-relaxed'>
                Schedule, run, and manage PostgreSQL database backups. Restore with confidence when you need it.
              </p>

              <HStack spacing={3} className='flex-col sm:flex-row sm:items-center pt-2'>
                {isLoggedIn ? (
                  <Button size='lg' asChild rightIcon={<ArrowRight className='h-4 w-4' />}>
                    <Link href='/dashboard'>Open dashboard</Link>
                  </Button>
                ) : (
                  <>
                    <Button size='lg' asChild rightIcon={<ArrowRight className='h-4 w-4' />}>
                      <Link href='/login'>Get started</Link>
                    </Button>
                    <Button
                      size='lg'
                      variant='outline'
                      asChild
                      leftIcon={<Mail className='h-4 w-4' />}>
                      <Link href='/contact'>Contact</Link>
                    </Button>
                  </>
                )}
              </HStack>

              <HStack spacing={2} wrap className='text-sm text-muted-foreground'>
                <span className='rounded-md border border-border bg-muted/50 px-2.5 py-1'>PostgreSQL</span>
                <span className='rounded-md border border-border bg-muted/50 px-2.5 py-1'>Scheduled backups</span>
                <span className='rounded-md border border-border bg-muted/50 px-2.5 py-1'>Restore</span>
                <span className='rounded-md border border-border bg-muted/50 px-2.5 py-1'>Dashboard</span>
              </HStack>
            </Stack>

            <AppCard
              className='border-primary/20 bg-card/95 backdrop-blur-sm shadow-lg shadow-primary/5 dark:shadow-primary/10'
              title='What you get'
              titleClassName='text-base font-semibold'
              description='Everything you need to keep your Postgres data safe.'>
              <Stack spacing={5}>
                <SimpleGrid cols={{ base: 1, sm: 3 }} spacing={3}>
                  <Metric label='Backups' value='Schedule & run' />
                  <Metric label='Storage' value='Local or cloud' />
                  <Metric label='Restore' value='One-click restore' />
                </SimpleGrid>

                <div className='rounded-xl border border-border bg-muted/30 p-4'>
                  <Stack spacing={2}>
                    <LineItem title='Schedule automated PostgreSQL backups' />
                    <LineItem title='Manage backup retention and storage' />
                  </Stack>
                </div>
              </Stack>
            </AppCard>
          </SimpleGrid>
        </div>
      </section>

      {/* Why us */}
      <section className='border-t border-border/80 bg-muted/30 dark:bg-muted/10'>
        <div className='max-w-screen-xl mx-auto px-6 py-16 sm:py-20'>
          <Stack spacing={2} className='mb-10 text-center'>
            <h2 className='text-2xl font-semibold tracking-tight sm:text-3xl'>Why choose us</h2>
            <p className='max-w-xl mx-auto text-muted-foreground'>
              Built for teams who take Postgres backups seriously.
            </p>
          </Stack>

          <SimpleGrid cols={{ base: 1, md: 2, lg: 3 }} spacing={6}>
            <FeatureCard
              icon={<Database className='h-5 w-5' />}
              title='PostgreSQL-native'
              description='Back up and restore Postgres databases with native tools and formats.'
              points={['pg_dump / pg_restore', 'Consistent backups']}
            />
            <FeatureCard
              icon={<HardDrive className='h-5 w-5' />}
              title='Flexible storage'
              description='Store backups locally or send them to your preferred cloud storage.'
              points={['Retention policies', 'Encryption']}
            />
            <FeatureCard
              icon={<ShieldCheck className='h-5 w-5' />}
              title='Secure & auditable'
              description='Auth, 2FA, and full audit logs so you know who did what.'
              points={['Teams & access', 'Session management']}
            />
          </SimpleGrid>
        </div>
      </section>

      {/* CTA */}
      <section className='max-w-screen-xl mx-auto px-6 py-16 sm:py-20'>
        <AppCard
          className='overflow-hidden border-primary/25 bg-gradient-to-br from-primary/10 via-card to-accent/10 dark:from-primary/15 dark:to-accent/5'
          hideHeader
          contentClassName='relative p-8 sm:p-12'>
          <div
            className='pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_80%_at_50%_50%,var(--primary)_0%,transparent_60%)] opacity-20'
            aria-hidden
          />

          <HStack
            spacing={8}
            justify='between'
            align='center'
            className='relative flex-col lg:flex-row text-center lg:text-left'>
            <Stack spacing={2} className='max-w-xl'>
              <h2 className='text-2xl font-bold tracking-tight sm:text-3xl'>
                Ready to protect your data?
              </h2>
              <p className='text-muted-foreground'>
                Get started and never worry about Postgres backups again.
              </p>
            </Stack>

            <HStack spacing={3} className='flex-col sm:flex-row shrink-0'>
              {isLoggedIn ? (
                <Button size='lg' asChild rightIcon={<ArrowRight className='h-4 w-4' />}>
                  <Link href='/dashboard'>Open dashboard</Link>
                </Button>
              ) : (
                <Button size='lg' asChild rightIcon={<ArrowRight className='h-4 w-4' />}>
                  <Link href='/login'>Sign in</Link>
                </Button>
              )}
            </HStack>
          </HStack>
        </AppCard>
      </section>
    </PublicLayout>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className='rounded-xl border border-border bg-background/80 dark:bg-card/80 p-4 transition-colors hover:border-primary/30'>
      <div className='text-xs font-medium uppercase tracking-wider text-muted-foreground'>{label}</div>
      <div className='mt-1.5 text-sm font-semibold text-foreground'>{value}</div>
    </div>
  )
}

function LineItem({ title }: { title: string }) {
  return (
    <HStack spacing={2} align='start' className='text-sm'>
      <CheckCircle2 className='mt-0.5 h-4 w-4 shrink-0 text-primary' />
      <span className='text-muted-foreground'>{title}</span>
    </HStack>
  )
}

function FeatureCard({
  icon,
  title,
  description,
  points,
}: {
  icon: React.ReactNode
  title: string
  description: string
  points: string[]
}) {
  return (
    <AppCard
      className='h-full transition-all duration-200 hover:border-primary/40 hover:shadow-md dark:hover:shadow-primary/5'
      title={title}
      titleClassName='text-base font-semibold'
      titleIcon={
        <span className='flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary'>
          {icon}
        </span>
      }
      description={description}>
      <Stack spacing={2} className='text-sm text-muted-foreground'>
        {points.map((point) => (
          <HStack key={point} spacing={2} align='start'>
            <span className='mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/70' />
            <span>{point}</span>
          </HStack>
        ))}
      </Stack>
    </AppCard>
  )
}
