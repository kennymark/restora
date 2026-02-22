import { TabsList, TabsTrigger, tabsTriggerUnderlineClass } from '@/components/ui/tabs'

export type PaneTab = { value: string; label: string }

interface PaneTabsBarProps {
  tabs: PaneTab[]
}

/** Underline-style tab bar used in Restora pane pages (databases, destinations, notifiers). */
export function PaneTabsBar({ tabs }: PaneTabsBarProps) {
  return (
    <div className="border-b border-border/40">
      <TabsList className="h-9 w-auto bg-transparent p-0">
        {tabs.map(({ value, label }) => (
          <TabsTrigger key={value} value={value} className={tabsTriggerUnderlineClass}>
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
    </div>
  )
}
