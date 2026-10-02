import { ipcMain } from 'electron'
import { ioService, FileFilter, PromptMarkdownItem } from '../services/io'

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

  ipcMain.handle('io:getMarkdownRootPath', async () => {
    return ioService.getMarkdownRootPath()
  })

  ipcMain.handle('io:setMarkdownRootPath', async (_event, customPath: string) => {
    return await ioService.setMarkdownRootPath(customPath)
  })

  ipcMain.handle('io:selectMarkdownFolder', async () => {
    return await ioService.selectMarkdownFolder()
  })

  ipcMain.handle(
    'io:savePromptMarkdown',
    async (_event, prompt: PromptMarkdownItem, projectName?: string) => {
      return await ioService.savePromptMarkdown(prompt, projectName)
    }
  )

  ipcMain.handle(
    'io:syncAllPrompts',
    async (_event, prompts: PromptMarkdownItem[], projects: Array<{ id: string; name: string }>) => {
      return await ioService.syncAllPrompts(prompts, projects)
    }
  )

  ipcMain.handle('io:openMarkdownFolder', async (_event, subFolder?: string) => {
    return await ioService.openMarkdownFolder(subFolder)
  })

  ipcMain.handle('io:showPromptInFolder', async (_event, filePath: string) => {
    return ioService.showPromptInFolder(filePath)
  })

  ipcMain.handle(
    'io:saveCombinedMarkdown',
    async (_event, title: string, content: string, projectName?: string) => {
      return await ioService.saveCombinedMarkdown(title, content, projectName)
    }
  )

  ipcMain.handle('io:selectProjectFolder', async () => {
    return await ioService.selectProjectFolder()
  })

  ipcMain.handle('io:scanProjectFolderMarkdown', async (_event, folderPath: string) => {
    return await ioService.scanProjectFolderMarkdown(folderPath)
  })

  ipcMain.handle('io:moveProjectMarkdownToDocs', async (_event, folderPath: string) => {
    return await ioService.moveProjectMarkdownToDocs(folderPath)
  })

  ipcMain.handle(
    'io:saveToProjectDocs',
    async (_event, folderPath: string, fileName: string, content: string) => {
      return await ioService.saveToProjectDocs(folderPath, fileName, content)
    }
  )

  ipcMain.on('io:startDrag', (event, filePath: string) => {
    ioService.startDrag(event, filePath)
  })
}
