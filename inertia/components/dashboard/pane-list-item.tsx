import { cn } from '@/lib/utils'

interface PaneListItemProps {
  isSelected: boolean
  onClick: () => void
  /** Icon or initials shown in the left box (e.g. "PO" or <Icon className="h-4 w-4" />). */
  icon: React.ReactNode
  /** Extra class for the icon wrapper (e.g. color like "bg-quick-action-indigo-bg text-quick-action-indigo"). */
  iconClassName?: string
  title: string
  subtitle: string
  /** Show the status dot on the right. Default true. */
  showStatusDot?: boolean
}

const baseClass =
  'w-full flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors text-left'
const selectedClass = 'bg-sidebar-accent text-sidebar-accent-foreground'
const unselectedClass = 'text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground'
const iconWrapperClass = 'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg'

/**
 * Reusable list item for entity panes (databases, destinations, notifiers).
 * Renders a button with icon box, title, subtitle, and optional status dot.
 */
export function PaneListItem({
  isSelected,
  onClick,
  icon,
  iconClassName,
  title,
  subtitle,
  showStatusDot = true,
}: PaneListItemProps) {
  return (
    <button
      type='button'
      onClick={onClick}
      className={cn(baseClass, isSelected ? selectedClass : unselectedClass)}>
      <div className={cn(iconWrapperClass, iconClassName)}>{icon}</div>
      <div className='flex min-w-0 flex-col gap-0.5 overflow-hidden'>
        <span className='truncate text-xs font-mono'>{title}</span>
        <span className='truncate text-[10px] leading-none text-muted-foreground'>{subtitle}</span>
      </div>
      {showStatusDot && (
        <div className='ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-quick-action-green' />
      )}
    </button>
  )
}
