import { app, BrowserWindow } from 'electron'

// Load .env if present (Native Node 20.6+)
if (typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile()
  } catch {}
}

import { createMainWindow, getMainWindow, setIsQuitting } from './windows/mainWindow'
import { registerStorageIPC } from './ipc/storage.ipc'
import { registerClipboardIPC } from './ipc/clipboard.ipc'
import { registerWindowIPC } from './ipc/window.ipc'
import { registerIOIPC } from './ipc/io.ipc'
import { registerUpdaterIPC } from './ipc/updater.ipc'
import { registerStartupIPC } from './ipc/startup.ipc'
import { initTray, destroyTray } from './services/tray'
import { registerGlobalShortcuts, unregisterGlobalShortcuts } from './services/shortcuts'
import { updaterService } from './services/updater'

import path from 'node:path'

// Register all IPC handlers
function registerAllIPC(): void {
  registerStorageIPC()
  registerClipboardIPC()
  registerWindowIPC()
  registerIOIPC()
  registerUpdaterIPC()
  registerStartupIPC()
}

// In development mode, use a separate userData path so it never conflicts with the installed app
if (!app.isPackaged) {
  try {
    app.setPath('userData', path.join(app.getPath('appData'), 'prompt-sidecar-dev'))
  } catch {}
}

// Enforce single instance lock
const gotTheLock = app.requestSingleInstanceLock()
if (!gotTheLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    const wins = BrowserWindow.getAllWindows()
    if (wins.length > 0) {
      const win = wins[0]
      if (win.isMinimized()) win.restore()
      if (!win.isVisible()) win.show()
      win.focus()
    }
  })

  app.whenReady().then(() => {
    registerAllIPC()
    createMainWindow()
    initTray()
    registerGlobalShortcuts()

    // Background update check after startup
    setTimeout(() => {
      updaterService.checkForUpdates().catch(() => {})
    }, 3000)

    // Periodic check every 60 seconds
    setInterval(() => {
      updaterService.checkForUpdates().catch(() => {})
    }, 60 * 1000)

    // Check on window focus
    const win = getMainWindow()
    if (win) {
      win.on('focus', () => {
        updaterService.checkForUpdates().catch(() => {})
      })
    }

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow()
      }
    })
  })

  app.on('will-quit', () => {
    unregisterGlobalShortcuts()
    destroyTray()
  })

  app.on('before-quit', () => {
    setIsQuitting(true)
  })

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit()
    }
  })
}
