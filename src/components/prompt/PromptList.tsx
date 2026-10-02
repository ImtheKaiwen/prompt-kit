import React from 'react'
import { Plus, MessageSquarePlus } from 'lucide-react'
import { Prompt } from '../../types/prompt'
import { PromptCard } from './PromptCard'
import { Button } from '../common/Button'

interface PromptListProps {
  prompts: Prompt[]
  selectedIndex?: number | null
  isMultiSelectMode?: boolean
  selectedPromptIds?: string[]
  onToggleSelect?: (prompt: Prompt) => void
  onNewPrompt: () => void
  onEditPrompt: (prompt: Prompt) => void
  onDeletePrompt: (prompt: Prompt) => void
  onRequestFillVariables?: (prompt: Prompt, variables: string[]) => void
}

export const PromptList: React.FC<PromptListProps> = ({
  prompts,
  selectedIndex,
  isMultiSelectMode,
  selectedPromptIds = [],
  onToggleSelect,
  onNewPrompt,
  onEditPrompt,
  onDeletePrompt,
  onRequestFillVariables,
}) => {
  if (prompts.length === 0) {
    return (
      <div className="flex-1 h-full flex flex-col items-center justify-center p-8 text-center select-none">
        <div className="w-12 h-12 rounded-full bg-surface border border-border flex items-center justify-center text-text-muted mb-3">
          <MessageSquarePlus className="w-5 h-5 stroke-[1.5]" />
        </div>
        <h3 className="text-base font-semibold text-text-primary tracking-tight mb-1">
          No prompts found
        </h3>
        <p className="text-xs text-text-secondary max-w-sm mb-4 leading-relaxed">
          Create a prompt for this project or adjust your search filter to see more.
        </p>
        <Button onClick={onNewPrompt} variant="primary" size="md">
          <Plus className="w-3.5 h-3.5 mr-1" />
          Create Prompt
        </Button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4">
      {prompts.map((prompt, index) => {
        const orderIdx = selectedPromptIds.indexOf(prompt.id)
        const selectionOrder = orderIdx !== -1 ? orderIdx + 1 : undefined

        return (
          <PromptCard
            key={prompt.id}
            prompt={prompt}
            isSelected={selectedIndex === index}
            isMultiSelectMode={isMultiSelectMode}
            selectionOrder={selectionOrder}
            onToggleSelect={onToggleSelect}
            onEdit={onEditPrompt}
            onDelete={onDeletePrompt}
            onRequestFillVariables={onRequestFillVariables}
          />
        )
      })}
    </div>
  )
}
