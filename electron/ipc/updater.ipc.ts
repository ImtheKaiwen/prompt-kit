import { ipcMain } from 'electron'
import { updaterService } from '../services/updater'

export function registerUpdaterIPC(): void {
  ipcMain.handle('updater:getStatus', () => {
    return updaterService.getStatus()
  })

  ipcMain.handle('updater:check', async () => {
    return await updaterService.checkForUpdates(true)
  })

  ipcMain.handle('updater:download', async () => {
    return await updaterService.downloadUpdate()
  })

  ipcMain.handle('updater:install', (_event, installerPath?: string) => {
    updaterService.installUpdate(installerPath)
    return true
  })
}
