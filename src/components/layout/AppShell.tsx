import React, { useEffect, useMemo, useState, useRef } from 'react'
import { Plus, RefreshCw, Sparkles, Check, FolderOpen, FileText, FolderArchive } from 'lucide-react'
import { TopBar } from './TopBar'
import { Sidebar } from './Sidebar'
import { SearchInput } from '../search/SearchInput'
import { FilterBar } from '../search/FilterBar'
import { PromptList } from '../prompt/PromptList'
import { Button } from '../common/Button'
import { ConfirmModal } from '../common/ConfirmModal'
import { ProjectModal } from '../project/ProjectModal'
import { PromptEditorModal } from '../prompt/PromptEditorModal'
import { VariableFillModal } from '../prompt/VariableFillModal'
import { UpdateModal } from '../common/UpdateModal'
import { DropZoneOverlay } from '../common/DropZoneOverlay'
import { MergeActionBar } from '../prompt/MergeActionBar'
import { ImportExportSection } from '../settings/ImportExportSection'
import { parseMarkdownPrompt } from '../../lib/markdownHelper'
import { useProjectStore } from '../../stores/projectStore'
import { usePromptStore } from '../../stores/promptStore'
import { useUIStore } from '../../stores/uiStore'
import { Project } from '../../types/project'
import { Prompt, CreatePromptInput, UpdatePromptInput } from '../../types/prompt'
import { extractVariables } from '../../lib/variables'
import { clipboard } from '../../services/clipboard'
import logoBlack from '../../public/logo/prompt-sidecar-logo-black-transparent.png'
import logoWhite from '../../public/logo/prompt-sidecar-logo-white-transparent.png'

export const AppShell: React.FC = () => {
  const {
    initUI,
    searchQuery,
    setSearchQuery,
    activeFilter,
    compactMode,
    alwaysOnTop,
    setAlwaysOnTop,
    launchAtStartup,
    setLaunchAtStartup,
    updateInfo,
    isCheckingUpdate,
    checkForUpdates,
    downloadUpdate,
    installUpdate,
    markdownPath,
    selectMarkdownFolder,
    openMarkdownFolder,
    syncAllPromptsMarkdown,
    isSyncingMarkdown,
  } = useUIStore()

  const {
    projects,
    activeProjectId,
    setActiveProjectId,
    loadProjects,
    createProject,
    updateProject,
    deleteProject,
  } = useProjectStore()

  const {
    prompts,
    loadPrompts,
    createPrompt,
    updatePrompt,
    deletePrompt,
    deletePromptsByProject,
    markAsUsed,
  } = usePromptStore()

  const searchInputRef = useRef<HTMLInputElement | null>(null)

  // Keyboard navigation & copy feedback state
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null)
  const [markdownSyncMsg, setMarkdownSyncMsg] = useState<string | null>(null)

  // Multi-select & Merge state
  const [isMultiSelectMode, setIsMultiSelectMode] = useState(false)
  const [selectedPromptIds, setSelectedPromptIds] = useState<string[]>([])

  // Drag & Drop .md files onto window state
  const [isDraggingFiles, setIsDraggingFiles] = useState(false)

  const handleToggleSelectPrompt = (prompt: Prompt) => {
    setSelectedPromptIds((prev) => {
      if (prev.includes(prompt.id)) {
        return prev.filter((id) => id !== prompt.id)
      }
      return [...prev, prompt.id]
    })
  }

  const selectedPrompts = useMemo(() => {
    return selectedPromptIds
      .map((id) => prompts.find((p) => p.id === id))
      .filter(Boolean) as Prompt[]
  }, [selectedPromptIds, prompts])

  // Drag and drop .md files into app
  const handleDragOverWindow = (e: React.DragEvent) => {
    if (e.dataTransfer.types.includes('Files')) {
      e.preventDefault()
      e.stopPropagation()
      setIsDraggingFiles(true)
    }
  }

  const handleDragLeaveWindow = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!e.relatedTarget || (e.relatedTarget as HTMLElement).nodeName === 'HTML') {
      setIsDraggingFiles(false)
    }
  }

  const handleDropFilesOnWindow = async (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDraggingFiles(false)

    const files = Array.from(e.dataTransfer.files)
    const mdFiles = files.filter(
      (f) =>
        f.name.endsWith('.md') ||
        f.name.endsWith('.markdown') ||
        f.name.endsWith('.txt')
    )

    if (mdFiles.length === 0) return

    let importedCount = 0
    const targetProjectId = activeProjectId || projects[0]?.id || 'proj_default_kaiwen'

    for (const file of mdFiles) {
      try {
        let content = ''
        if (typeof file.text === 'function') {
          content = await file.text()
        } else if ((file as any).path && window.electronAPI?.io?.readTextFile) {
          const res = await window.electronAPI.io.readTextFile((file as any).path)
          if (res.success && res.content) content = res.content
        }

        if (content) {
          const parsed = parseMarkdownPrompt(file.name, content)
          await createPrompt({
            title: parsed.title,
            content: parsed.content,
            category: parsed.category,
            projectId: targetProjectId,
            isFavorite: false,
            isPinned: false,
          })
          importedCount++
        }
      } catch (err) {
        console.error('Failed to import dropped file:', file.name, err)
      }
    }

    if (importedCount > 0) {
      triggerCopyNotification(`${importedCount} Markdown prompt eklendi!`)
    }
  }

  // Open existing project folder from disk & auto-scan markdown files
  const handleOpenProjectFolder = async () => {
    if (!window.electronAPI?.io?.selectProjectFolder) return
    const res = await window.electronAPI.io.selectProjectFolder()
    if (res.canceled || !res.folderPath) return

    const folderName = res.folderName || 'Proje'
    const folderPath = res.folderPath

    // Check if project with this folderPath already exists
    let targetProject = projects.find((p) => p.folderPath === folderPath)
    if (!targetProject) {
      targetProject = await createProject({
        name: folderName,
        description: folderPath,
        folderPath: folderPath,
      })
    } else {
      setActiveProjectId(targetProject.id)
    }

    // Scan for markdown files
    if (window.electronAPI.io.scanProjectFolderMarkdown) {
      const scanRes = await window.electronAPI.io.scanProjectFolderMarkdown(folderPath)
      if (scanRes.success && scanRes.files.length > 0) {
        let imported = 0
        const existingTitles = new Set(
          prompts
            .filter((p) => p.projectId === targetProject?.id)
            .map((p) => p.title.toLowerCase())
        )

        for (const file of scanRes.files) {
          const parsed = parseMarkdownPrompt(file.fileName, file.content)
          if (!existingTitles.has(parsed.title.toLowerCase())) {
            await createPrompt({
              title: parsed.title,
              content: parsed.content,
              category: parsed.category || 'Docs',
              projectId: targetProject.id,
              isFavorite: false,
              isPinned: false,
            })
            existingTitles.add(parsed.title.toLowerCase())
            imported++
          }
        }

        triggerCopyNotification(
          `"${folderName}" klasöründen ${imported > 0 ? imported : scanRes.files.length} markdown dosyası yüklendi!`
        )
      } else {
        triggerCopyNotification(`"${folderName}" projesi açıldı (Markdown bulunamadı)`)
      }
    }
  }

  // Move project markdown files into docs/
  const handleMoveToDocs = async () => {
    if (!activeProject?.folderPath || !window.electronAPI?.io?.moveProjectMarkdownToDocs) return

    const res = await window.electronAPI.io.moveProjectMarkdownToDocs(activeProject.folderPath)
    if (res.success) {
      triggerCopyNotification(`${res.movedCount} dosya docs/ klasörüne taşındı!`)
    } else if (res.error) {
      triggerCopyNotification(`Hata: ${res.error}`)
    }
  }

  // Modal States
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null)

  const [isPromptModalOpen, setIsPromptModalOpen] = useState(false)
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null)
  const [promptToDelete, setPromptToDelete] = useState<Prompt | null>(null)

  // Variable modal state
  const [variablePrompt, setVariablePrompt] = useState<Prompt | null>(null)
  const [activeVariables, setActiveVariables] = useState<string[]>([])

  const [showSettingsModal, setShowSettingsModal] = useState(false)

  // Initialize UI & load persisted data
  useEffect(() => {
    let cleanupUI: (() => void) | undefined

    initUI().then((cleanup) => {
      cleanupUI = cleanup
    })

    loadProjects()
    loadPrompts()

    // Global IPC focus search listener
    let cleanupFocusSearch: (() => void) | undefined
    if (window.electronAPI?.window) {
      cleanupFocusSearch = window.electronAPI.window.onFocusSearch(() => {
        searchInputRef.current?.focus()
        searchInputRef.current?.select()
      })
    }

    return () => {
      cleanupUI?.()
      cleanupFocusSearch?.()
    }
  }, [initUI, loadProjects, loadPrompts])

  // Active Project
  const activeProject = useMemo(() => {
    return projects.find((p) => p.id === activeProjectId) ?? projects[0]
  }, [projects, activeProjectId])

  // Filtered & Sorted Prompts
  const displayedPrompts = useMemo(() => {
    if (!activeProject) return []

    // 1. Filter by active project
    let result = prompts.filter((p) => p.projectId === activeProject.id)

    // 2. Filter by search query
    const query = searchQuery.trim().toLowerCase()
    if (query) {
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.content.toLowerCase().includes(query) ||
          p.category?.toLowerCase().includes(query)
      )
    }

    // 3. Filter by activeFilter chip
    if (activeFilter === 'Pinned') {
      result = result.filter((p) => p.isPinned)
    } else if (activeFilter === 'Favorites') {
      result = result.filter((p) => p.isFavorite)
    } else if (activeFilter === 'Recent') {
      result = result.filter((p) => Boolean(p.lastUsedAt))
    } else if (activeFilter !== 'All') {
      result = result.filter((p) => p.category === activeFilter)
    }

    // 4. Sort: Pinned first, then by lastUsedAt / updatedAt descending
    return [...result].sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1
      if (!a.isPinned && b.isPinned) return 1

      if (activeFilter === 'Recent') {
        const timeA = a.lastUsedAt ? new Date(a.lastUsedAt).getTime() : 0
        const timeB = b.lastUsedAt ? new Date(b.lastUsedAt).getTime() : 0
        return timeB - timeA
      }

      const dateA = new Date(a.updatedAt || a.createdAt).getTime()
      const dateB = new Date(b.updatedAt || b.createdAt).getTime()
      return dateB - dateA
    })
  }, [prompts, activeProject, searchQuery, activeFilter])

  // Reset selectedIndex when filter/search changes
  useEffect(() => {
    setSelectedIndex(null)
  }, [searchQuery, activeFilter, activeProjectId])

  // Scroll selected card into view
  useEffect(() => {
    if (selectedIndex !== null && displayedPrompts[selectedIndex]) {
      const el = document.querySelector(`[data-prompt-id="${displayedPrompts[selectedIndex].id}"]`)
      if (el) {
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      }
    }
  }, [selectedIndex, displayedPrompts])

  // Visual feedback notification helper
  const triggerCopyNotification = (titleOrMsg: string) => {
    const msg =
      titleOrMsg.startsWith('Copied') ||
      titleOrMsg.includes('eklendi') ||
      titleOrMsg.includes('taşındı') ||
      titleOrMsg.includes('yüklendi') ||
      titleOrMsg.includes('açıldı') ||
      titleOrMsg.includes('Hata') ||
      titleOrMsg.includes('!')
        ? titleOrMsg
        : `Copied "${titleOrMsg}" to clipboard!`
    setCopyFeedback(msg)
    setTimeout(() => {
      setCopyFeedback(null)
    }, 2000)
  }

  // Full Keyboard navigation (ArrowDown, ArrowUp, Enter, Ctrl+K, Ctrl+N, ESC)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCtrlOrCmd = e.ctrlKey || e.metaKey

      // Ctrl/Cmd + K -> Focus Search
      if (isCtrlOrCmd && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchInputRef.current?.focus()
        searchInputRef.current?.select()
        return
      }

      // Ctrl/Cmd + N -> New Prompt
      if (isCtrlOrCmd && e.key.toLowerCase() === 'n') {
        e.preventDefault()
        setEditingPrompt(null)
        setIsPromptModalOpen(true)
        return
      }

      // Arrow Down
      if (e.key === 'ArrowDown') {
        if (displayedPrompts.length === 0) return
        e.preventDefault()
        setSelectedIndex((prev) => {
          if (prev === null) return 0
          return Math.min(prev + 1, displayedPrompts.length - 1)
        })
        return
      }

      // Arrow Up
      if (e.key === 'ArrowUp') {
        if (displayedPrompts.length === 0) return
        e.preventDefault()
        setSelectedIndex((prev) => {
          if (prev === null || prev <= 0) return 0
          return prev - 1
        })
        return
      }

      // Enter -> Copy selected prompt with visual feedback
      if (e.key === 'Enter') {
        const activeTag = (document.activeElement?.tagName || '').toLowerCase()
        if (activeTag === 'textarea' || activeTag === 'button') return

        if (selectedIndex !== null && displayedPrompts[selectedIndex]) {
          e.preventDefault()
          const target = displayedPrompts[selectedIndex]
          const vars = extractVariables(target.content)

          if (vars.length > 0) {
            setVariablePrompt(target)
            setActiveVariables(vars)
          } else {
            clipboard.writeText(target.content).then(() => {
              markAsUsed(target.id)
              triggerCopyNotification(target.title)
            })
          }
        }
        return
      }

      // ESC -> Clear search / selection
      if (e.key === 'Escape') {
        if (selectedIndex !== null) {
          setSelectedIndex(null)
          return
        }
        if (document.activeElement === searchInputRef.current && searchQuery) {
          e.preventDefault()
          setSearchQuery('')
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [displayedPrompts, selectedIndex, searchQuery, setSearchQuery, markAsUsed])

  // Project Handlers
  const handleSaveProject = async (name: string, description?: string) => {
    if (editingProject) {
      await updateProject(editingProject.id, { name, description })
    } else {
      await createProject({ name, description })
    }
  }

  const handleConfirmDeleteProject = async () => {
    if (!projectToDelete) return
    await deletePromptsByProject(projectToDelete.id)
    await deleteProject(projectToDelete.id)
    setProjectToDelete(null)
  }

  // Prompt Handlers
  const handleSavePrompt = async (data: CreatePromptInput | UpdatePromptInput) => {
    if (editingPrompt) {
      await updatePrompt(editingPrompt.id, data as UpdatePromptInput)
    } else {
      await createPrompt(data as CreatePromptInput)
    }
  }

  const handleConfirmDeletePrompt = async () => {
    if (!promptToDelete) return
    await deletePrompt(promptToDelete.id)
    setPromptToDelete(null)
  }

  const handleRequestFillVariables = (prompt: Prompt, vars: string[]) => {
    setVariablePrompt(prompt)
    setActiveVariables(vars)
  }

  const handleCopyProcessed = (filledContent: string) => {
    if (variablePrompt) {
      clipboard.writeText(filledContent).then(() => {
        markAsUsed(variablePrompt.id)
        triggerCopyNotification(variablePrompt.title)
      })
    }
  }

  const handleMovePromptToProject = async (promptId: string, targetProjectId: string) => {
    const targetProject = projects.find((p) => p.id === targetProjectId)
    const prompt = prompts.find((p) => p.id === promptId)
    if (!prompt || !targetProject) return
    if (prompt.projectId === targetProjectId) return

    await updatePrompt(promptId, { projectId: targetProjectId })
    triggerCopyNotification(`"${prompt.title}" -> "${targetProject.name}" projesine taşındı!`)
  }

  return (
    <div
      onDragOver={handleDragOverWindow}
      onDragLeave={handleDragLeaveWindow}
      onDrop={handleDropFilesOnWindow}
      className="flex flex-col h-screen w-screen overflow-hidden bg-background text-text-primary"
    >
      {/* Frameless Top Bar */}
      <TopBar />

      {/* Main Container */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Sidebar */}
        {!compactMode && (
          <Sidebar
            onOpenSettings={() => setShowSettingsModal(true)}
            onNewProject={() => {
              setEditingProject(null)
              setIsProjectModalOpen(true)
            }}
            onOpenProjectFolder={handleOpenProjectFolder}
            onEditProject={(project) => {
              setEditingProject(project)
              setIsProjectModalOpen(true)
            }}
            onDeleteProject={(project) => {
              setProjectToDelete(project)
            }}
            onMovePromptToProject={handleMovePromptToProject}
          />
        )}

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col min-w-0 bg-background overflow-hidden relative">
          {/* Main Top Header */}
          <div className="p-3 sm:p-4 pb-2 border-b border-border/80 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-wrap">
                <div className="flex items-baseline gap-2 min-w-0">
                  <h1 className="text-base sm:text-lg font-semibold text-text-primary tracking-tight truncate">
                    {activeProject ? activeProject.name : 'All Projects'}
                  </h1>
                  <span className="text-xs text-text-muted shrink-0 font-mono">
                    {displayedPrompts.length}
                  </span>
                </div>

                {activeProject?.folderPath && (
                  <div className="flex items-center gap-1.5 ml-1">
                    <span
                      title={activeProject.folderPath}
                      className="hidden md:inline-flex items-center gap-1 text-[11px] font-mono text-text-muted bg-surface px-2 py-0.5 rounded border border-border max-w-[180px] truncate"
                    >
                      <FolderOpen className="w-3 h-3 text-accent shrink-0" />
                      <span className="truncate">{activeProject.folderPath}</span>
                    </span>

                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={handleMoveToDocs}
                      title="Bu projedeki tüm .md dosyalarını docs/ klasörüne topla ve taşı"
                      className="gap-1.5 cursor-pointer text-xs h-7 px-2.5 bg-surface hover:bg-surface-hover"
                    >
                      <FolderArchive className="w-3.5 h-3.5 text-accent" />
                      <span>docs/'a Taşı</span>
                    </Button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!compactMode && (
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => {
                      setEditingPrompt(null)
                      setIsPromptModalOpen(true)
                    }}
                    disabled={!activeProject}
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    New Prompt
                  </Button>
                )}
                {compactMode && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setEditingPrompt(null)
                      setIsPromptModalOpen(true)
                    }}
                    disabled={!activeProject}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            </div>

            {/* Search Input */}
            <div className="w-full">
              <SearchInput inputRef={searchInputRef} />
            </div>

            {/* Filter Bar */}
            <FilterBar
              isMultiSelectMode={isMultiSelectMode}
              onToggleMultiSelect={() => {
                setIsMultiSelectMode((prev) => !prev)
                setSelectedPromptIds([])
              }}
              selectedCount={selectedPromptIds.length}
            />
          </div>

          {/* Prompt List View */}
          <div className="flex-1 min-h-0 overflow-y-auto">
            <PromptList
              prompts={displayedPrompts}
              selectedIndex={selectedIndex}
              isMultiSelectMode={isMultiSelectMode}
              selectedPromptIds={selectedPromptIds}
              onToggleSelect={handleToggleSelectPrompt}
              onNewPrompt={() => {
                setEditingPrompt(null)
                setIsPromptModalOpen(true)
              }}
              onEditPrompt={(prompt) => {
                setEditingPrompt(prompt)
                setIsPromptModalOpen(true)
              }}
              onDeletePrompt={(prompt) => {
                setPromptToDelete(prompt)
              }}
              onRequestFillVariables={handleRequestFillVariables}
            />
          </div>

          {/* Floating Multi-select Merge Action Bar */}
          {isMultiSelectMode && (
            <MergeActionBar
              selectedPrompts={selectedPrompts}
              activeProject={activeProject}
              onClear={() => setSelectedPromptIds([])}
              onClose={() => {
                setIsMultiSelectMode(false)
                setSelectedPromptIds([])
              }}
            />
          )}

          {/* Floating Copy Feedback Badge */}
          {copyFeedback && !isMultiSelectMode && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50 pointer-events-none animate-in fade-in slide-in-from-bottom-2 duration-150">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-text-primary text-background text-xs font-medium shadow-md">
                <Check className="w-3.5 h-3.5 text-green-400 stroke-[2.5]" />
                <span>{copyFeedback}</span>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Drop Zone Overlay for Drag & Drop .md Files */}
      <DropZoneOverlay isVisible={isDraggingFiles} />

      {/* Project Create/Edit Modal */}
      <ProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        onSave={handleSaveProject}
        project={editingProject}
      />

      {/* Project Delete Confirmation */}
      <ConfirmModal
        isOpen={Boolean(projectToDelete)}
        onClose={() => setProjectToDelete(null)}
        onConfirm={handleConfirmDeleteProject}
        title="Delete project?"
        message="All prompts inside this project will also be permanently deleted. This action cannot be undone."
        confirmText="Delete Project"
      />

      {/* Prompt Create/Edit Modal */}
      <PromptEditorModal
        isOpen={isPromptModalOpen}
        onClose={() => setIsPromptModalOpen(false)}
        onSave={handleSavePrompt}
        prompt={editingPrompt}
        activeProjectId={activeProject ? activeProject.id : 'proj_default'}
      />

      {/* Prompt Delete Confirmation */}
      <ConfirmModal
        isOpen={Boolean(promptToDelete)}
        onClose={() => setPromptToDelete(null)}
        onConfirm={handleConfirmDeletePrompt}
        title="Delete prompt?"
        message="This action cannot be undone. Are you sure you want to permanently delete this prompt?"
        confirmText="Delete"
      />

      {/* Variable Fill Modal */}
      <VariableFillModal
        isOpen={Boolean(variablePrompt)}
        onClose={() => {
          setVariablePrompt(null)
          setActiveVariables([])
        }}
        prompt={variablePrompt}
        variables={activeVariables}
        onCopy={handleCopyProcessed}
      />

      {/* Update Progress & Details Modal */}
      <UpdateModal />

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-surface border border-border rounded-modal p-5 max-w-md w-full space-y-4 shadow-lg text-text-primary animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <div className="flex items-center gap-2">
                <img
                  src={logoBlack}
                  alt="Logo"
                  className="w-4 h-4 object-contain block dark:hidden"
                />
                <img
                  src={logoWhite}
                  alt="Logo"
                  className="w-4 h-4 object-contain hidden dark:block"
                />
                <h3 className="font-semibold text-sm">Settings</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="p-1 rounded text-text-muted hover:text-text-primary text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="text-xs space-y-4">
              {/* Window & Startup section */}
              <div className="space-y-2">
                <span className="font-medium text-text-muted uppercase text-[10px] tracking-wider">
                  Window & Startup
                </span>
                <div className="flex items-center justify-between">
                  <span>Always on top</span>
                  <button
                    type="button"
                    onClick={() => setAlwaysOnTop(!alwaysOnTop)}
                    className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer border transition-colors ${
                      alwaysOnTop
                        ? 'bg-accent text-background border-accent'
                        : 'bg-surface text-text-secondary border-border'
                    }`}
                  >
                    {alwaysOnTop ? 'On' : 'Off'}
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span>Launch at system startup</span>
                  <button
                    type="button"
                    onClick={() => setLaunchAtStartup(!launchAtStartup)}
                    className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer border transition-colors ${
                      launchAtStartup
                        ? 'bg-accent text-background border-accent'
                        : 'bg-surface text-text-secondary border-border'
                    }`}
                  >
                    {launchAtStartup ? 'On' : 'Off'}
                  </button>
                </div>
              </div>

              {/* Automatic Updates Section (No repo input or token required!) */}
              <div className="space-y-2.5 pt-2 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-text-muted uppercase text-[10px] tracking-wider">
                    Application Updates
                  </span>
                  <span className="text-[11px] text-text-muted font-mono">
                    v{updateInfo?.currentVersion ? updateInfo.currentVersion.replace(/^v/, '') : __APP_VERSION__}
                  </span>
                </div>

                <div className="space-y-2 bg-background p-2.5 rounded-lg border border-border">
                  <p className="text-[11px] text-text-secondary">
                    Automatic updates check for new releases when connected to the internet.
                  </p>

                  <div className="flex items-center justify-between pt-1">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => checkForUpdates()}
                      disabled={isCheckingUpdate}
                      className="gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${isCheckingUpdate ? 'animate-spin' : ''}`} />
                      <span>{isCheckingUpdate ? 'Checking...' : 'Check for Updates'}</span>
                    </Button>

                    {updateInfo?.status === 'available' && (
                      <Button
                        type="button"
                        size="sm"
                        variant="primary"
                        onClick={() => downloadUpdate()}
                        className="gap-1 cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>Update {updateInfo.latestVersion}</span>
                      </Button>
                    )}

                    {updateInfo?.status === 'ready' && (
                      <Button
                        type="button"
                        size="sm"
                        variant="primary"
                        onClick={() => installUpdate()}
                        className="gap-1 bg-green-600 hover:bg-green-700 text-white cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                        <span>Restart & Install</span>
                      </Button>
                    )}
                  </div>

                  {updateInfo?.status === 'not-available' && (
                    <p className="text-[11px] text-text-muted">You are running the latest version.</p>
                  )}
                  {updateInfo?.status === 'error' && (
                    <p className="text-[11px] text-red-500">{updateInfo.error}</p>
                  )}
                </div>
              </div>

              {/* Markdown Workspace Section */}
              <div className="space-y-2.5 pt-2 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-text-muted uppercase text-[10px] tracking-wider">
                    Markdown Workspace (.md)
                  </span>
                </div>

                <div className="space-y-2 bg-background p-2.5 rounded-lg border border-border">
                  <p className="text-[11px] text-text-secondary leading-relaxed">
                    Promptlarınız yerel diskte <span className="text-text-primary font-mono text-[10px]">Genel/</span> ve <span className="text-text-primary font-mono text-[10px]">[Proje]/</span> klasörlerinde <span className="text-text-primary font-mono text-[10px]">.md</span> dosyaları olarak saklanır. Kartlardaki sürükleme butonuyla VS Code / Cursor içine doğrudan bırakabilirsiniz.
                  </p>

                  <div className="flex items-center gap-1.5 text-[11px] font-mono bg-surface px-2 py-1.5 rounded border border-border text-text-muted overflow-hidden">
                    <FileText className="w-3.5 h-3.5 shrink-0 text-text-primary" />
                    <span className="truncate" title={markdownPath}>{markdownPath || 'Varsayılan Belgeler Klasörü'}</span>
                  </div>

                  <div className="flex items-center gap-2 pt-1 flex-wrap">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => openMarkdownFolder()}
                      className="gap-1.5 cursor-pointer text-xs"
                    >
                      <FolderOpen className="w-3 h-3" />
                      <span>Klasörü Aç</span>
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => selectMarkdownFolder()}
                      className="gap-1.5 cursor-pointer text-xs"
                    >
                      <span>Değiştir</span>
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={async () => {
                        const count = await syncAllPromptsMarkdown(prompts, projects)
                        setMarkdownSyncMsg(`${count} dosya eşitlendi!`)
                        setTimeout(() => setMarkdownSyncMsg(null), 3000)
                      }}
                      disabled={isSyncingMarkdown}
                      className="gap-1.5 cursor-pointer text-xs ml-auto"
                    >
                      <RefreshCw className={`w-3 h-3 ${isSyncingMarkdown ? 'animate-spin' : ''}`} />
                      <span>{isSyncingMarkdown ? 'Eşitleniyor...' : 'Tümünü Eşitle'}</span>
                    </Button>
                  </div>

                  {markdownSyncMsg && (
                    <p className="text-[11px] text-green-500 font-medium">{markdownSyncMsg}</p>
                  )}
                </div>
              </div>

              {/* Import / Export Section */}
              <div className="pt-2 border-t border-border">
                <ImportExportSection />
              </div>

              {/* Shortcuts hint */}
              <div className="space-y-1.5 pt-2 border-t border-border text-text-secondary text-[11px]">
                <div className="flex items-center justify-between">
                  <span>Global Shortcut</span>
                  <kbd className="font-mono text-[10px] bg-background border border-border px-1.5 py-0.5 rounded text-text-primary">
                    Ctrl + Shift + P
                  </kbd>
                </div>
                <div className="flex items-center justify-between">
                  <span>Navigate Prompts</span>
                  <span className="font-mono text-[10px] text-text-primary">↑ / ↓ + Enter</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Focus Search</span>
                  <kbd className="font-mono text-[10px] bg-background border border-border px-1.5 py-0.5 rounded text-text-primary">
                    Ctrl + K
                  </kbd>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-border">
              <Button size="sm" variant="secondary" onClick={() => setShowSettingsModal(false)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
