import { cn } from '@/lib/utils'

interface TableContainerProps {
  /** Title shown in the header (e.g. "Backup history"). */
  title: string
  /** Optional right-side content in the header (e.g. Badge with count). */
  headerRight?: React.ReactNode
  /** Body content (e.g. DataTable or Table). */
  children: React.ReactNode
  /** Optional class for the outer card. */
  className?: string
  /** Optional class for the header title. */
  titleClassName?: string
  /** If true, card uses flex-1 for layout. Default false. */
  fill?: boolean
}

/**
 * Reusable card with a bordered header and body. Used for backup history,
 * restore history, trigger events, and other table/content sections.
 */
export function TableContainer({
  title,
  headerRight,
  children,
  className,
  titleClassName,
  fill = false,
}: TableContainerProps) {
  return (
    <div
      className={cn(
        'rounded-md border border-border bg-card overflow-hidden p-4',
        fill && 'flex-1 flex flex-col min-h-0',
        className,
      )}>
      <div className='p-4 border-b border-border/40 flex items-center justify-between'>
        <h3 className={cn('font-semibold text-sm', titleClassName)}>{title}</h3>
        {headerRight}
      </div>
      <div className={fill ? 'flex-1 min-h-0 flex flex-col' : undefined}>{children}</div>
    </div>
  )
}
