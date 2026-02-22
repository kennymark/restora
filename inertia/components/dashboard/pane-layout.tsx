import { DashboardLayout } from '@/components/dashboard/layout'
import { cn } from '@/lib/utils'

interface DashboardPaneLayoutProps {
  /** Optional header above the two panes (e.g. PageHeader). */
  header?: React.ReactNode
  /** Left pane content (e.g. list of databases). Rendered inside a sidebar-styled aside. */
  pane: React.ReactNode
  /** Right pane content. */
  children: React.ReactNode
  /** Optional class for the main content area. */
  contentClassName?: string
}

/**
 * Two-pane dashboard layout: left pane (sidebar-style list) + right content.
 * Uses a clean flex row inside a full-height DashboardLayout.
 */
export function DashboardPaneLayout({
  header,
  pane,
  children,
  contentClassName,
}: DashboardPaneLayoutProps) {
  return (
    <DashboardLayout fullHeight>
      <div className='flex flex-col h-full w-full bg-background'>
        {header != null && (
          <div className='shrink-0 px-4 sm:px-6 py-4 border-b border-border/40'>
            {header}
          </div>
        )}
        <div className='flex flex-1 min-h-0 flex-col lg:flex-row'>
          <aside
            className='flex flex-col w-full lg:w-72 shrink-0 border-b lg:border-b-0 lg:border-r border-border/40 lg:overflow-y-auto'
            style={{ backgroundColor: 'var(--sidebar-background)' }}>
            {pane}
          </aside>
          <div
            className={cn(
              'flex-1 min-w-0 p-4 sm:p-6 lg:overflow-y-auto bg-background',
              contentClassName,
            )}>
            {children}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
