import { ipcMain } from 'electron'
import { storageService } from '../services/storage'

export function registerStorageIPC(): void {
  ipcMain.handle('storage:get', (_event, key: string, defaultValue?: unknown) => {
    return storageService.get(key, defaultValue)
  })

  ipcMain.handle('storage:set', (_event, key: string, value: unknown) => {
    storageService.set(key, value)
    return true
  })

  ipcMain.handle('storage:delete', (_event, key: string) => {
    storageService.delete(key)
    return true
  })

  ipcMain.handle('storage:has', (_event, key: string) => {
    return storageService.has(key)
  })

  ipcMain.handle('storage:clear', () => {
    storageService.clear()
    return true
  })
}
