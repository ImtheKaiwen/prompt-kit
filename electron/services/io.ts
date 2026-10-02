import { dialog, BrowserWindow, app, shell, nativeImage, NativeImage, IpcMainEvent } from 'electron'
import fs from 'node:fs/promises'
import fsSync from 'node:fs'
import path from 'node:path'
import { getMainWindow } from '../windows/mainWindow'
import { storageService } from './storage'

export interface FileFilter {
  name: string
  extensions: string[]
}

export interface PromptMarkdownItem {
  id: string
  title: string
  content: string
  category?: string
  projectId?: string
  projectName?: string
  createdAt?: string
  updatedAt?: string
}

export interface SaveMarkdownResult {
  success: boolean
  filePath?: string
  fileName?: string
  folderPath?: string
  error?: string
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

  public getMarkdownRootPath(): string {
    const custom = storageService.get<string>('settings.markdownPath', '')
    if (custom && custom.trim()) {
      const trimmed = custom.trim()
      try {
        if (!fsSync.existsSync(trimmed)) {
          fsSync.mkdirSync(trimmed, { recursive: true })
        }
        return trimmed
      } catch {
        // Fallback to default
      }
    }

    const defaultPath = path.join(app.getPath('documents'), 'Prompt Sidecar Prompts')
    try {
      if (!fsSync.existsSync(defaultPath)) {
        fsSync.mkdirSync(defaultPath, { recursive: true })
      }
    } catch (e) {
      console.error('Failed to create default markdown directory:', e)
    }
    return defaultPath
  }

  public async setMarkdownRootPath(customPath: string): Promise<string> {
    const target = customPath.trim()
    if (target) {
      await fs.mkdir(target, { recursive: true })
      await storageService.set('settings.markdownPath', target)
    } else {
      await storageService.delete('settings.markdownPath')
    }
    return this.getMarkdownRootPath()
  }

  public async selectMarkdownFolder(): Promise<{ success: boolean; path?: string }> {
    const win = getMainWindow() || BrowserWindow.getFocusedWindow()
    const result = await dialog.showOpenDialog(win!, {
      title: 'Select Prompts Markdown Directory',
      properties: ['openDirectory', 'createDirectory'],
      defaultPath: this.getMarkdownRootPath(),
    })

    if (result.canceled || !result.filePaths || result.filePaths.length === 0) {
      return { success: false }
    }

    const selected = result.filePaths[0]
    await this.setMarkdownRootPath(selected)
    return { success: true, path: selected }
  }

  public sanitizeName(name: string, fallback = 'Untitled'): string {
    const clean = (name || '').replace(/[\\/:*?"<>|]/g, '_').trim()
    return clean || fallback
  }

  public generateMarkdown(prompt: PromptMarkdownItem, projectName?: string): string {
    const safeTitle = prompt.title || 'Untitled Prompt'
    const safeProject = projectName || prompt.projectName || 'General'
    const safeCategory = prompt.category || ''
    const safeDate = prompt.updatedAt || new Date().toISOString()

    return `---
title: "${safeTitle.replace(/"/g, '\\"')}"
project: "${safeProject.replace(/"/g, '\\"')}"
category: "${safeCategory.replace(/"/g, '\\"')}"
updatedAt: "${safeDate}"
---

${prompt.content || ''}
`
  }

  public async savePromptMarkdown(
    prompt: PromptMarkdownItem,
    projectName?: string
  ): Promise<SaveMarkdownResult> {
    try {
      const rootPath = this.getMarkdownRootPath()
      const safeProjectName = this.sanitizeName(projectName || prompt.projectName || 'General', 'General')
      const targetDir = path.join(rootPath, safeProjectName)

      await fs.mkdir(targetDir, { recursive: true })

      const safeTitle = this.sanitizeName(prompt.title, `Prompt_${prompt.id.slice(-6)}`)
      const fileName = `${safeTitle}.md`
      const filePath = path.join(targetDir, fileName)
      const content = this.generateMarkdown(prompt, safeProjectName)

      await fs.writeFile(filePath, content, 'utf-8')

      return {
        success: true,
        filePath,
        fileName,
        folderPath: targetDir,
      }
    } catch (err) {
      return {
        success: false,
        error: String(err),
      }
    }
  }

  public async syncAllPrompts(
    prompts: PromptMarkdownItem[],
    projects: Array<{ id: string; name: string }>
  ): Promise<{ success: boolean; count: number; rootPath: string; error?: string }> {
    try {
      const projectMap = new Map<string, string>()
      projects.forEach((p) => {
        projectMap.set(p.id, p.name)
      })

      let count = 0
      for (const prompt of prompts) {
        const projectName = prompt.projectId ? projectMap.get(prompt.projectId) || 'General' : 'General'
        await this.savePromptMarkdown(prompt, projectName)
        count++
      }

      return {
        success: true,
        count,
        rootPath: this.getMarkdownRootPath(),
      }
    } catch (err) {
      return {
        success: false,
        count: 0,
        rootPath: this.getMarkdownRootPath(),
        error: String(err),
      }
    }
  }

  public async openMarkdownFolder(subFolder?: string): Promise<{ success: boolean; path: string }> {
    const root = this.getMarkdownRootPath()
    let target = root
    if (subFolder && subFolder.trim()) {
      const safeSub = this.sanitizeName(subFolder.trim(), '')
      const candidate = path.isAbsolute(subFolder) ? subFolder : path.join(root, safeSub)
      if (fsSync.existsSync(candidate)) {
        target = candidate
      }
    }

    try {
      if (!fsSync.existsSync(target)) {
        fsSync.mkdirSync(target, { recursive: true })
      }
      await shell.openPath(target)
      return { success: true, path: target }
    } catch {
      return { success: false, path: target }
    }
  }

  public showPromptInFolder(filePath: string): boolean {
    if (filePath && fsSync.existsSync(filePath)) {
      shell.showItemInFolder(filePath)
      return true
    }
    return false
  }

  private dragIconCache?: NativeImage

  private getDragIcon(): NativeImage {
    if (this.dragIconCache && !this.dragIconCache.isEmpty()) return this.dragIconCache

    try {
      const candidates = [
        path.join(app.getAppPath(), 'dist/logo/prompt-sidecar-logo-black-transparent.png'),
        path.join(app.getAppPath(), 'public/logo/prompt-sidecar-logo-black-transparent.png'),
        path.join(process.resourcesPath, 'dist/logo/prompt-sidecar-logo-black-transparent.png'),
        path.join(process.resourcesPath, 'public/logo/prompt-sidecar-logo-black-transparent.png'),
      ]

      const iconPath = candidates.find((p) => {
        try {
          return fsSync.existsSync(p)
        } catch {
          return false
        }
      })

      if (iconPath) {
        this.dragIconCache = nativeImage.createFromPath(iconPath).resize({ width: 32, height: 32 })
        return this.dragIconCache
      }
    } catch {}

    try {
      // 1x1 transparent png data url fallback
      this.dragIconCache = nativeImage.createFromDataURL(
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAFElEQVR42mNk+M+AB4waPmr4qOHBAAAj6gEBWvRk9gAAAABJRU5ErkJggg=='
      )
    } catch {
      this.dragIconCache = nativeImage.createEmpty()
    }
    return this.dragIconCache
  }

  public startDrag(event: IpcMainEvent, filePath: string): void {
    try {
      if (!filePath || !fsSync.existsSync(filePath)) return

      event.sender.startDrag({
        file: filePath,
        icon: this.getDragIcon(),
      })
    } catch (err) {
      console.error('[IOService] startDrag error:', err)
    }
  }

  public async saveCombinedMarkdown(
    title: string,
    content: string,
    projectName: string = 'General'
  ): Promise<{ success: boolean; filePath?: string; error?: string }> {
    try {
      const root = await this.getMarkdownRootPath()
      const safeProject = (projectName || 'General').trim().replace(/[/\\?%*:|"<>]/g, '_')
      const targetDir = path.join(root, safeProject)
      await fs.mkdir(targetDir, { recursive: true })

      const safeTitle = (title || 'merged-prompts').trim().replace(/[/\\?%*:|"<>]/g, '_')
      const filePath = path.join(targetDir, `${safeTitle}.md`)
      await fs.writeFile(filePath, content, 'utf-8')
      return { success: true, filePath }
    } catch (err) {
      return { success: false, error: String(err) }
    }
  }

  public async selectProjectFolder(): Promise<{
    canceled: boolean
    folderPath?: string
    folderName?: string
  }> {
    const win = getMainWindow()
    const result = await dialog.showOpenDialog(win as BrowserWindow, {
      title: 'Proje Klasörünü Seçin',
      properties: ['openDirectory'],
    })

    if (result.canceled || result.filePaths.length === 0) {
      return { canceled: true }
    }

    const folderPath = result.filePaths[0]
    const folderName = path.basename(folderPath)
    return { canceled: false, folderPath, folderName }
  }

  public async scanProjectFolderMarkdown(folderPath: string): Promise<{
    success: boolean
    files: Array<{ relativePath: string; absolutePath: string; fileName: string; content: string }>
    error?: string
  }> {
    try {
      const IGNORED_DIRS = new Set([
        'node_modules',
        '.git',
        '.next',
        'dist',
        'build',
        'release',
        'out',
        '.vscode',
        '.idea',
        '.gemini',
        'vendor',
        '__pycache__',
        '.turbo',
      ])

      const foundFiles: Array<{
        relativePath: string
        absolutePath: string
        fileName: string
        content: string
      }> = []

      const scanDir = async (currentDir: string) => {
        const entries = await fs.readdir(currentDir, { withFileTypes: true })
        for (const entry of entries) {
          if (entry.isDirectory()) {
            if (!IGNORED_DIRS.has(entry.name)) {
              await scanDir(path.join(currentDir, entry.name))
            }
          } else if (entry.isFile()) {
            const ext = path.extname(entry.name).toLowerCase()
            if (ext === '.md' || ext === '.markdown') {
              const absPath = path.join(currentDir, entry.name)
              try {
                const content = await fs.readFile(absPath, 'utf-8')
                foundFiles.push({
                  relativePath: path.relative(folderPath, absPath),
                  absolutePath: absPath,
                  fileName: entry.name,
                  content,
                })
              } catch {}
            }
          }
        }
      }

      await scanDir(folderPath)
      return { success: true, files: foundFiles }
    } catch (err) {
      return { success: false, files: [], error: String(err) }
    }
  }

  public async moveProjectMarkdownToDocs(folderPath: string): Promise<{
    success: boolean
    movedCount: number
    docsPath: string
    error?: string
  }> {
    try {
      const docsDir = path.join(folderPath, 'docs')
      await fs.mkdir(docsDir, { recursive: true })

      const scanRes = await this.scanProjectFolderMarkdown(folderPath)
      if (!scanRes.success) return { success: false, movedCount: 0, docsPath: docsDir, error: scanRes.error }

      let movedCount = 0
      for (const file of scanRes.files) {
        // Skip if already in docs
        const parentDir = path.dirname(file.absolutePath)
        if (path.resolve(parentDir) === path.resolve(docsDir)) {
          continue
        }

        let targetName = file.fileName
        let targetPath = path.join(docsDir, targetName)

        // Avoid overwriting if file already exists in docs
        if (fsSync.existsSync(targetPath)) {
          const base = path.basename(targetName, path.extname(targetName))
          const ext = path.extname(targetName)
          const relPrefix = path.dirname(file.relativePath).replace(/[^a-zA-Z0-9_-]/g, '_')
          targetName = `${base}_${relPrefix || 'sub'}${ext}`
          targetPath = path.join(docsDir, targetName)
        }

        try {
          await fs.rename(file.absolutePath, targetPath)
          movedCount++
        } catch {
          // Fallback to copy and unlink
          try {
            await fs.copyFile(file.absolutePath, targetPath)
            await fs.unlink(file.absolutePath)
            movedCount++
          } catch {}
        }
      }

      return { success: true, movedCount, docsPath: docsDir }
    } catch (err) {
      return { success: false, movedCount: 0, docsPath: path.join(folderPath, 'docs'), error: String(err) }
    }
  }

  public async saveToProjectDocs(
    folderPath: string,
    fileName: string,
    content: string
  ): Promise<{ success: boolean; filePath?: string; error?: string }> {
    try {
      const docsDir = path.join(folderPath, 'docs')
      await fs.mkdir(docsDir, { recursive: true })

      const safeName = (fileName || 'untitled').trim().replace(/[/\\?%*:|"<>]/g, '_')
      const targetPath = path.join(docsDir, safeName.endsWith('.md') ? safeName : `${safeName}.md`)
      await fs.writeFile(targetPath, content, 'utf-8')
      return { success: true, filePath: targetPath }
    } catch (err) {
      return { success: false, error: String(err) }
    }
  }
}

export const ioService = new IOService()
