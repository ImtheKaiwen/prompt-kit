import React, { useState, useRef } from 'react'
import { Download, Upload, FileText, Check, AlertCircle } from 'lucide-react'
import { Button } from '../common/Button'
import { useProjectStore } from '../../stores/projectStore'
import { usePromptStore } from '../../stores/promptStore'
import { storage } from '../../services/storage'

export const ImportExportSection: React.FC = () => {
  const { projects, activeProjectId, loadProjects } = useProjectStore()
  const { prompts, loadPrompts } = usePromptStore()
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError?: boolean } | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const showStatus = (text: string, isError = false) => {
    setStatusMessage({ text, isError })
    setTimeout(() => setStatusMessage(null), 4000)
  }

  // Browser download fallback helper
  const triggerBrowserDownload = (content: string, fileName: string, contentType: string) => {
    const blob = new Blob([content], { type: contentType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    a.click()
    URL.revokeObjectURL(url)
  }

  // 1. Export entire backup as JSON
  const handleExportJSON = async () => {
    const backupData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      projects,
      prompts,
    }
    const defaultName = `prompt-sidecar-backup-${new Date().toISOString().slice(0, 10)}.json`
    const content = JSON.stringify(backupData, null, 2)

    if (window.electronAPI?.io) {
      try {
        const result = await window.electronAPI.io.exportFile(
          defaultName,
          content,
          [{ name: 'JSON Backup', extensions: ['json'] }]
        )
        if (result.success) {
          showStatus('Backup exported successfully!')
          return
        }
        if (result.error) {
          showStatus(`Export failed: ${result.error}`, true)
          return
        }
      } catch {
        // Fallback to browser download if IPC error
      }
    }

    triggerBrowserDownload(content, defaultName, 'application/json')
    showStatus('Backup downloaded!')
  }

  // 2. Export active project prompts as Markdown
  const handleExportMarkdown = async () => {
    const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0]
    if (!activeProject) {
      showStatus('No project to export', true)
      return
    }

    const projectPrompts = prompts.filter((p) => p.projectId === activeProject.id)
    let md = `# ${activeProject.name} — Prompt Library\n\n`
    if (activeProject.description) {
      md += `> ${activeProject.description}\n\n`
    }
    md += `*Exported on ${new Date().toLocaleDateString()}*\n\n---\n\n`

    for (const p of projectPrompts) {
      md += `## ${p.title}\n\n`
      if (p.category) {
        md += `**Category:** \`${p.category}\`  \n`
      }
      if (p.isPinned) md += `**Pinned:** Yes  \n`
      if (p.isFavorite) md += `**Favorite:** Yes  \n`
      md += `\n\`\`\`\n${p.content}\n\`\`\`\n\n---\n\n`
    }

    const safeProjectName = activeProject.name.toLowerCase().replace(/[^a-z0-9_-]/g, '_')
    const defaultName = `${safeProjectName}-prompts.md`

    if (window.electronAPI?.io) {
      try {
        const result = await window.electronAPI.io.exportFile(
          defaultName,
          md,
          [{ name: 'Markdown Document', extensions: ['md', 'markdown'] }]
        )
        if (result.success) {
          showStatus('Markdown exported successfully!')
          return
        }
        if (result.error) {
          showStatus(`Export failed: ${result.error}`, true)
          return
        }
      } catch {
        // Fallback to browser download
      }
    }

    triggerBrowserDownload(md, defaultName, 'text/markdown')
    showStatus('Markdown downloaded!')
  }

  // Helper to apply imported data
  const processImportContent = async (contentStr: string) => {
    try {
      const data = JSON.parse(contentStr)
      if (!Array.isArray(data.projects) || !Array.isArray(data.prompts)) {
        showStatus('Invalid backup file format', true)
        return
      }

      await storage.set('projects', data.projects)
      await storage.set('prompts', data.prompts)
      if (data.projects.length > 0) {
        await storage.set('activeProjectId', data.projects[0].id)
      }

      await loadProjects()
      await loadPrompts()
      showStatus(`Imported ${data.projects.length} projects & ${data.prompts.length} prompts!`)
    } catch (err) {
      showStatus(`Failed to parse backup: ${String(err)}`, true)
    }
  }

  // 3. Import JSON backup
  const handleImportJSON = async () => {
    if (window.electronAPI?.io) {
      try {
        const result = await window.electronAPI.io.importFile([
          { name: 'JSON Backup', extensions: ['json'] },
        ])
        if (result.success && result.content) {
          await processImportContent(result.content)
          return
        }
        if (result.error) {
          showStatus(`Import failed: ${result.error}`, true)
          return
        }
      } catch {
        // Fallback to browser file picker
      }
    }

    // Fallback file input
    fileInputRef.current?.click()
  }

  const handleBrowserFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = async (event) => {
      const content = event.target?.result as string
      if (content) {
        await processImportContent(content)
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="space-y-3">
      {/* Hidden file input for fallback */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleBrowserFileChange}
        className="hidden"
      />

      <div className="flex items-center justify-between">
        <span className="font-medium text-text-muted uppercase text-[10px] tracking-wider">
          Backup & Data
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={handleExportJSON}
          className="justify-start gap-2 h-9 text-xs cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export All (JSON)</span>
        </Button>

        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={handleExportMarkdown}
          className="justify-start gap-2 h-9 text-xs cursor-pointer"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Export Project (.md)</span>
        </Button>

        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={handleImportJSON}
          className="justify-start gap-2 h-9 text-xs sm:col-span-2 cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Import Backup (JSON)</span>
        </Button>
      </div>

      {statusMessage && (
        <div
          className={`flex items-center gap-1.5 p-2 rounded text-[11px] ${
            statusMessage.isError
              ? 'bg-red-500/10 text-red-500 border border-red-500/20'
              : 'bg-surface text-text-primary border border-border'
          }`}
        >
          {statusMessage.isError ? (
            <AlertCircle className="w-3 h-3 shrink-0" />
          ) : (
            <Check className="w-3 h-3 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}
    </div>
  )
}
