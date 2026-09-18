import { globalShortcut } from 'electron'
import { getMainWindow, triggerFocusSearch } from '../windows/mainWindow'

export function registerGlobalShortcuts(): void {
  const shortcutKey = process.platform === 'darwin' ? 'Command+Shift+P' : 'Ctrl+Shift+P'

  try {
    const registered = globalShortcut.register(shortcutKey, () => {
      const win = getMainWindow()
      if (!win) return

      if (win.isVisible() && win.isFocused()) {
        win.hide()
      } else {
        triggerFocusSearch()
      }
    })

    if (!registered) {
      console.warn(`[Shortcuts] Failed to register shortcut "${shortcutKey}"`)
    }
  } catch (err) {
    console.error(`[Shortcuts] Error registering shortcut:`, err)
  }
}

export function unregisterGlobalShortcuts(): void {
  globalShortcut.unregisterAll()
}
