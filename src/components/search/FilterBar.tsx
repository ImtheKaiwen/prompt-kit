import React from 'react'
import { useUIStore } from '../../stores/uiStore'
import { cn } from '../../lib/utils'

const FILTERS = ['All', 'Pinned', 'Favorites', 'Recent', 'Coding', 'Design', 'Debug']

export const FilterBar: React.FC = () => {
  const { activeFilter, setActiveFilter } = useUIStore()

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none select-none">
      {FILTERS.map((filter) => {
        const isActive = activeFilter === filter
        return (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={cn(
              'px-2.5 py-1 rounded-full text-xs transition-colors cursor-pointer border',
              isActive
                ? 'bg-accent text-background font-medium border-accent'
                : 'bg-surface hover:bg-surface-hover text-text-secondary border-border'
            )}
          >
            {filter}
          </button>
        )
      })}
    </div>
  )
}
