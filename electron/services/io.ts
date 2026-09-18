import { dialog, BrowserWindow } from 'electron'
import fs from 'node:fs/promises'
import { getMainWindow } from '../windows/mainWindow'

export interface FileFilter {
  name: string
  extensions: string[]
}

export class IOService {
  public async exportFile(
    defaultFileName: string,
    content: string,
    filters: FileFilter[]
  ): Promise<{ success: boolean; filePath?: string; error?: string }> {
    const win = getMainWindow() || BrowserWindow.getFocusedWindow()
    const result = await dialog.showSaveDialog(win!, {
      title: 'Export File',
      defaultPath: defaultFileName,
      filters,
    })

    if (result.canceled || !result.filePath) {
      return { success: false }
    }

    try {
      await fs.writeFile(result.filePath, content, 'utf-8')
      return { success: true, filePath: result.filePath }
    } catch (err) {
      return { success: false, error: String(err) }
    }
  }

  public async importFile(
    filters: FileFilter[]
  ): Promise<{ success: boolean; content?: string; filePath?: string; error?: string }> {
    const win = getMainWindow() || BrowserWindow.getFocusedWindow()
    const result = await dialog.showOpenDialog(win!, {
      title: 'Import File',
      properties: ['openFile'],
      filters,
    })

    if (result.canceled || !result.filePaths || result.filePaths.length === 0) {
      return { success: false }
    }

    try {
      const filePath = result.filePaths[0]
      const content = await fs.readFile(filePath, 'utf-8')
      return { success: true, content, filePath }
    } catch (err) {
      return { success: false, error: String(err) }
    }
  }
}

export const ioService = new IOService()
