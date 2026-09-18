import React from 'react'
import { Search } from 'lucide-react'
import { useUIStore } from '../../stores/uiStore'

interface SearchInputProps {
  inputRef?: React.Ref<HTMLInputElement>
}

export const SearchInput: React.FC<SearchInputProps> = ({ inputRef }) => {
  const { searchQuery, setSearchQuery } = useUIStore()

  const isMac = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform)

  return (
    <div className="relative w-full max-w-sm">
      <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none flex items-center">
        <Search className="w-3.5 h-3.5" />
      </div>
      <input
        ref={inputRef}
        type="text"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search prompts (title, content, category)..."
        className="w-full bg-surface border border-border rounded-lg pl-8 pr-12 py-1.5 text-xs text-text-primary placeholder:text-text-muted outline-none focus:border-border-strong focus:bg-background transition-colors"
      />
      <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
        <kbd className="hidden sm:inline-block text-[10px] text-text-muted bg-background border border-border px-1 py-0.5 rounded font-mono">
          {isMac ? '⌘K' : 'Ctrl+K'}
        </kbd>
      </div>
    </div>
  )
}
