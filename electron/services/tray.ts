import { Tray, Menu, app, nativeImage } from 'electron'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
import {
  getMainWindow,
  setIsQuitting,
  toggleCompactMode,
  getIsCompact,
  triggerFocusSearch,
} from '../windows/mainWindow'

let tray: Tray | null = null

export function getTray(): Tray | null {
  return tray
}

export function initTray(): void {
  if (tray) return

  // Tray icon path (prefer transparent white for Windows / dark trays)
  const trayCandidates = [
    path.join(app.getAppPath(), 'dist/logo/prompt-sidecar-logo-white-transparent.png'),
    path.join(app.getAppPath(), 'dist/logo/prompt-sidecar-logo-black-transparent.png'),
    path.join(app.getAppPath(), 'public/logo/prompt-sidecar-logo-white-transparent.png'),
    path.join(app.getAppPath(), 'public/logo/prompt-sidecar-logo-black-transparent.png'),
    path.join(__dirname, '../dist/logo/prompt-sidecar-logo-white-transparent.png'),
    path.join(__dirname, '../dist/logo/prompt-sidecar-logo-black-transparent.png'),
    path.join(process.resourcesPath, 'dist/logo/prompt-sidecar-logo-white-transparent.png'),
    path.join(process.resourcesPath, 'public/logo/prompt-sidecar-logo-white-transparent.png'),
    path.join(app.getAppPath(), 'dist/logo/kaiwen-logo-transparent-white.png'),
  ]
  const iconPath = trayCandidates.find((p) => fs.existsSync(p)) || trayCandidates[0]

  let trayImage = nativeImage.createFromPath(iconPath)
  // Resize to standard tray size
  trayImage = trayImage.resize({ width: 16, height: 16 })

  tray = new Tray(trayImage)
  tray.setToolTip('Prompt Sidecar (Ctrl + Shift + P)')

  const updateContextMenu = () => {
    const win = getMainWindow()
    const isAlwaysOnTop = win ? win.isAlwaysOnTop() : false

    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Open Prompt Sidecar',
        click: () => {
          triggerFocusSearch()
        },
      },
      {
        label: 'Compact Mode',
        type: 'checkbox',
        checked: getIsCompact(),
        click: () => {
          toggleCompactMode()
          updateContextMenu()
        },
      },
      {
        label: 'Always On Top',
        type: 'checkbox',
        checked: isAlwaysOnTop,
        click: () => {
          if (win) {
            win.setAlwaysOnTop(!isAlwaysOnTop)
            win.webContents.send('window:always-on-top-changed', !isAlwaysOnTop)
            updateContextMenu()
          }
        },
      },
      { type: 'separator' },
      {
        label: 'Quit Prompt Sidecar',
        click: () => {
          setIsQuitting(true)
          app.quit()
        },
      },
    ])

    tray?.setContextMenu(contextMenu)
  }

  updateContextMenu()

  tray.on('click', () => {
    const win = getMainWindow()
    if (!win) return

    if (win.isVisible()) {
      if (win.isFocused()) {
        win.hide()
      } else {
        win.focus()
      }
    } else {
      triggerFocusSearch()
    }
  })
}

export function destroyTray(): void {
  if (tray) {
    tray.destroy()
    tray = null
  }
}
