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

  ipcMain.on('io:startDrag', (event, filePath: string) => {
    ioService.startDrag(event, filePath)
  })
}
