import { create } from 'zustand'
import { Project, CreateProjectInput, UpdateProjectInput } from '../types/project'
import { storage } from '../services/storage'

interface ProjectState {
  projects: Project[]
  activeProjectId: string | null
  isLoading: boolean

  // Actions
  createProject: (input: CreateProjectInput) => Promise<Project>
  updateProject: (id: string, input: UpdateProjectInput) => Promise<void>
  deleteProject: (id: string) => Promise<void>
  setActiveProjectId: (id: string | null) => void
  loadProjects: () => Promise<void>
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  activeProjectId: null,
  isLoading: false,

  createProject: async (input) => {
    const now = new Date().toISOString()
    const newProject: Project = {
      id: input.id || `proj_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      name: input.name.trim(),
      description: input.description?.trim(),
      folderPath: input.folderPath?.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    }

    const updatedProjects = [...get().projects, newProject]
    await storage.set('projects', updatedProjects)
    await storage.set('activeProjectId', newProject.id)

    set({
      projects: updatedProjects,
      activeProjectId: newProject.id,
    })

    return newProject
  },

  updateProject: async (id, input) => {
    const now = new Date().toISOString()
    const updatedProjects = get().projects.map((p) =>
      p.id === id ? { ...p, ...input, updatedAt: now } : p
    )

    await storage.set('projects', updatedProjects)
    set({ projects: updatedProjects })
  },

  deleteProject: async (id) => {
    const currentProjects = get().projects
    const updatedProjects = currentProjects.filter((p) => p.id !== id)
    let nextActiveId = get().activeProjectId

    if (nextActiveId === id) {
      nextActiveId = updatedProjects.length > 0 ? updatedProjects[0].id : null
    }

    await storage.set('projects', updatedProjects)
    await storage.set('activeProjectId', nextActiveId)

    set({
      projects: updatedProjects,
      activeProjectId: nextActiveId,
    })
  },

  setActiveProjectId: (activeProjectId) => {
    storage.set('activeProjectId', activeProjectId)
    set({ activeProjectId })
  },

  loadProjects: async () => {
    set({ isLoading: true })
    try {
      let savedProjects = await storage.get<Project[]>('projects', [])
      let savedActiveId = await storage.get<string | null>('activeProjectId', null)

      // Seed default project if store is totally empty on first run
      if (!savedProjects || savedProjects.length === 0) {
        const now = new Date().toISOString()
        const defaultProject: Project = {
          id: 'proj_default_kaiwen',
          name: 'Kaiwen',
          description: 'Default project for development prompts',
          createdAt: now,
          updatedAt: now,
        }
        savedProjects = [defaultProject]
        savedActiveId = defaultProject.id
        await storage.set('projects', savedProjects)
        await storage.set('activeProjectId', savedActiveId)
      }

      // Auto-recover folderPath from description if missing
      savedProjects = savedProjects.map((p) => {
        if (
          !p.folderPath &&
          p.description &&
          (p.description.includes(':\\') || p.description.startsWith('/'))
        ) {
          return { ...p, folderPath: p.description }
        }
        return p
      })

      const activeId =
        savedActiveId && savedProjects.some((p) => p.id === savedActiveId)
          ? savedActiveId
          : savedProjects[0]?.id ?? null

      set({
        projects: savedProjects,
        activeProjectId: activeId,
        isLoading: false,
      })
    } catch (err) {
      console.error('[ProjectStore] Failed to load projects:', err)
      set({ isLoading: false })
    }
  },
}))
