import React, { useState, useMemo } from 'react'
import { Copy, Check, Star, Pin, Trash2, Edit3, Variable, FileText, FolderOpen, FileDown } from 'lucide-react'
import { Prompt } from '../../types/prompt'
import { clipboard } from '../../services/clipboard'
import { usePromptStore } from '../../stores/promptStore'
import { useProjectStore } from '../../stores/projectStore'
import { extractVariables } from '../../lib/variables'
import { cn } from '../../lib/utils'

interface PromptCardProps {
  prompt: Prompt
  isSelected?: boolean
  isMultiSelectMode?: boolean
  selectionOrder?: number
  onToggleSelect?: (prompt: Prompt) => void
  onEdit: (prompt: Prompt) => void
  onDelete: (prompt: Prompt) => void
  onRequestFillVariables?: (prompt: Prompt, variables: string[]) => void
}

export const PromptCard: React.FC<PromptCardProps> = ({
  prompt,
  isSelected,
  isMultiSelectMode,
  selectionOrder,
  onToggleSelect,
  onEdit,
  onDelete,
  onRequestFillVariables,
}) => {
  const [copied, setCopied] = useState(false)
  const [savedMd, setSavedMd] = useState(false)
  const { toggleFavorite, togglePin, markAsUsed } = usePromptStore()
  const { projects } = useProjectStore()

  const variables = useMemo(() => extractVariables(prompt.content), [prompt.content])

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    // If prompt has variables, open fill modal first
    if (variables.length > 0 && onRequestFillVariables) {
      onRequestFillVariables(prompt, variables)
      return
    }

    const success = await clipboard.writeText(prompt.content)
    if (success) {
      setCopied(true)
      await markAsUsed(prompt.id)
      setTimeout(() => setCopied(false), 1500)
    }
  }

  const handleDragStart = async (e: React.DragEvent) => {
    e.stopPropagation()
    e.preventDefault()
    if (!window.electronAPI?.io) return
    const project = projects.find((p) => p.id === prompt.projectId)
    const projectName = project?.name || 'General'
    const res = await window.electronAPI.io.savePromptMarkdown(prompt, projectName)
    if (res.success && res.filePath) {
      window.electronAPI.io.startDrag(res.filePath)
    }
  }

  const handleSaveMarkdown = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!window.electronAPI?.io) return
    const project = projects.find((p) => p.id === prompt.projectId)
    const projectName = project?.name || 'General'
    const res = await window.electronAPI.io.savePromptMarkdown(prompt, projectName)
    if (res.success) {
      setSavedMd(true)
      setTimeout(() => setSavedMd(false), 1500)
    }
  }

  const handleShowInFolder = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!window.electronAPI?.io) return
    const project = projects.find((p) => p.id === prompt.projectId)
    const projectName = project?.name || 'General'
    const res = await window.electronAPI.io.savePromptMarkdown(prompt, projectName)
    if (res.success && res.filePath) {
      window.electronAPI.io.showPromptInFolder(res.filePath)
    }
  }

  return (
    <div
      data-prompt-id={prompt.id}
      draggable={!isMultiSelectMode}
      onDragStart={(e) => {
        e.dataTransfer.setData('application/prompt-sidecar-id', prompt.id)
        e.dataTransfer.effectAllowed = 'move'
      }}
      onClick={() => {
        if (isMultiSelectMode && onToggleSelect) {
          onToggleSelect(prompt)
        }
      }}
      className={cn(
        'group relative bg-surface hover:bg-surface-hover/60 border rounded-card p-4 transition-all flex flex-col justify-between select-none cursor-grab active:cursor-grabbing',
        isMultiSelectMode && 'cursor-pointer',
        selectionOrder
          ? 'border-accent ring-1 ring-accent bg-surface-hover/80 shadow-xs'
          : isSelected
          ? 'border-accent ring-1 ring-accent bg-surface-hover/80 shadow-xs'
          : 'border-border hover:border-border-strong'
      )}
    >
      <div>
        {/* Card Header: Title, Pin, Star, Actions */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            {isMultiSelectMode && (
              <div className="shrink-0 mr-1 flex items-center">
                {selectionOrder ? (
                  <span className="w-5 h-5 rounded-full bg-accent text-background font-mono text-[11px] font-bold flex items-center justify-center shadow-xs">
                    {selectionOrder}
                  </span>
                ) : (
                  <span className="w-5 h-5 rounded-full border-2 border-border group-hover:border-text-muted flex items-center justify-center transition-colors" />
                )}
              </div>
            )}
            {prompt.isPinned && (
              <Pin className="w-3.5 h-3.5 text-text-primary fill-current shrink-0 -rotate-45" />
            )}
            <h3 className="font-semibold text-text-primary text-sm tracking-tight truncate">
              {prompt.title}
            </h3>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {/* Hover actions */}
            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5 mr-1">
              <button
                type="button"
                onClick={handleShowInFolder}
                title="Klasörde Göster (Explorer)"
                className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-background transition-colors cursor-pointer"
              >
                <FolderOpen className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={handleSaveMarkdown}
                title="Markdown Olarak Kaydet (.md)"
                className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-background transition-colors cursor-pointer"
              >
                <FileDown className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => togglePin(prompt.id)}
                title={prompt.isPinned ? 'Unpin' : 'Pin'}
                className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-background transition-colors cursor-pointer"
              >
                <Pin className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => onEdit(prompt)}
                title="Edit"
                className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-background transition-colors cursor-pointer"
              >
                <Edit3 className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(prompt)}
                title="Delete"
                className="p-1 rounded text-text-muted hover:text-red-500 hover:bg-background transition-colors cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>

            {/* Favorite Star */}
            <button
              type="button"
              onClick={() => toggleFavorite(prompt.id)}
              className="p-1 text-text-muted hover:text-text-primary transition-colors cursor-pointer"
              title={prompt.isFavorite ? 'Remove favorite' : 'Add to favorite'}
            >
              <Star
                className={cn(
                  'w-3.5 h-3.5',
                  prompt.isFavorite
                    ? 'fill-text-primary text-text-primary'
                    : 'stroke-current'
                )}
              />
            </button>
          </div>
        </div>

        {/* Content with high readability */}
        <p className="text-text-secondary text-xs sm:text-sm leading-relaxed line-clamp-4 whitespace-pre-wrap select-text mb-4 font-normal">
          {prompt.content}
        </p>
      </div>

      {/* Card Footer: Category, Variables badge & Actions */}
      <div className="flex items-center justify-between pt-2 border-t border-border/60 gap-2">
        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
          {prompt.category && (
            <span className="text-[11px] px-2 py-0.5 rounded bg-background border border-border text-text-muted font-medium truncate max-w-[120px]">
              {prompt.category}
            </span>
          )}
          {variables.length > 0 && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-background border border-border text-text-secondary font-mono flex items-center gap-1 shrink-0">
              <Variable className="w-2.5 h-2.5" />
              {variables.length} {variables.length === 1 ? 'var' : 'vars'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Native Drag & Drop .md file into IDE / Explorer */}
          <div
            draggable
            onDragStart={handleDragStart}
            onClick={handleSaveMarkdown}
            title="IDE veya Proje Klasörüne Sürükle (.md) / Tıkla ve Kaydet"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-background hover:bg-surface text-text-secondary hover:text-text-primary border border-border hover:border-accent/40 cursor-grab active:cursor-grabbing transition-all select-none shadow-2xs group/drag"
          >
            <FileText className="w-3 h-3 text-accent group-hover/drag:scale-110 transition-transform" />
            <span className="font-mono text-[10px] text-text-muted group-hover/drag:text-text-primary">
              {savedMd ? 'Kaydedildi ✓' : '.md Sürükle'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer border',
              copied
                ? 'bg-accent text-background border-accent'
                : 'bg-background hover:bg-surface text-text-primary border-border hover:border-border-strong'
            )}
          >
            {copied ? (
              <>
                <Check className="w-3 h-3" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 text-text-secondary" />
                <span>{variables.length > 0 ? 'Fill & Copy' : 'Copy'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
