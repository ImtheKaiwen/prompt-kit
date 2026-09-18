import { ipcMain } from 'electron'
import { ioService, FileFilter } from '../services/io'

export function registerIOIPC(): void {
  ipcMain.handle(
    'io:export',
    async (_event, defaultFileName: string, content: string, filters: FileFilter[]) => {
      return await ioService.exportFile(defaultFileName, content, filters)
    }
  )

  ipcMain.handle('io:import', async (_event, filters: FileFilter[]) => {
    return await ioService.importFile(filters)
  })
}
