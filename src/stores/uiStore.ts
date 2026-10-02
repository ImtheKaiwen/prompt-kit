import { create } from 'zustand'
import { storage } from '../services/storage'
import { UpdateInfo } from '../types/electron'

export type ThemeMode = 'light' | 'dark' | 'system'

interface UIState {
  theme: ThemeMode
  searchQuery: string
  activeFilter: string
  compactMode: boolean
  alwaysOnTop: boolean
  editorOpen: boolean

  // Startup, Updates & Markdown Workspace
  launchAtStartup: boolean
  githubRepo: string
  githubToken: string
  updateInfo: UpdateInfo | null
  isCheckingUpdate: boolean
  showUpdateModal: boolean
  markdownPath: string
  isSyncingMarkdown: boolean

  // Actions
  setTheme: (theme: ThemeMode) => void
  setSearchQuery: (query: string) => void
  setActiveFilter: (filter: string) => void
  setCompactMode: (compact: boolean) => Promise<void>
  toggleCompactMode: () => Promise<void>
  setAlwaysOnTop: (flag: boolean) => Promise<void>
  toggleAlwaysOnTop: () => Promise<void>
  setLaunchAtStartup: (flag: boolean) => Promise<void>
  setGithubRepo: (repo: string) => Promise<void>
  setGithubToken: (token: string) => Promise<void>
  checkForUpdates: () => Promise<void>
  downloadUpdate: () => Promise<void>
  installUpdate: () => void
  setShowUpdateModal: (open: boolean) => void
  setEditorOpen: (open: boolean) => void
  loadMarkdownPath: () => Promise<void>
  selectMarkdownFolder: () => Promise<string | undefined>
  openMarkdownFolder: (subFolder?: string) => Promise<void>
  syncAllPromptsMarkdown: (prompts: any[], projects: any[]) => Promise<number>
  initUI: () => Promise<() => void>
}

// Helper to apply theme to documentElement
function applyTheme(theme: ThemeMode): void {
  const root = document.documentElement
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches

  if (theme === 'dark' || (theme === 'system' && systemPrefersDark)) {
    root.classList.add('dark')
  } else {
    root.classList.remove('dark')
  }
}

export const useUIStore = create<UIState>((set, get) => ({
  theme: 'system',
  searchQuery: '',
  activeFilter: 'All',
  compactMode: false,
  alwaysOnTop: false,
  editorOpen: false,

  launchAtStartup: false,
  githubRepo: 'kaiwen/prompt-sidecar',
  githubToken: '',
  updateInfo: null,
  isCheckingUpdate: false,
  showUpdateModal: false,
  markdownPath: '',
  isSyncingMarkdown: false,

  setTheme: (theme: ThemeMode) => {
    applyTheme(theme)
    storage.set('theme', theme)
    set({ theme })
  },

  setSearchQuery: (searchQuery: string) => set({ searchQuery }),
  setActiveFilter: (activeFilter: string) => set({ activeFilter }),

  setCompactMode: async (compact: boolean) => {
    if (window.electronAPI?.window) {
      await window.electronAPI.window.setCompactMode(compact)
    }
    set({ compactMode: compact })
  },

  toggleCompactMode: async () => {
    const next = !get().compactMode
    await get().setCompactMode(next)
  },

  setAlwaysOnTop: async (flag: boolean) => {
    if (window.electronAPI?.window) {
      await window.electronAPI.window.setAlwaysOnTop(flag)
    }
    await storage.set('alwaysOnTop', flag)
    set({ alwaysOnTop: flag })
  },

  toggleAlwaysOnTop: async () => {
    const next = !get().alwaysOnTop
    await get().setAlwaysOnTop(next)
  },

  setLaunchAtStartup: async (flag: boolean) => {
    if (window.electronAPI?.startup) {
      await window.electronAPI.startup.set(flag)
    }
    await storage.set('settings.launchAtStartup', flag)
    set({ launchAtStartup: flag })
  },

  setGithubRepo: async (githubRepo: string) => {
    await storage.set('settings.githubRepo', githubRepo)
    set({ githubRepo })
  },

  setGithubToken: async (githubToken: string) => {
    await storage.set('settings.githubToken', githubToken)
    set({ githubToken })
  },

  checkForUpdates: async () => {
    if (!window.electronAPI?.updater) return
    set({ isCheckingUpdate: true })
    try {
      const info = await window.electronAPI.updater.check()
      set({ updateInfo: info, isCheckingUpdate: false })
      if (info.status === 'available') {
        set({ showUpdateModal: true })
      }
    } catch {
      set({ isCheckingUpdate: false })
    }
  },

  downloadUpdate: async () => {
    if (!window.electronAPI?.updater) return
    set({ showUpdateModal: true })
    await window.electronAPI.updater.download()
  },

  installUpdate: () => {
    if (!window.electronAPI?.updater) return
    window.electronAPI.updater.install()
  },

  setShowUpdateModal: (showUpdateModal: boolean) => set({ showUpdateModal }),
  setEditorOpen: (editorOpen: boolean) => set({ editorOpen }),

  loadMarkdownPath: async () => {
    if (window.electronAPI?.io?.getMarkdownRootPath) {
      const p = await window.electronAPI.io.getMarkdownRootPath()
      set({ markdownPath: p })
    }
  },

  selectMarkdownFolder: async () => {
    if (window.electronAPI?.io?.selectMarkdownFolder) {
      const res = await window.electronAPI.io.selectMarkdownFolder()
      if (res.success && res.path) {
        set({ markdownPath: res.path })
        return res.path
      }
    }
    return undefined
  },

  openMarkdownFolder: async (subFolder?: string) => {
    if (window.electronAPI?.io?.openMarkdownFolder) {
      await window.electronAPI.io.openMarkdownFolder(subFolder)
    }
  },

  syncAllPromptsMarkdown: async (prompts: any[], projects: any[]) => {
    if (!window.electronAPI?.io?.syncAllPrompts) return 0
    set({ isSyncingMarkdown: true })
    try {
      const res = await window.electronAPI.io.syncAllPrompts(prompts, projects)
      set({ isSyncingMarkdown: false })
      return res.count || 0
    } catch {
      set({ isSyncingMarkdown: false })
      return 0
    }
  },

  initUI: async () => {
    // 1. Theme
    const savedTheme = await storage.get<ThemeMode>('theme', 'system')
    applyTheme(savedTheme)
    set({ theme: savedTheme })

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleThemeChange = () => {
      if (get().theme === 'system') {
        applyTheme('system')
      }
    }
    mediaQuery.addEventListener('change', handleThemeChange)

    // 2. Always on top
    const savedAlwaysOnTop = await storage.get<boolean>('alwaysOnTop', false)
    if (window.electronAPI?.window && savedAlwaysOnTop) {
      await window.electronAPI.window.setAlwaysOnTop(savedAlwaysOnTop)
    }
    set({ alwaysOnTop: savedAlwaysOnTop })

    // 3. Compact mode status
    if (window.electronAPI?.window) {
      const isCompact = await window.electronAPI.window.isCompact()
      set({ compactMode: isCompact })
    }

    // 4. Launch at startup
    if (window.electronAPI?.startup) {
      const startup = await window.electronAPI.startup.get()
      set({ launchAtStartup: startup })
    }

    // 5. GitHub repo and token
    const savedRepo = await storage.get<string>('settings.githubRepo', 'kaiwen/prompt-sidecar')
    const savedToken = await storage.get<string>('settings.githubToken', '')
    set({ githubRepo: savedRepo, githubToken: savedToken })

    // 6. Updater status & listener
    const cleanups: (() => void)[] = []
    if (window.electronAPI?.updater) {
      const initialStatus = await window.electronAPI.updater.getStatus()
      set({ updateInfo: initialStatus })

      cleanups.push(
        window.electronAPI.updater.onStatusChanged((info) => {
          set({ updateInfo: info as UpdateInfo })
        })
      )
    }

    // 7. Window listeners
    if (window.electronAPI?.window) {
      cleanups.push(
        window.electronAPI.window.onCompactModeChanged((val) => {
          set({ compactMode: val })
        })
      )
      cleanups.push(
        window.electronAPI.window.onAlwaysOnTopChanged((val) => {
          set({ alwaysOnTop: val })
        })
      )
    }

    // 8. Markdown root directory
    if (window.electronAPI?.io?.getMarkdownRootPath) {
      window.electronAPI.io.getMarkdownRootPath().then((p) => {
        set({ markdownPath: p })
      }).catch(() => {})
    }

    return () => {
      mediaQuery.removeEventListener('change', handleThemeChange)
      cleanups.forEach((c) => c())
    }
  },
}))
