import React from 'react'
import { Layers } from 'lucide-react'
import { useUIStore } from '../../stores/uiStore'
import { cn } from '../../lib/utils'

const FILTERS = ['All', 'Pinned', 'Favorites', 'Recent', 'Coding', 'Design', 'Debug']

interface FilterBarProps {
  isMultiSelectMode?: boolean
  onToggleMultiSelect?: () => void
  selectedCount?: number
}

export const FilterBar: React.FC<FilterBarProps> = ({
  isMultiSelectMode,
  onToggleMultiSelect,
  selectedCount = 0,
}) => {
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
              'px-2.5 py-1 rounded-full text-xs transition-colors cursor-pointer border shrink-0',
              isActive
                ? 'bg-accent text-background font-medium border-accent'
                : 'bg-surface hover:bg-surface-hover text-text-secondary border-border'
            )}
          >
            {filter}
          </button>
        )
      })}

      {onToggleMultiSelect && (
        <button
          type="button"
          onClick={onToggleMultiSelect}
          className={cn(
            'ml-auto shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs transition-colors cursor-pointer border',
            isMultiSelectMode
              ? 'bg-accent text-background font-medium border-accent'
              : 'bg-surface hover:bg-surface-hover text-text-secondary border-border'
          )}
          title="Çoklu Seçim ve Birleştirme Modu"
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Çoklu Seçim</span>
          {selectedCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-background text-text-primary text-[10px] font-bold flex items-center justify-center">
              {selectedCount}
            </span>
          )}
        </button>
      )}
    </div>
  )
}

