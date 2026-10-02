import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Modal } from '../common/Modal'
import { Button } from '../common/Button'
import { Input } from '../common/Input'
import { Select } from '../common/Select'
import { Prompt, CreatePromptInput, UpdatePromptInput } from '../../types/prompt'
import { useProjectStore } from '../../stores/projectStore'
import { Star, Pin, CheckCircle2, Clock } from 'lucide-react'
import { cn } from '../../lib/utils'

export const CATEGORIES = [
  'Coding',
  'Design',
  'Debug',
  'Review',
  'Testing',
  'Database',
  'Architecture',
  'Documentation',
  'Other',
]

interface PromptEditorModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: CreatePromptInput | UpdatePromptInput) => Promise<void>
  prompt?: Prompt | null
  activeProjectId: string
}

export const PromptEditorModal: React.FC<PromptEditorModalProps> = ({
  isOpen,
  onClose,
  onSave,
  prompt,
  activeProjectId,
}) => {
  const { projects } = useProjectStore()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('Coding')
  const [targetProjectId, setTargetProjectId] = useState(activeProjectId)
  const [isFavorite, setIsFavorite] = useState(false)
  const [isPinned, setIsPinned] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [error, setError] = useState('')

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null)
  const isInitialMount = useRef(true)

  useEffect(() => {
    if (prompt) {
      setTitle(prompt.title)
      setContent(prompt.content)
      setCategory(prompt.category || 'Coding')
      setTargetProjectId(prompt.projectId || activeProjectId)
      setIsFavorite(prompt.isFavorite)
      setIsPinned(prompt.isPinned)
      setSaveStatus('saved')
    } else {
      setTitle('')
      setContent('')
      setCategory('Coding')
      setTargetProjectId(activeProjectId)
      setIsFavorite(false)
      setIsPinned(false)
      setSaveStatus('idle')
    }
    setError('')
    isInitialMount.current = true
  }, [prompt, isOpen, activeProjectId])

  // Autosave for editing existing prompt (Section 14)
  const triggerAutosave = useCallback(() => {
    if (!prompt || !isOpen) return

    const trimmedTitle = title.trim()
    const trimmedContent = content.trim()
    if (!trimmedTitle || !trimmedContent) return

    setSaveStatus('saving')
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)

    debounceTimerRef.current = setTimeout(async () => {
      try {
        await onSave({
          title: trimmedTitle,
          content: trimmedContent,
          category,
          projectId: targetProjectId,
          isFavorite,
          isPinned,
        })
        setSaveStatus('saved')
      } catch {
        setSaveStatus('idle')
      }
    }, 650)
  }, [prompt, isOpen, title, content, category, targetProjectId, isFavorite, isPinned, onSave])

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false
      return
    }
    if (prompt) {
      triggerAutosave()
    }
  }, [title, content, category, targetProjectId, isFavorite, isPinned, prompt, triggerAutosave])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedTitle = title.trim()
    const trimmedContent = content.trim()

    if (!trimmedTitle) {
      setError('Please provide a prompt title.')
      return
    }
    if (!trimmedContent) {
      setError('Prompt content cannot be empty.')
      return
    }

    try {
      setIsSubmitting(true)
      if (prompt) {
        await onSave({
          title: trimmedTitle,
          content: trimmedContent,
          category,
          projectId: targetProjectId,
          isFavorite,
          isPinned,
        })
      } else {
        await onSave({
          projectId: targetProjectId,
          title: trimmedTitle,
          content: trimmedContent,
          category,
          isFavorite,
          isPinned,
        })
      }
      onClose()
    } catch {
      setError('Failed to save prompt.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={prompt ? 'Edit Prompt' : 'New Prompt'}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title, Category & Project Row */}
        <div className="space-y-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-primary">Title *</label>
            <Input
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (error) setError('')
              }}
              placeholder="e.g. Design System Rules, PostgreSQL Migration..."
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-primary">Category</label>
              <Select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-primary">Project</label>
              <Select
                value={targetProjectId}
                onChange={(e) => setTargetProjectId(e.target.value)}
              >
                {projects.map((proj) => (
                  <option key={proj.id} value={proj.id}>
                    {proj.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </div>

        {/* Prompt Content */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-text-primary">Prompt *</label>
            <div className="flex items-center gap-2">
              {prompt && saveStatus === 'saving' && (
                <span className="text-[11px] text-text-muted flex items-center gap-1">
                  <Clock className="w-3 h-3 animate-spin" />
                  Saving...
                </span>
              )}
              {prompt && saveStatus === 'saved' && (
                <span className="text-[11px] text-text-muted flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-text-primary" />
                  Saved
                </span>
              )}
              <span className="text-[11px] text-text-muted font-mono">{content.length} chars</span>
            </div>
          </div>
          <textarea
            value={content}
            onChange={(e) => {
              setContent(e.target.value)
              if (error) setError('')
            }}
            placeholder="Write or paste your prompt instructions here..."
            rows={8}
            className="w-full bg-surface border border-border rounded-lg p-3 text-xs sm:text-sm leading-relaxed text-text-primary placeholder:text-text-muted transition-colors outline-none focus:border-border-strong focus:bg-background font-mono resize-y"
          />
        </div>

        {error && <p className="text-xs text-red-500 font-medium">{error}</p>}

        {/* Options & Actions Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-border">
          {/* Quick flags: Pin, Favorite */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPinned(!isPinned)}
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer',
                isPinned
                  ? 'bg-accent text-background border-accent'
                  : 'bg-surface text-text-secondary border-border hover:text-text-primary'
              )}
            >
              <Pin className="w-3 h-3" />
              <span>Pin</span>
            </button>

            <button
              type="button"
              onClick={() => setIsFavorite(!isFavorite)}
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer',
                isFavorite
                  ? 'bg-accent text-background border-accent'
                  : 'bg-surface text-text-secondary border-border hover:text-text-primary'
              )}
            >
              <Star className="w-3 h-3" />
              <span>Favorite</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Button type="button" size="sm" variant="secondary" onClick={onClose}>
              {prompt ? 'Close' : 'Cancel'}
            </Button>
            <Button type="submit" size="sm" variant="primary" disabled={isSubmitting}>
              {prompt ? 'Save Changes' : 'Create Prompt'}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  )
}
