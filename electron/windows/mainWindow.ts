import { BrowserWindow, app } from 'electron'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

let mainWindow: BrowserWindow | null = null
let isCompact = false
let isQuitting = false

export function setIsQuitting(val: boolean): void {
  isQuitting = val
}

export function getIsQuitting(): boolean {
  return isQuitting
}

export function getMainWindow(): BrowserWindow | null {
  return mainWindow
}

export function getIsCompact(): boolean {
  return isCompact
}

export function setCompactMode(compact: boolean): void {
  if (!mainWindow) return
  isCompact = compact

  if (isCompact) {
    mainWindow.setMinimumSize(340, 450)
    mainWindow.setSize(380, 620, true)
  } else {
    mainWindow.setMinimumSize(700, 500)
    mainWindow.setSize(1050, 720, true)
  }

  mainWindow.webContents.send('window:compact-mode-changed', isCompact)
}

export function toggleCompactMode(): boolean {
  setCompactMode(!isCompact)
  return isCompact
}

export function triggerFocusSearch(): void {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore()
    if (!mainWindow.isVisible()) mainWindow.show()
    mainWindow.focus()
    mainWindow.webContents.send('window:focus-search')
  }
}

export function createMainWindow(): BrowserWindow {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.focus()
    return mainWindow
  }

  // Preload path resolver
  let preloadPath = path.join(__dirname, 'preload.cjs')
  if (!fs.existsSync(preloadPath)) {
    preloadPath = path.join(__dirname, 'preload.js')
  }
  if (!fs.existsSync(preloadPath)) {
    preloadPath = path.join(__dirname, 'preload.mjs')
  }

  // Window icon path
  const iconCandidates = [
    path.join(app.getAppPath(), 'dist/logo/prompt-sidecar-logo-black-transparent.png'),
    path.join(app.getAppPath(), 'public/logo/prompt-sidecar-logo-black-transparent.png'),
    path.join(__dirname, '../dist/logo/prompt-sidecar-logo-black-transparent.png'),
    path.join(__dirname, '../public/logo/prompt-sidecar-logo-black-transparent.png'),
    path.join(process.resourcesPath, 'dist/logo/prompt-sidecar-logo-black-transparent.png'),
    path.join(process.resourcesPath, 'public/logo/prompt-sidecar-logo-black-transparent.png'),
    path.join(app.getAppPath(), 'dist/logo/kaiwen-logo-transparent.png'),
    path.join(app.getAppPath(), 'public/logo/kaiwen-logo-transparent.png'),
  ]
  const iconPath = iconCandidates.find((p) => fs.existsSync(p))

  mainWindow = new BrowserWindow({
    width: 1050,
    height: 720,
    minWidth: 700,
    minHeight: 500,
    frame: false,
    backgroundColor: '#111111',
    show: false,
    icon: iconPath,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  })

  // Smooth appearance once ready
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
  })

  // Hide to tray on close unless quitting
  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault()
      mainWindow?.hide()
    }
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  // Load renderer
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile(path.join(process.env.DIST ?? path.join(__dirname, '../dist'), 'index.html'))
  }

  return mainWindow
}
