import React, { useState } from 'react'
import { Copy, Check, FileDown, X, Layers, Sparkles, ArrowRight } from 'lucide-react'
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

  // Empty state: guide the user
  if (selectedPrompts.length === 0) {
    return (
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-32px)] animate-in fade-in slide-in-from-bottom-3 duration-200">
        <div className="bg-surface/95 backdrop-blur-md border border-border/90 text-text-primary px-4 py-2.5 rounded-full shadow-2xl flex items-center gap-3 text-xs select-none">
          <div className="flex items-center gap-2 text-text-secondary">
            <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
            <Layers className="w-4 h-4 text-accent shrink-0" />
            <span className="font-medium text-text-primary">Çoklu Seçim Modu:</span>
            <span className="text-text-muted hidden sm:inline">
              Promptlara tıklayarak istediğiniz sırayla seçin
            </span>
            <span className="text-text-muted sm:hidden">Sırayla prompt seçin</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-text-muted hover:text-text-primary p-1 rounded-full hover:bg-background/80 transition-colors cursor-pointer ml-1"
            title="Çoklu Seçimi Kapat"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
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
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-auto max-w-[calc(100vw-24px)] sm:max-w-2xl animate-in fade-in slide-in-from-bottom-3 duration-200">
      <div className="bg-surface/95 backdrop-blur-md border border-border text-text-primary p-2.5 sm:p-3 rounded-2xl shadow-2xl flex flex-col gap-2.5 select-none">
        {/* Top bar: Selected sequence pills & clear/close buttons */}
        <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="w-5 h-5 rounded-full bg-accent text-background font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
              {selectedPrompts.length}
            </span>
            <span className="font-semibold text-xs text-text-primary whitespace-nowrap">
              {selectedPrompts.length} Prompt Seçili
            </span>

            {/* Sequence preview chips */}
            <div className="hidden sm:flex items-center gap-1 overflow-x-auto scrollbar-none py-0.5 text-[11px]">
              {selectedPrompts.map((p, idx) => (
                <div key={p.id} className="flex items-center gap-1 shrink-0">
                  <span className="bg-surface-hover border border-border px-1.5 py-0.5 rounded text-text-secondary max-w-[110px] truncate">
                    <span className="font-bold text-accent mr-1">#{idx + 1}</span>
                    {p.title}
                  </span>
                  {idx < selectedPrompts.length - 1 && (
                    <ArrowRight className="w-2.5 h-2.5 text-text-muted shrink-0" />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onClear}
              className="text-text-muted hover:text-text-primary text-[11px] font-medium px-2 py-1 rounded hover:bg-background/80 transition-colors cursor-pointer"
            >
              Temizle
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-text-muted hover:text-text-primary p-1 rounded hover:bg-background/80 transition-colors cursor-pointer"
              title="Kapat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Action buttons row with ample breathing room */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          {/* Main Combine & Copy button */}
          <Button
            size="sm"
            variant="primary"
            onClick={handleMergeCopy}
            className="flex-1 sm:flex-initial gap-2 cursor-pointer text-xs h-8 px-3.5 font-medium shadow-xs"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-green-300 stroke-[2.5]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? 'Kopyalandı!' : 'Sırayla Birleştir & Kopyala'}</span>
          </Button>

          <div className="flex items-center gap-1.5 w-full sm:w-auto justify-end">
            {/* Save combined .md */}
            <Button
              size="sm"
              variant="secondary"
              onClick={handleMergeSave}
              title="Birleşik Markdown dosyasını klasöre kaydet ve göster"
              className="flex-1 sm:flex-initial gap-1.5 cursor-pointer text-xs h-8 px-3"
            >
              <FileDown className="w-3.5 h-3.5 text-text-muted" />
              <span>.md Kaydet</span>
            </Button>

            {/* Drag combined .md directly into editor/folder */}
            <div
              draggable
              onDragStart={handleDragStart}
              title="Birleştirilmiş .md dosyasını doğrudan VS Code veya proje klasörünüze sürükleyip bırakın"
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 h-8 rounded-lg bg-surface hover:bg-surface-hover border border-border hover:border-accent text-text-secondary hover:text-text-primary text-xs font-medium cursor-grab active:cursor-grabbing transition-all shadow-2xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-accent shrink-0" />
              <span>.md Sürükle</span>
            </div>
          </div>
        </div>

        {savedMsg && (
          <div className="text-[11px] text-green-500 font-medium px-1 flex items-center gap-1 animate-in fade-in">
            <Check className="w-3 h-3" />
            <span>{savedMsg}</span>
          </div>
        )}
      </div>
    </div>
  )
}
