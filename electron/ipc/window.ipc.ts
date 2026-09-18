import { ipcMain, BrowserWindow } from 'electron'
import {
  getMainWindow,
  setCompactMode,
  toggleCompactMode,
  getIsCompact,
} from '../windows/mainWindow'

export function registerWindowIPC(): void {
  ipcMain.handle('window:minimize', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender) || getMainWindow()
    if (win) {
      win.minimize()
    }
    return true
  })

  ipcMain.handle('window:maximize', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender) || getMainWindow()
    if (win) {
      if (win.isMaximized()) {
        win.unmaximize()
      } else {
        win.maximize()
      }
    }
    return true
  })

  ipcMain.handle('window:close', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender) || getMainWindow()
    if (win) {
      win.close()
    }
    return true
  })

  ipcMain.handle('window:setAlwaysOnTop', (event, flag: boolean) => {
    const win = BrowserWindow.fromWebContents(event.sender) || getMainWindow()
    if (win) {
      win.setAlwaysOnTop(flag)
    }
    return true
  })

  ipcMain.handle('window:isAlwaysOnTop', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender) || getMainWindow()
    return win ? win.isAlwaysOnTop() : false
  })

  ipcMain.handle('window:setCompactMode', (_event, compact: boolean) => {
    setCompactMode(compact)
    return getIsCompact()
  })

  ipcMain.handle('window:toggleCompactMode', () => {
    return toggleCompactMode()
  })

  ipcMain.handle('window:isCompact', () => {
    return getIsCompact()
  })
}
