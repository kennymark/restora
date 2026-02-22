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
 * On lg, the left pane is fixed (e.g. left-64, w-64) and content has ml-64 so it sits flush.
 * Uses negative margin to cancel container padding so there's no gap between app sidebar and pane.
 */
export function DashboardPaneLayout({
  header,
  pane,
  children,
  contentClassName,
}: DashboardPaneLayoutProps) {
  return (
    <DashboardLayout>
      <div className='flex flex-col min-h-[calc(100vh-5rem)]'>
        {header != null && (
          <div className='shrink-0 px-4 sm:px-6 pb-4'>
            {header}
          </div>
        )}
        <div className='flex flex-1 min-h-0 lg:-ml-4 sm:lg:-ml-6'>
          <aside
            className={cn(
              'flex flex-col w-full border-b border-border bg-sidebar shrink-0',
              'lg:fixed lg:top-16 lg:bottom-0 lg:left-64 lg:w-64 lg:border-b-0 lg:border-r lg:z-10',
              'group-data-[sidebar-collapsed]:lg:!left-16',
            )}
            style={{
              backgroundColor: 'var(--sidebar-background)',
              color: 'var(--sidebar-foreground)',
            }}>
            {pane}
          </aside>
          <div
            className={cn(
              'flex-1 min-w-0 pl-4 sm:pl-6 pr-4 sm:pr-6 pb-4 sm:pb-6 overflow-x-auto',
              'lg:ml-64 lg:w-[calc(100%-16rem)] lg:max-w-[calc(100%-16rem)]',
              'group-data-[sidebar-collapsed]:lg:ml-16 group-data-[sidebar-collapsed]:lg:w-[calc(100%-4rem)] group-data-[sidebar-collapsed]:lg:max-w-[calc(100%-4rem)]',
              contentClassName,
            )}>
            {children}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
