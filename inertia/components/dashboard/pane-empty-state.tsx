import type * as React from 'react'

export interface PaneEmptyStateProps {
  /** Icon to show in the circular badge (e.g. Lucide icon element) */
  icon: React.ReactNode
  /** Short heading (e.g. "Select a database") */
  title: string
  /** Supporting description, one or two lines */
  description: string
  /** Optional extra class for the root container */
  className?: string
}

/**
 * Shared empty state for Restora pane layouts when no sidebar item is selected.
 * Used on Databases, Destinations, and Notifiers pages.
 */
export function PaneEmptyState({
  icon,
  title,
  description,
  className,
}: PaneEmptyStateProps) {
  return (
    <div
      className={`flex h-full flex-col items-center justify-center space-y-4 ${className ?? ''}`}
      role="status"
      aria-label={title}>
      <div className="rounded-full bg-muted p-4 text-muted-foreground [&>svg]:h-8 [&>svg]:w-8">
        {icon}
      </div>
      <div className="text-center">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}
