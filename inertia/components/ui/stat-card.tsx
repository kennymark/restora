import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export interface StatCardProps {
  /** Label shown above the value (e.g. "Total Backups"). */
  title: string
  /** Main stat value (number, string, or node). */
  value: React.ReactNode
  /** Optional subtitle below the value (e.g. "all time"). */
  subtitle?: React.ReactNode
  /** Optional icon or element in the header. */
  icon?: React.ReactNode
  /** Extra class for the card root. */
  className?: string
  /** Extra class for the title (e.g. font-mono for consistency with tables). */
  titleClassName?: string
}

/**
 * Compact stat card: title (uppercase muted), value (bold), optional subtitle.
 * Use on dashboards, overview tabs, and list/detail pages for key metrics.
 */
export function StatCard({
  title,
  value,
  subtitle,
  icon,
  className,
  titleClassName,
}: StatCardProps) {
  return (
    <Card className={className}>
      <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2 h-8'>
        <CardTitle
          className={cn(
            'text-[12px] font-medium font-mono text-muted-foreground uppercase tracking-wider',
            titleClassName,
          )}>
          {title}
        </CardTitle>
        {icon != null && (
          <div className='text-muted-foreground'>{icon}</div>
        )}
      </CardHeader>
      <CardContent>
        <div className='text-xl font-bold font-mono text-gray-300'>{value}</div>
        {subtitle != null && (
          <div className='text-xs text-muted-foreground font-mono'>{subtitle}</div>
        )}
      </CardContent>
    </Card>
  )
}
