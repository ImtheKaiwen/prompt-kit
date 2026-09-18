import React from 'react'
import { cn } from '../../lib/utils'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline'
  size?: 'sm' | 'md' | 'lg'
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', children, ...props }, ref) => {
    const variants = {
      primary:
        'bg-accent text-background font-medium hover:opacity-90 active:opacity-80 transition-opacity',
      secondary:
        'bg-surface hover:bg-surface-hover text-text-primary border border-border transition-colors',
      ghost:
        'bg-transparent hover:bg-surface-hover text-text-secondary hover:text-text-primary transition-colors',
      outline:
        'bg-transparent border border-border hover:border-border-strong text-text-primary transition-colors',
    }

    const sizes = {
      sm: 'h-7 px-2.5 text-xs rounded-md',
      md: 'h-8 px-3 text-sm rounded-lg',
      lg: 'h-9 px-4 text-sm rounded-lg',
    }

    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center gap-1.5 whitespace-nowrap outline-none disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'
