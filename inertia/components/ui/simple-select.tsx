'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

export interface SimpleSelectOption {
  value: string
  label: string
}

interface SimpleSelectProps {
  value: string
  options: SimpleSelectOption[]
  placeholder?: string
  onChange: (value: string) => void
  disabled?: boolean
  className?: string
}

/**
 * Simple select: pass value, options, placeholder, and onChange.
 * Renders the same styled dropdown as the full Select component.
 */
export function SimpleSelect({
  value,
  options,
  placeholder = 'Select…',
  onChange,
  disabled,
  className,
}: SimpleSelectProps) {
  const selectedOption = options.find((option) => option.value === value)

  return (
    <Select
      value={value}
      onValueChange={(v) => onChange(v ?? '')}
      disabled={disabled}>
      <SelectTrigger className={cn(className)}>
        <SelectValue placeholder={placeholder}>{selectedOption?.label}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
