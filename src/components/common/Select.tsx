import React from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/utils'

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  icon?: React.ReactNode
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, icon, children, ...props }, ref) => {
    return (
      <div className="relative flex items-center w-full group">
        {icon && (
          <div className="absolute left-3 text-text-muted pointer-events-none flex items-center z-10">
            {icon}
          </div>
        )}
        <select
          ref={ref}
          className={cn(
            'w-full h-9 appearance-none bg-surface hover:bg-surface-hover/50 border border-border rounded-lg text-xs text-text-primary transition-all duration-150 outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 cursor-pointer shadow-2xs font-normal [&>option]:bg-surface [&>option]:text-text-primary',
            icon ? 'pl-9 pr-9 py-2' : 'pl-3 pr-9 py-2',
            className
          )}
          {...props}
        >
          {children}
        </select>
        <div className="absolute right-3 pointer-events-none text-text-muted group-hover:text-text-primary transition-colors flex items-center">
          <ChevronDown className="w-3.5 h-3.5 stroke-[2]" />
        </div>
      </div>
    )
  }
)

Select.displayName = 'Select'
