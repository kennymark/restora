import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface EntityPaneProps {
  /** Uppercase label shown in the pane header (e.g. "DATABASES"). Omit for no header. */
  title?: string
  /** If provided, shows an add button in the header that calls this. */
  onAddClick?: () => void
  /** Whether to show the filter input. Default true. */
  showFilter?: boolean
  /** Placeholder for the filter input. Default "Filter...". */
  filterPlaceholder?: string
  /** Controlled filter value. Optional; use for controlled input. */
  filterValue?: string
  /** Called when filter input changes. Optional; use for controlled input. */
  onFilterChange?: (value: string) => void
  /** List content (e.g. map of entity buttons). */
  children: React.ReactNode
  /** Optional class for the title (e.g. font-mono for NOTIFIERS). */
  titleClassName?: string
}

const defaultTitleClass = 'text-xs font-semibold text-muted-foreground tracking-wider uppercase'

/**
 * Reusable left pane for entity list pages (databases, destinations, notifiers).
 * Renders an optional header (title + add button), optional filter input, and list content.
 */
export function EntityPane({
  title,
  onAddClick,
  showFilter = true,
  filterPlaceholder = 'Filter...',
  filterValue,
  onFilterChange,
  children,
  titleClassName,
}: EntityPaneProps) {
  const hasHeader = title != null || onAddClick != null

  return (
    <>
      {hasHeader && (
        <div className='flex items-center justify-between p-4 border-b border-border/40'>
          {title != null && <span className={titleClassName ?? defaultTitleClass}>{title}</span>}
          {onAddClick != null && (
            <Button
              variant='ghost'
              size='icon'
              className='h-6 w-6'
              onClick={onAddClick}
              aria-label='Add'>
              <Plus className='h-4 w-4' />
            </Button>
          )}
        </div>
      )}
      <div className='p-2 space-y-1'>
        {showFilter && (
          <div className='px-2 py-1.5 mb-2'>
            <Input
              type='search'
              placeholder={filterPlaceholder}
              value={filterValue}
              onChange={(e) => onFilterChange?.(e.target.value)}
              className='h-9'
            />
          </div>
        )}
        {children}
      </div>
    </>
  )
}
