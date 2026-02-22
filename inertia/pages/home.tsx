import type { SharedProps } from '@adonisjs/inertia/types'
import { Head, Link } from '@inertiajs/react'
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Database,
  HardDrive,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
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
      <Head title="Home" />

      <div className="home-page">
        {/* Hero — editorial, soft sage accent */}
        <section className="relative overflow-hidden">
          <div
            className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_85%_60%_at_50%_-15%,var(--home-accent)_14%,transparent_50%)] opacity-[0.07]"
            aria-hidden
          />
          <div
            className="absolute inset-0 -z-10 opacity-[0.03]"
            style={{
              backgroundImage: `linear-gradient(to right, var(--border) 1px, transparent 1px),
                linear-gradient(to bottom, var(--border) 1px, transparent 1px)`,
              backgroundSize: '4rem 4rem',
            }}
            aria-hidden
          />

          <div className="max-w-screen-xl mx-auto px-6 py-24 sm:py-32 lg:py-36">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-center">
              <div className="lg:col-span-7 flex flex-col gap-7">
                <Badge
                  variant="secondary"
                  className="home-hero-reveal w-fit gap-1.5 px-3 py-1.5 text-xs font-medium border border-[var(--home-accent)]/40 bg-[var(--home-accent-soft)] text-[var(--home-accent)] [font-family:var(--home-font-body)]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  PostgreSQL backup manager
                </Badge>

                <h1
                  className="home-hero-reveal text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl text-foreground [font-family:var(--home-font-display)]"
                  style={{ letterSpacing: '-0.02em', lineHeight: 1.15 }}
                >
                  Backup and restore,{' '}
                  <span className="text-[var(--home-accent)]">simplified</span>
                </h1>

                <p
                  className="home-hero-reveal max-w-xl text-base text-muted-foreground sm:text-lg leading-relaxed [font-family:var(--home-font-body)]"
                  style={{ letterSpacing: '0.01em' }}
                >
                  Schedule, run, and manage PostgreSQL database backups in one place. Restore with confidence when you need it—without the ops headache.
                </p>

                <HStack spacing={3} className="home-hero-reveal flex-col sm:flex-row sm:items-center pt-1">
                  {isLoggedIn ? (
                    <Button
                      size="lg"
                      asChild
                      className="bg-[var(--home-accent)] hover:opacity-90 text-gray-900 font-semibold border-0 [font-family:var(--home-font-body)]"
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                    >
                      <Link href="/databases">Open app</Link>
                    </Button>
                  ) : (
                    <Button
                      size="lg"
                      asChild
                      className="bg-[var(--home-accent)] hover:opacity-90 text-gray-900 font-semibold border-0 [font-family:var(--home-font-body)]"
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                    >
                      <Link href="/login">Get started</Link>
                    </Button>
                  )}
                </HStack>

                <HStack spacing={2} wrap className="home-hero-reveal text-sm text-muted-foreground [font-family:var(--home-font-body)]">
                  <span className="rounded-md border border-border bg-muted/50 px-2.5 py-1">PostgreSQL</span>
                  <span className="rounded-md border border-border bg-muted/50 px-2.5 py-1">Scheduled backups</span>
                  <span className="rounded-md border border-border bg-muted/50 px-2.5 py-1">Restore</span>
                  <span className="rounded-md border border-border bg-muted/50 px-2.5 py-1">S3 & local storage</span>
                </HStack>
              </div>

              <div className="lg:col-span-5 lg:col-start-8 lg:-ml-6 home-hero-reveal">
                <AppCard
                  className="home-card-hover border-[var(--home-accent)]/20 bg-card/95 backdrop-blur-sm shadow-lg [font-family:var(--home-font-body)]"
                  title="What you get"
                  titleClassName="text-base font-semibold [font-family:var(--home-font-display)]"
                  description="Everything you need to keep your Postgres data safe."
                >
                  <Stack spacing={5}>
                    <SimpleGrid cols={{ base: 1, sm: 3 }} spacing={3}>
                      <Metric label="Backups" value="Schedule & run" />
                      <Metric label="Storage" value="Local or S3" />
                      <Metric label="Restore" value="One-click restore" />
                    </SimpleGrid>

                    <div className="rounded-xl border border-border bg-muted/30 p-4">
                      <Stack spacing={2}>
                        <LineItem title="Schedule automated PostgreSQL backups" />
                        <LineItem title="Manage backup retention and storage" />
                      </Stack>
                    </div>
                  </Stack>
                </AppCard>
              </div>
            </div>
          </div>
        </section>

        {/* Features in depth — editorial copy */}
        <section className="border-t border-border/80 bg-muted/15">
          <div className="max-w-screen-xl mx-auto px-6 py-20 sm:py-24">
            <Stack spacing={2} className="mb-14 text-center">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl [font-family:var(--home-font-display)] text-foreground">
                Everything you need to protect Postgres
              </h2>
              <p className="max-w-2xl mx-auto text-muted-foreground [font-family:var(--home-font-body)] text-lg">
                Restora brings databases, backup storage, alerts, and restore into one workflow—so your team can stop worrying about lost data.
              </p>
            </Stack>

            <SimpleGrid cols={{ base: 1, lg: 2 }} spacing={10} className="mb-16">
              <FeatureBlock
                icon={<Database className="h-5 w-5" />}
                title="Databases"
                lead="Connect every Postgres instance that matters."
                body="Add databases by connection string and manage them in one list. Run backups on demand or set up cron-style schedules (daily, weekly, or custom). Each database gets its own backups tab with full history, sizes, and durations—so you always know what ran and when."
              />
              <FeatureBlock
                icon={<HardDrive className="h-5 w-5" />}
                title="Destinations"
                lead="Store backups where you want: local disk or S3."
                body="Create destinations for local paths or S3 buckets (with region and credentials). Point backups at the destination that fits each environment. Retention and encryption stay under your control, with no lock-in to a single vendor."
              />
              <FeatureBlock
                icon={<Bell className="h-5 w-5" />}
                title="Notifiers"
                lead="Get notified when backups succeed or fail."
                body="Send alerts to Slack, Telegram, or any HTTP webhook. Configure per-notifier which events to receive—backup completed, backup failed, restore completed—and optional headers or payloads for webhooks. Never miss a failed run."
              />
              <FeatureBlock
                icon={<ShieldCheck className="h-5 w-5" />}
                title="Security & teams"
                lead="Workspace-based access and full auditability."
                body="Organize work in workspaces and invite teammates with optional write access. Two-factor authentication and session management keep accounts secure. Every important action is recorded in the audit log so you know who did what and when."
              />
            </SimpleGrid>

            {/* Restore highlight */}
            <div className="rounded-2xl border border-[var(--home-accent)]/25 bg-[var(--home-accent-soft)]/50 p-8 sm:p-10 [font-family:var(--home-font-body)]">
              <HStack spacing={4} align="start" className="flex-col sm:flex-row">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--home-accent)]/20 text-[var(--home-accent)]">
                  <RotateCcw className="h-6 w-6" />
                </span>
                <Stack spacing={2} className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground [font-family:var(--home-font-display)]">
                    Restore when it matters
                  </h3>
                  <p className="text-muted-foreground leading-relaxed max-w-2xl">
                    Pick any successful backup from the list and restore it to the same database or inspect the backup file first. Restore operations are tracked so you can see status and history. No guessing—just one-click restore and get back to work.
                  </p>
                </Stack>
              </HStack>
            </div>
          </div>
        </section>

        {/* Why choose — short cards */}
        <section className="border-t border-border/80 bg-muted/10">
          <div className="max-w-screen-xl mx-auto px-6 py-16 sm:py-20">
            <Stack spacing={2} className="mb-10 text-center">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl [font-family:var(--home-font-display)] text-foreground">
                Why choose Restora
              </h2>
              <p className="max-w-xl mx-auto text-muted-foreground [font-family:var(--home-font-body)]">
                Built for teams who take Postgres backups seriously.
              </p>
            </Stack>

            <SimpleGrid cols={{ base: 1, md: 2, lg: 3 }} spacing={6}>
              <FeatureCard
                icon={<Database className="h-5 w-5" />}
                title="PostgreSQL-native"
                description="Uses pg_dump and pg_restore under the hood. Consistent, reliable backups in standard formats—no proprietary lock-in."
                points={['pg_dump / pg_restore', 'Custom or preset schedules', 'Per-database backup history']}
              />
              <FeatureCard
                icon={<HardDrive className="h-5 w-5" />}
                title="Flexible storage"
                description="Local paths for dev and staging; S3 for production. Configure retention and encryption to match your policy."
                points={['Local and S3 destinations', 'Retention policies', 'Encryption support']}
              />
              <FeatureCard
                icon={<MessageSquare className="h-5 w-5" />}
                title="Slack, Telegram, webhooks"
                description="Notify the right channel or endpoint when backups complete or fail. Optional custom headers and payloads for webhooks."
                points={['Slack & Telegram', 'HTTP webhooks', 'Configurable events']}
              />
              <FeatureCard
                icon={<ShieldCheck className="h-5 w-5" />}
                title="Secure & auditable"
                description="Workspaces, 2FA, and a full audit log. Know who added a database, ran a backup, or changed a setting."
                points={['Workspaces & invitations', 'Two-factor auth', 'Audit log']}
              />
              <FeatureCard
                icon={<RotateCcw className="h-5 w-5" />}
                title="One-click restore"
                description="Select a backup and restore with a single action. Track restore operations and see exactly what was restored and when."
                points={['Restore from any backup', 'Operation history', 'Same or inspect-first']}
              />
              <FeatureCard
                icon={<Users className="h-5 w-5" />}
                title="Team-friendly"
                description="Invite teammates to workspaces with read or write access. Everyone sees the same databases, backups, and destinations."
                points={['Workspace members', 'Read/write roles', 'Shared visibility']}
              />
            </SimpleGrid>
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-screen-xl mx-auto px-6 py-20 sm:py-24">
          <AppCard
            className="home-card-hover overflow-hidden border-[var(--home-accent)]/25 bg-gradient-to-br from-[var(--home-accent-soft)]/80 via-card to-transparent [font-family:var(--home-font-body)]"
            hideHeader
            contentClassName="relative p-8 sm:p-12"
          >
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_80%_at_50%_50%,var(--home-accent)_0%,transparent_55%)] opacity-15"
              aria-hidden
            />

            <HStack
              spacing={8}
              justify="between"
              align="center"
              className="relative flex-col lg:flex-row text-center lg:text-left"
            >
              <Stack spacing={2} className="max-w-xl">
                <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl [font-family:var(--home-font-display)] text-foreground">
                  Ready to protect your data?
                </h2>
                <p className="text-muted-foreground [font-family:var(--home-font-body)]">
                  Get started and never worry about Postgres backups again.
                </p>
              </Stack>

              <HStack spacing={3} className="flex-col sm:flex-row shrink-0">
                {isLoggedIn ? (
                  <Button
                    size="lg"
                    asChild
                    className="bg-[var(--home-accent)] hover:opacity-90 text-gray-900 font-semibold border-0 [font-family:var(--home-font-body)]"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    <Link href="/databases">Open app</Link>
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    asChild
                    className="bg-[var(--home-accent)] hover:opacity-90 text-gray-900 font-semibold border-0 [font-family:var(--home-font-body)]"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    <Link href="/login">Sign in</Link>
                  </Button>
                )}
              </HStack>
            </HStack>
          </AppCard>
        </section>
      </div>
    </PublicLayout>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-background/80 p-4 transition-colors hover:border-[var(--home-accent)]/30 [font-family:var(--home-font-body)]">
      <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1.5 text-sm font-semibold text-foreground">{value}</div>
    </div>
  )
}

function LineItem({ title }: { title: string }) {
  return (
    <HStack spacing={2} align="start" className="text-sm">
      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--home-accent)]" />
      <span className="text-muted-foreground">{title}</span>
    </HStack>
  )
}

function FeatureBlock({
  icon,
  title,
  lead,
  body,
}: {
  icon: React.ReactNode
  title: string
  lead: string
  body: string
}) {
  return (
    <div className="[font-family:var(--home-font-body)]">
      <HStack spacing={3} align="start" className="mb-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--home-accent-soft)] text-[var(--home-accent)] border border-[var(--home-accent)]/20">
          {icon}
        </span>
        <h3 className="text-lg font-semibold text-foreground [font-family:var(--home-font-display)] pt-1.5">
          {title}
        </h3>
      </HStack>
      <p className="font-medium text-foreground mb-2">{lead}</p>
      <p className="text-muted-foreground leading-relaxed text-sm">{body}</p>
    </div>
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
      className="home-card-hover h-full border-border/80 [font-family:var(--home-font-body)]"
      title={title}
      titleClassName="text-base font-semibold [font-family:var(--home-font-display)]"
      titleIcon={
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--home-accent-soft)] text-[var(--home-accent)] border border-[var(--home-accent)]/20">
          {icon}
        </span>
      }
      description={description}
    >
      <Stack spacing={2} className="text-sm text-muted-foreground">
        {points.map((point) => (
          <HStack key={point} spacing={2} align="start">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--home-accent)]/70" />
            <span>{point}</span>
          </HStack>
        ))}
      </Stack>
    </AppCard>
  )
}
