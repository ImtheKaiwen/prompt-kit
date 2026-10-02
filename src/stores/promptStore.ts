import { create } from 'zustand'
import { Prompt, CreatePromptInput, UpdatePromptInput } from '../types/prompt'
import { storage } from '../services/storage'
import { useProjectStore } from './projectStore'

interface PromptState {
  prompts: Prompt[]
  isLoading: boolean

  // Actions
  createPrompt: (input: CreatePromptInput) => Promise<Prompt>
  updatePrompt: (id: string, input: UpdatePromptInput) => Promise<void>
  deletePrompt: (id: string) => Promise<void>
  deletePromptsByProject: (projectId: string) => Promise<void>
  toggleFavorite: (id: string) => Promise<void>
  togglePin: (id: string) => Promise<void>
  markAsUsed: (id: string) => Promise<void>
  loadPrompts: () => Promise<void>
}

export const usePromptStore = create<PromptState>((set, get) => ({
  prompts: [],
  isLoading: false,

  createPrompt: async (input) => {
    const now = new Date().toISOString()
    const newPrompt: Prompt = {
      id: input.id || `prompt_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      projectId: input.projectId,
      title: input.title.trim(),
      content: input.content.trim(),
      category: input.category?.trim() || undefined,
      isFavorite: input.isFavorite ?? false,
      isPinned: input.isPinned ?? false,
      createdAt: now,
      updatedAt: now,
      lastUsedAt: undefined,
    }

    const updatedPrompts = [newPrompt, ...get().prompts]
    await storage.set('prompts', updatedPrompts)
    set({ prompts: updatedPrompts })

    // Auto-save markdown file in background
    if (window.electronAPI?.io) {
      const projects = useProjectStore.getState().projects
      const proj = projects.find((p) => p.id === newPrompt.projectId)
      const projName = proj ? proj.name : 'General'
      window.electronAPI.io.savePromptMarkdown(newPrompt, projName).catch(() => {})

      // If project is linked to a local folder, also save directly into <folderPath>/docs/
      if (proj?.folderPath && window.electronAPI.io.saveToProjectDocs) {
        window.electronAPI.io
          .saveToProjectDocs(proj.folderPath, newPrompt.title, newPrompt.content)
          .catch(() => {})
      }
    }

    return newPrompt
  },

  updatePrompt: async (id, input) => {
    const now = new Date().toISOString()
    let savedPrompt: Prompt | null = null
    const updatedPrompts = get().prompts.map((p) => {
      if (p.id === id) {
        savedPrompt = {
          ...p,
          ...input,
          updatedAt: now,
        }
        return savedPrompt
      }
      return p
    })

    await storage.set('prompts', updatedPrompts)
    set({ prompts: updatedPrompts })

    // Auto-save markdown file in background
    if (savedPrompt && window.electronAPI?.io) {
      const projects = useProjectStore.getState().projects
      const proj = projects.find((p) => p.id === (savedPrompt as Prompt).projectId)
      const projName = proj ? proj.name : 'General'
      window.electronAPI.io.savePromptMarkdown(savedPrompt, projName).catch(() => {})

      // If project is linked to a local folder, also save directly into <folderPath>/docs/
      if (proj?.folderPath && window.electronAPI.io.saveToProjectDocs) {
        window.electronAPI.io
          .saveToProjectDocs(
            proj.folderPath,
            (savedPrompt as Prompt).title,
            (savedPrompt as Prompt).content
          )
          .catch(() => {})
      }
    }
  },

  deletePrompt: async (id) => {
    const updatedPrompts = get().prompts.filter((p) => p.id !== id)
    await storage.set('prompts', updatedPrompts)
    set({ prompts: updatedPrompts })
  },

  deletePromptsByProject: async (projectId) => {
    const updatedPrompts = get().prompts.filter((p) => p.projectId !== projectId)
    await storage.set('prompts', updatedPrompts)
    set({ prompts: updatedPrompts })
  },

  toggleFavorite: async (id) => {
    const prompt = get().prompts.find((p) => p.id === id)
    if (!prompt) return
    await get().updatePrompt(id, { isFavorite: !prompt.isFavorite })
  },

  togglePin: async (id) => {
    const prompt = get().prompts.find((p) => p.id === id)
    if (!prompt) return
    await get().updatePrompt(id, { isPinned: !prompt.isPinned })
  },

  markAsUsed: async (id) => {
    const now = new Date().toISOString()
    const updatedPrompts = get().prompts.map((p) =>
      p.id === id
        ? {
            ...p,
            lastUsedAt: now,
          }
        : p
    )

    await storage.set('prompts', updatedPrompts)
    set({ prompts: updatedPrompts })
  },

  loadPrompts: async () => {
    set({ isLoading: true })
    try {
      let savedPrompts = await storage.get<Prompt[]>('prompts', [])

      // Seed starter prompts on first run if store is empty
      if (!savedPrompts || savedPrompts.length === 0) {
        const now = new Date().toISOString()
        savedPrompts = [
          {
            id: 'sample_design_system',
            projectId: 'proj_default_kaiwen',
            title: 'Design System Rules',
            content:
              'Use a minimal interface with clear 8px grid spacing, high-contrast monochrome tones, and consistent typography. Avoid unnecessary heavy shadows and gradients.',
            category: 'Design',
            isFavorite: true,
            isPinned: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 'sample_ts_strict',
            projectId: 'proj_default_kaiwen',
            title: 'TypeScript Strict Refactor',
            content:
              'Refactor the given code into clean, modular TypeScript with strict type inference. Replace all `any` usages with exact interfaces or generics. Follow DRY and separation of concerns.',
            category: 'Coding',
            isFavorite: false,
            isPinned: false,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 'sample_db_migration',
            projectId: 'proj_default_kaiwen',
            title: 'PostgreSQL Migration Plan',
            content:
              'Write an idempotent PostgreSQL migration script adding the required tables and indexes. Ensure foreign key constraints, indexes on lookup keys, and timestamps.',
            category: 'Database',
            isFavorite: true,
            isPinned: false,
            createdAt: now,
            updatedAt: now,
          },
        ]
        await storage.set('prompts', savedPrompts)
      }

      set({
        prompts: savedPrompts,
        isLoading: false,
      })
    } catch (err) {
      console.error('[PromptStore] Failed to load prompts:', err)
      set({ isLoading: false })
    }
  },
}))
