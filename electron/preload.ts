import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron'

const electronAPI = {
  storage: {
    get: (key: string, defaultValue?: unknown) =>
      ipcRenderer.invoke('storage:get', key, defaultValue),
    set: (key: string, value: unknown) =>
      ipcRenderer.invoke('storage:set', key, value),
    delete: (key: string) =>
      ipcRenderer.invoke('storage:delete', key),
    has: (key: string) =>
      ipcRenderer.invoke('storage:has', key),
    clear: () =>
      ipcRenderer.invoke('storage:clear'),
  },
  clipboard: {
    writeText: (text: string) =>
      ipcRenderer.invoke('clipboard:writeText', text),
    readText: () =>
      ipcRenderer.invoke('clipboard:readText'),
  },
  window: {
    minimize: () =>
      ipcRenderer.invoke('window:minimize'),
    maximize: () =>
      ipcRenderer.invoke('window:maximize'),
    close: () =>
      ipcRenderer.invoke('window:close'),
    setAlwaysOnTop: (flag: boolean) =>
      ipcRenderer.invoke('window:setAlwaysOnTop', flag),
    isAlwaysOnTop: () =>
      ipcRenderer.invoke('window:isAlwaysOnTop'),
    setCompactMode: (compact: boolean) =>
      ipcRenderer.invoke('window:setCompactMode', compact),
    toggleCompactMode: () =>
      ipcRenderer.invoke('window:toggleCompactMode'),
    isCompact: () =>
      ipcRenderer.invoke('window:isCompact'),
    onFocusSearch: (callback: () => void) => {
      const handler = () => callback()
      ipcRenderer.on('window:focus-search', handler)
      return () => {
        ipcRenderer.removeListener('window:focus-search', handler)
      }
    },
    onCompactModeChanged: (callback: (isCompact: boolean) => void) => {
      const handler = (_: IpcRendererEvent, val: boolean) => callback(val)
      ipcRenderer.on('window:compact-mode-changed', handler)
      return () => {
        ipcRenderer.removeListener('window:compact-mode-changed', handler)
      }
    },
    onAlwaysOnTopChanged: (callback: (isAlwaysOnTop: boolean) => void) => {
      const handler = (_: IpcRendererEvent, val: boolean) => callback(val)
      ipcRenderer.on('window:always-on-top-changed', handler)
      return () => {
        ipcRenderer.removeListener('window:always-on-top-changed', handler)
      }
    },
  },
  io: {
    exportFile: (defaultFileName: string, content: string, filters: { name: string; extensions: string[] }[]) =>
      ipcRenderer.invoke('io:export', defaultFileName, content, filters),
    importFile: (filters: { name: string; extensions: string[] }[]) =>
      ipcRenderer.invoke('io:import', filters),
    getMarkdownRootPath: () =>
      ipcRenderer.invoke('io:getMarkdownRootPath'),
    setMarkdownRootPath: (customPath: string) =>
      ipcRenderer.invoke('io:setMarkdownRootPath', customPath),
    selectMarkdownFolder: () =>
      ipcRenderer.invoke('io:selectMarkdownFolder'),
    savePromptMarkdown: (prompt: any, projectName?: string) =>
      ipcRenderer.invoke('io:savePromptMarkdown', prompt, projectName),
    syncAllPrompts: (prompts: any[], projects: any[]) =>
      ipcRenderer.invoke('io:syncAllPrompts', prompts, projects),
    openMarkdownFolder: (subFolder?: string) =>
      ipcRenderer.invoke('io:openMarkdownFolder', subFolder),
    showPromptInFolder: (filePath: string) =>
      ipcRenderer.invoke('io:showPromptInFolder', filePath),
    saveCombinedMarkdown: (title: string, content: string, projectName?: string) =>
      ipcRenderer.invoke('io:saveCombinedMarkdown', title, content, projectName),
    selectProjectFolder: () =>
      ipcRenderer.invoke('io:selectProjectFolder'),
    scanProjectFolderMarkdown: (folderPath: string) =>
      ipcRenderer.invoke('io:scanProjectFolderMarkdown', folderPath),
    moveProjectMarkdownToDocs: (folderPath: string) =>
      ipcRenderer.invoke('io:moveProjectMarkdownToDocs', folderPath),
    saveToProjectDocs: (folderPath: string, fileName: string, content: string) =>
      ipcRenderer.invoke('io:saveToProjectDocs', folderPath, fileName, content),
    startDrag: (filePath: string) =>
      ipcRenderer.send('io:startDrag', filePath),
  },
  updater: {
    getStatus: () =>
      ipcRenderer.invoke('updater:getStatus'),
    check: () =>
      ipcRenderer.invoke('updater:check'),
    download: () =>
      ipcRenderer.invoke('updater:download'),
    install: (installerPath?: string) =>
      ipcRenderer.invoke('updater:install', installerPath),
    onStatusChanged: (callback: (info: unknown) => void) => {
      const handler = (_: IpcRendererEvent, val: unknown) => callback(val)
      ipcRenderer.on('updater:status-changed', handler)
      return () => {
        ipcRenderer.removeListener('updater:status-changed', handler)
      }
    },
  },
  startup: {
    get: () =>
      ipcRenderer.invoke('startup:get'),
    set: (enabled: boolean) =>
      ipcRenderer.invoke('startup:set', enabled),
  },
}

contextBridge.exposeInMainWorld('electronAPI', electronAPI)
