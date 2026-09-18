import React, { useState } from 'react'
import { Folder, Plus, Settings, Sparkles, MoreVertical, Edit2, Trash2 } from 'lucide-react'
import { useProjectStore } from '../../stores/projectStore'
import { Project } from '../../types/project'
import { cn } from '../../lib/utils'

import logoBlack from '../../public/logo/prompt-sidecar-logo-black-transparent.png'
import logoWhite from '../../public/logo/prompt-sidecar-logo-white-transparent.png'

interface SidebarProps {
  onOpenSettings: () => void
  onNewProject: () => void
  onEditProject: (project: Project) => void
  onDeleteProject: (project: Project) => void
}

export const Sidebar: React.FC<SidebarProps> = ({
  onOpenSettings,
  onNewProject,
  onEditProject,
  onDeleteProject,
}) => {
  const { projects, activeProjectId, setActiveProjectId } = useProjectStore()
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)

  return (
    <aside className="w-[230px] h-full bg-surface border-r border-border flex flex-col justify-between shrink-0 select-none text-xs">
      <div className="flex flex-col flex-1 min-h-0 overflow-y-auto p-2">
        {/* App Identity Banner per Section 16 */}
        <div className="px-2.5 py-3 flex items-center gap-2 border-b border-border/70 mb-2">
          <img
            src={logoBlack}
            alt="Logo"
            className="w-5 h-5 object-contain block dark:hidden"
          />
          <img
            src={logoWhite}
            alt="Logo"
            className="w-5 h-5 object-contain hidden dark:block"
          />
          <div className="flex flex-col">
            <span className="font-semibold text-xs tracking-tight text-text-primary">
              Prompt Sidecar
            </span>
            <span className="text-[10px] text-text-muted">Personal Workspace</span>
          </div>
        </div>

        {/* Section Header */}
        <div className="px-2 py-1.5 flex items-center justify-between text-text-muted font-medium uppercase tracking-wider text-[11px]">
          <span>Projects</span>
          <span className="text-[10px] bg-background px-1.5 py-0.5 rounded border border-border font-mono">
            {projects.length}
          </span>
        </div>

        {/* Projects List */}
        <div className="space-y-0.5 mt-1">
          {projects.map((project) => {
            const isActive = project.id === activeProjectId
            const isMenuOpen = menuOpenId === project.id

            return (
              <div
                key={project.id}
                className="group relative flex items-center"
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveProjectId(project.id)
                    setMenuOpenId(null)
                  }}
                  className={cn(
                    'w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left transition-colors cursor-pointer text-sm pr-7',
                    isActive
                      ? 'bg-background text-text-primary font-medium border border-border shadow-xs'
                      : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary'
                  )}
                >
                  <Folder
                    className={cn(
                      'w-3.5 h-3.5 shrink-0',
                      isActive ? 'text-text-primary' : 'text-text-muted'
                    )}
                  />
                  <span className="truncate">{project.name}</span>
                </button>

                {/* Quick action menu toggle */}
                <div className="absolute right-1 flex items-center">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setMenuOpenId(isMenuOpen ? null : project.id)
                    }}
                    className={cn(
                      'p-1 rounded hover:bg-background text-text-muted hover:text-text-primary transition-opacity cursor-pointer',
                      isMenuOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    )}
                  >
                    <MoreVertical className="w-3 h-3" />
                  </button>

                  {/* Dropdown Menu */}
                  {isMenuOpen && (
                    <div className="absolute right-0 top-6 w-28 bg-surface border border-border rounded-lg shadow-md py-1 z-20">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setMenuOpenId(null)
                          onEditProject(project)
                        }}
                        className="w-full flex items-center gap-1.5 px-2.5 py-1 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-hover text-left cursor-pointer"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setMenuOpenId(null)
                          onDeleteProject(project)
                        }}
                        className="w-full flex items-center gap-1.5 px-2.5 py-1 text-xs text-red-500 hover:bg-surface-hover text-left cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* + New Project Button */}
        <button
          type="button"
          onClick={onNewProject}
          className="mt-2 w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-hover transition-colors text-xs cursor-pointer border border-dashed border-border"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Project</span>
        </button>
      </div>

      {/* Footer / Settings */}
      <div className="p-2 border-t border-border bg-surface/50">
        <button
          type="button"
          onClick={onOpenSettings}
          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors cursor-pointer text-xs"
        >
          <div className="flex items-center gap-2">
            <Settings className="w-3.5 h-3.5 text-text-muted" />
            <span>Settings</span>
          </div>
          <span className="text-[10px] text-text-muted flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5" />
            v0.1
          </span>
        </button>
      </div>
    </aside>
  )
}
