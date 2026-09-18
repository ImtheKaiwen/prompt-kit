import React from 'react'
import { cn } from '../../lib/utils'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, icon, type = 'text', ...props }, ref) => {
    return (
      <div className="relative flex items-center w-full">
        {icon && (
          <div className="absolute left-2.5 text-text-muted pointer-events-none flex items-center">
            {icon}
          </div>
        )}
        <input
          ref={ref}
          type={type}
          className={cn(
            'w-full bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted transition-colors outline-none focus:border-border-strong focus:bg-background',
            icon ? 'pl-8 pr-3 py-1.5' : 'px-3 py-1.5',
            className
          )}
          {...props}
        />
      </div>
    )
  }
)

Input.displayName = 'Input'
