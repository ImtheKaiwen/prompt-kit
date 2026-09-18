import { ipcMain } from 'electron'
import { startupService } from '../services/startup'

export function registerStartupIPC(): void {
  ipcMain.handle('startup:get', () => {
    return startupService.getLaunchAtStartup()
  })

  ipcMain.handle('startup:set', (_event, enabled: boolean) => {
    return startupService.setLaunchAtStartup(enabled)
  })
}
