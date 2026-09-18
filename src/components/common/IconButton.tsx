import React from 'react'
import { cn } from '../../lib/utils'

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: 'sm' | 'md' | 'lg'
  variant?: 'ghost' | 'secondary' | 'outline'
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, size = 'md', variant = 'ghost', children, ...props }, ref) => {
    const sizes = {
      sm: 'w-7 h-7 text-xs rounded-md',
      md: 'w-8 h-8 text-sm rounded-lg',
      lg: 'w-9 h-9 text-base rounded-lg',
    }

    const variants = {
      ghost:
        'bg-transparent hover:bg-surface-hover text-text-secondary hover:text-text-primary transition-colors',
      secondary:
        'bg-surface hover:bg-surface-hover text-text-primary border border-border transition-colors',
      outline:
        'bg-transparent border border-border hover:border-border-strong text-text-secondary hover:text-text-primary transition-colors',
    }

    return (
      <button
        ref={ref}
        type="button"
        className={cn(
          'inline-flex items-center justify-center outline-none disabled:opacity-50 disabled:pointer-events-none transition-colors cursor-pointer',
          sizes[size],
          variants[variant],
          className
        )}
        {...props}
      >
        {children}
      </button>
    )
  }
)

IconButton.displayName = 'IconButton'
