import { ipcMain } from 'electron'
import { clipboardService } from '../services/clipboard'

export function registerClipboardIPC(): void {
  ipcMain.handle('clipboard:writeText', (_event, text: string) => {
    clipboardService.writeText(text)
    return true
  })

  ipcMain.handle('clipboard:readText', () => {
    return clipboardService.readText()
  })
}
