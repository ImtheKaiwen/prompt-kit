import React, { useState } from 'react'
import { Copy, Check, FileDown, X, Layers, Sparkles } from 'lucide-react'
import { Button } from '../common/Button'
import { Prompt } from '../../types/prompt'
import { Project } from '../../types/project'
import { combinePrompts } from '../../lib/markdownHelper'
import { clipboard } from '../../services/clipboard'

interface MergeActionBarProps {
  selectedPrompts: Prompt[]
  activeProject?: Project | null
  onClear: () => void
  onClose: () => void
}

export const MergeActionBar: React.FC<MergeActionBarProps> = ({
  selectedPrompts,
  activeProject,
  onClear,
  onClose,
}) => {
  const [copied, setCopied] = useState(false)
  const [savedMsg, setSavedMsg] = useState<string | null>(null)

  if (selectedPrompts.length === 0) {
    return (
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-surface/95 backdrop-blur-md border border-border text-text-primary px-4 py-2.5 rounded-full shadow-lg flex items-center gap-3 text-xs animate-in slide-in-from-bottom-2 duration-150">
        <div className="flex items-center gap-2 text-text-muted">
          <Layers className="w-3.5 h-3.5 text-accent animate-pulse" />
          <span>Birleştirmek istediğiniz promptlara sırayla tıklayın</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-text-muted hover:text-text-primary p-0.5 rounded-full cursor-pointer ml-1"
          title="Çoklu Seçimi Kapat"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    )
  }

  // 1. Merge & Copy to clipboard
  const handleMergeCopy = async () => {
    const combined = combinePrompts(selectedPrompts)
    const success = await clipboard.writeText(combined)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  // 2. Merge & Save as .md file on disk
  const handleMergeSave = async () => {
    if (!window.electronAPI?.io) return
    const projectName = activeProject?.name || 'General'
    const combined = combinePrompts(selectedPrompts)
    const dateStr = new Date().toISOString().slice(0, 10)
    const title = `merged-prompts-${dateStr}-${Date.now().toString().slice(-4)}`

    const res = await window.electronAPI.io.saveCombinedMarkdown(title, combined, projectName)
    if (res.success && res.filePath) {
      window.electronAPI.io.showPromptInFolder(res.filePath)
      setSavedMsg('Klasöre kaydedildi!')
      setTimeout(() => setSavedMsg(null), 2500)
    }
  }

  // 3. Drag combined .md directly into editor/folder
  const handleDragStart = async (e: React.DragEvent) => {
    e.preventDefault()
    if (!window.electronAPI?.io) return
    const projectName = activeProject?.name || 'General'
    const combined = combinePrompts(selectedPrompts)
    const dateStr = new Date().toISOString().slice(0, 10)
    const title = `merged-prompts-${dateStr}`

    const res = await window.electronAPI.io.saveCombinedMarkdown(title, combined, projectName)
    if (res.success && res.filePath) {
      window.electronAPI.io.startDrag(res.filePath)
    }
  }

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-surface/95 backdrop-blur-md border border-border text-text-primary px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-3 text-xs animate-in slide-in-from-bottom-3 duration-200">
      <div className="flex items-center gap-2 pr-2 border-r border-border">
        <span className="w-5 h-5 rounded-full bg-accent text-background font-mono text-[11px] font-bold flex items-center justify-center">
          {selectedPrompts.length}
        </span>
        <span className="font-medium text-text-primary">
          {selectedPrompts.length} Prompt Seçili
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          size="sm"
          variant="primary"
          onClick={handleMergeCopy}
          className="gap-1.5 cursor-pointer text-xs h-7 px-3 font-medium"
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Kopyalandı!' : 'Sırayla Birleştir & Kopyala'}</span>
        </Button>

        <Button
          size="sm"
          variant="secondary"
          onClick={handleMergeSave}
          title="Birleşik Markdown dosyasını klasöre kaydet ve göster"
          className="gap-1.5 cursor-pointer text-xs h-7 px-2.5"
        >
          <FileDown className="w-3 h-3" />
          <span>.md Kaydet</span>
        </Button>

        {/* Drag merged file */}
        <div
          draggable
          onDragStart={handleDragStart}
          title="Birleştirilmiş .md dosyasını doğrudan VS Code veya klasöre sürükleyip bırakın"
          className="flex items-center gap-1 px-2.5 py-1 rounded bg-surface hover:bg-surface-hover border border-border hover:border-accent text-text-secondary hover:text-text-primary text-[11px] cursor-grab active:cursor-grabbing transition-colors"
        >
          <Sparkles className="w-3 h-3 text-accent" />
          <span>.md Sürükle</span>
        </div>

        <button
          type="button"
          onClick={onClear}
          className="text-text-muted hover:text-text-primary text-[11px] px-1.5 py-1 rounded hover:bg-background transition-colors cursor-pointer"
        >
          Temizle
        </button>

        <button
          type="button"
          onClick={onClose}
          className="text-text-muted hover:text-text-primary p-1 rounded hover:bg-background transition-colors cursor-pointer"
          title="Kapat"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {savedMsg && (
        <span className="text-[11px] text-green-500 font-medium animate-in fade-in">
          {savedMsg}
        </span>
      )}
    </div>
  )
}
