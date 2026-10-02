export interface ElectronStorageAPI {
  get<T = unknown>(key: string, defaultValue?: T): Promise<T>
  set(key: string, value: unknown): Promise<void>
  delete(key: string): Promise<void>
  has(key: string): Promise<boolean>
  clear(): Promise<void>
}

export interface ElectronClipboardAPI {
  writeText(text: string): Promise<void>
  readText(): Promise<string>
}

export interface ElectronWindowAPI {
  minimize(): Promise<void>
  maximize(): Promise<void>
  close(): Promise<void>
  setAlwaysOnTop(flag: boolean): Promise<void>
  isAlwaysOnTop(): Promise<boolean>
  setCompactMode(compact: boolean): Promise<boolean>
  toggleCompactMode(): Promise<boolean>
  isCompact(): Promise<boolean>
  onFocusSearch(callback: () => void): () => void
  onCompactModeChanged(callback: (isCompact: boolean) => void): () => void
  onAlwaysOnTopChanged(callback: (isAlwaysOnTop: boolean) => void): () => void
}

export interface FileFilter {
  name: string
  extensions: string[]
}

export interface SaveMarkdownResult {
  success: boolean
  filePath?: string
  fileName?: string
  folderPath?: string
  error?: string
}

export interface ElectronIOAPI {
  exportFile(
    defaultFileName: string,
    content: string,
    filters: FileFilter[]
  ): Promise<{ success: boolean; filePath?: string; error?: string }>
  importFile(
    filters: FileFilter[]
  ): Promise<{ success: boolean; content?: string; filePath?: string; error?: string }>
  getMarkdownRootPath(): Promise<string>
  setMarkdownRootPath(customPath: string): Promise<string>
  selectMarkdownFolder(): Promise<{ success: boolean; path?: string }>
  savePromptMarkdown(
    prompt: any,
    projectName?: string
  ): Promise<SaveMarkdownResult>
  syncAllPrompts(
    prompts: any[],
    projects: any[]
  ): Promise<{ success: boolean; count: number; rootPath: string; error?: string }>
  openMarkdownFolder(subFolder?: string): Promise<{ success: boolean; path: string }>
  showPromptInFolder(filePath: string): Promise<boolean>
  saveCombinedMarkdown(
    title: string,
    content: string,
    projectName?: string
  ): Promise<{ success: boolean; filePath?: string; error?: string }>
  readTextFile(filePath: string): Promise<{ success: boolean; content?: string; error?: string }>
  selectProjectFolder(): Promise<{ canceled: boolean; folderPath?: string; folderName?: string }>
  scanProjectFolderMarkdown(folderPath: string): Promise<{
    success: boolean
    files: Array<{ relativePath: string; absolutePath: string; fileName: string; content: string }>
    error?: string
  }>
  moveProjectMarkdownToDocs(folderPath: string): Promise<{
    success: boolean
    movedCount: number
    docsPath: string
    error?: string
  }>
  saveToProjectDocs(
    folderPath: string,
    fileName: string,
    content: string
  ): Promise<{ success: boolean; filePath?: string; error?: string }>
  startDrag(filePath: string): void
}

export interface UpdateInfo {
  status: 'idle' | 'checking' | 'available' | 'not-available' | 'downloading' | 'ready' | 'error'
  currentVersion: string
  latestVersion?: string
  releaseName?: string
  releaseNotes?: string
  downloadUrl?: string
  downloadProgress?: number
  error?: string
}

export interface ElectronUpdaterAPI {
  getStatus(): Promise<UpdateInfo>
  check(): Promise<UpdateInfo>
  download(): Promise<{ success: boolean; filePath?: string; error?: string }>
  install(installerPath?: string): Promise<boolean>
  onStatusChanged(callback: (info: UpdateInfo) => void): () => void
}

export interface ElectronStartupAPI {
  get(): Promise<boolean>
  set(enabled: boolean): Promise<boolean>
}

export interface ElectronAPI {
  storage: ElectronStorageAPI
  clipboard: ElectronClipboardAPI
  window: ElectronWindowAPI
  io: ElectronIOAPI
  updater: ElectronUpdaterAPI
  startup: ElectronStartupAPI
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI
  }
}

declare module '*.png' {
  const src: string
  export default src
}

declare module '*.svg' {
  const src: string
  export default src
}
