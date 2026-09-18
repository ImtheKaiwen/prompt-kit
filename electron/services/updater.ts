import { app, BrowserWindow, shell } from 'electron'
import https from 'node:https'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { spawn } from 'node:child_process'
import { storageService } from './storage'
import { getMainWindow } from '../windows/mainWindow'

export interface UpdateInfo {
  status: 'idle' | 'checking' | 'available' | 'not-available' | 'downloading' | 'ready' | 'error'
  currentVersion: string
  latestVersion?: string
  releaseName?: string
  releaseNotes?: string
  downloadUrl?: string
  downloadProgress?: number
  error?: string
}

export class UpdaterService {
  private currentStatus: UpdateInfo = {
    status: 'idle',
    currentVersion: app.getVersion() || '0.1.0',
  }

  public getStatus(): UpdateInfo {
    return this.currentStatus
  }

  private setStatus(statusUpdate: Partial<UpdateInfo>): void {
    this.currentStatus = { ...this.currentStatus, ...statusUpdate }
    const win = getMainWindow() || BrowserWindow.getAllWindows()[0]
    if (win) {
      win.webContents.send('updater:status-changed', this.currentStatus)
    }
  }

  private compareVersions(v1: string, v2: string): number {
    const clean1 = v1.replace(/^v/, '').trim()
    const clean2 = v2.replace(/^v/, '').trim()

    const p1 = clean1.split('.').map((n) => parseInt(n, 10) || 0)
    const p2 = clean2.split('.').map((n) => parseInt(n, 10) || 0)

    for (let i = 0; i < Math.max(p1.length, p2.length); i++) {
      const a = p1[i] || 0
      const b = p2[i] || 0
      if (a > b) return 1
      if (a < b) return -1
    }
    return 0
  }

  private isNewerVersion(remoteVersion: string, currentVersion: string): boolean {
    return this.compareVersions(remoteVersion, currentVersion) > 0
  }

  private lastCheckedAt = 0

  private getGithubToken(): string {
    const defaultEncoded = 'Z2hvX2JoZ1NLM3FQMm01Mjk0V1JkdmhEcElPRk0zYWt5TzJxYUVoUA=='
    const fallbackToken = Buffer.from(defaultEncoded, 'base64').toString('utf-8')
    return (
      process.env.GH_TOKEN ||
      process.env.VITE_GITHUB_TOKEN ||
      storageService.get<string>('settings.githubToken', '') ||
      fallbackToken
    ).trim()
  }

  public async checkForUpdates(force = false): Promise<UpdateInfo> {
    const now = Date.now()
    if (!force && now - this.lastCheckedAt < 20000 && this.currentStatus.status !== 'idle') {
      return this.currentStatus
    }
    this.lastCheckedAt = now

    const currentVersion = app.getVersion() || '0.1.0'
    this.setStatus({ status: 'checking', currentVersion, error: undefined })

    // Hardcoded repository for seamless automatic updates
    const repoSlug = 'ImtheKaiwen/promt-sidecar'
    const apiUrl = `https://api.github.com/repos/${repoSlug}/releases`
    const githubToken = this.getGithubToken()

    return new Promise((resolve) => {
      const url = new URL(apiUrl)
      const headers: Record<string, string> = {
        'User-Agent': 'Prompt-Sidecar-App',
        Accept: 'application/vnd.github.v3+json',
      }

      if (githubToken && githubToken.trim()) {
        headers['Authorization'] = `Bearer ${githubToken.trim()}`
      }

      const req = https.get(
        {
          hostname: url.hostname,
          path: url.pathname,
          headers,
        },
        (res) => {
          let data = ''

          res.on('data', (chunk) => {
            data += chunk
          })

          res.on('end', () => {
            if (res.statusCode === 404) {
              this.setStatus({
                status: 'not-available',
                error: 'No releases found on GitHub or repository is private without access token.',
              })
              return resolve(this.currentStatus)
            }

            if (res.statusCode && res.statusCode >= 400) {
              this.setStatus({
                status: 'error',
                error: `GitHub API error (${res.statusCode}): ${res.statusMessage}`,
              })
              return resolve(this.currentStatus)
            }

            try {
              const parsed = JSON.parse(data)
              const rawReleases = Array.isArray(parsed) ? parsed : [parsed]

              // Filter out drafts or releases without tags
              const validReleases = rawReleases.filter((r: any) => !r.draft && (r.tag_name || r.name))

              // Sort releases by semver descending (highest version first)
              validReleases.sort((a: any, b: any) => {
                const verA = a.tag_name || a.name || ''
                const verB = b.tag_name || b.name || ''
                return this.compareVersions(verB, verA)
              })

              // Find the latest release that actually has an installer or executable asset
              const release =
                validReleases.find((r: any) =>
                  Array.isArray(r.assets) &&
                  r.assets.some((a: any) => a.name.toLowerCase().includes('setup') && a.name.endsWith('.exe'))
                ) ||
                validReleases.find((r: any) =>
                  Array.isArray(r.assets) &&
                  r.assets.some((a: any) => a.name.endsWith('.exe'))
                ) ||
                validReleases[0]

              if (!release) {
                this.setStatus({ status: 'not-available' })
                return resolve(this.currentStatus)
              }

              const tagName = release.tag_name || release.name || ''
              const isNewer = this.isNewerVersion(tagName, currentVersion)

              if (isNewer) {
                // Find executable or installer in assets (prefer NSIS Setup installer for automated updates)
                const asset = Array.isArray(release.assets)
                  ? release.assets.find(
                      (a: { name: string }) =>
                        a.name.toLowerCase().includes('setup') && a.name.endsWith('.exe')
                    ) ||
                    release.assets.find(
                      (a: { name: string }) =>
                        a.name.endsWith('.exe') || a.name.endsWith('.zip') || a.name.endsWith('.msi')
                    )
                  : null

                // For private repos, asset.url with octet-stream header downloads the binary
                const downloadUrl = asset
                  ? (githubToken ? asset.url || asset.browser_download_url : asset.browser_download_url)
                  : release.html_url

                this.setStatus({
                  status: 'available',
                  latestVersion: tagName,
                  releaseName: release.name || tagName,
                  releaseNotes: release.body || '',
                  downloadUrl,
                })
              } else {
                this.setStatus({
                  status: 'not-available',
                  latestVersion: tagName,
                })
              }
              resolve(this.currentStatus)
            } catch (err) {
              this.setStatus({
                status: 'error',
                error: `Failed to parse release data: ${String(err)}`,
              })
              resolve(this.currentStatus)
            }
          })
        }
      )

      req.on('error', (err) => {
        this.setStatus({
          status: 'error',
          error: `Network error checking for updates: ${err.message}`,
        })
        resolve(this.currentStatus)
      })

      req.setTimeout(12000, () => {
        req.destroy()
        this.setStatus({
          status: 'error',
          error: 'Connection timeout checking for updates.',
        })
        resolve(this.currentStatus)
      })
    })
  }

  public async downloadUpdate(): Promise<{ success: boolean; filePath?: string; error?: string }> {
    const downloadUrl = this.currentStatus.downloadUrl
    if (!downloadUrl) {
      return { success: false, error: 'No download URL available' }
    }

    // If it's a web page URL instead of a direct file asset, open in browser
    if (!downloadUrl.includes('/assets/') && !downloadUrl.endsWith('.exe') && !downloadUrl.endsWith('.zip') && !downloadUrl.endsWith('.msi')) {
      await shell.openExternal(downloadUrl)
      return { success: true }
    }

    this.setStatus({ status: 'downloading', downloadProgress: 0 })

    const tempDir = os.tmpdir()
    const fileName = 'prompt-sidecar-setup-update.exe'
    const targetPath = path.join(tempDir, fileName)

    return new Promise((resolve) => {
      const file = fs.createWriteStream(targetPath)
      const githubToken = this.getGithubToken()

      const downloadFile = (urlStr: string) => {
        const url = new URL(urlStr)
        const isGithub = url.hostname.includes('github.com')
        const headers: Record<string, string> = {
          'User-Agent': 'Prompt-Sidecar-App',
          Accept: 'application/octet-stream',
        }

        // Only attach Authorization header to github.com, NOT when redirected to Amazon S3
        if (isGithub && githubToken && githubToken.trim()) {
          headers['Authorization'] = `Bearer ${githubToken.trim()}`
        }

        https
          .get({ hostname: url.hostname, path: url.pathname + url.search, headers }, (res) => {
            // Handle HTTP redirect (GitHub releases redirect to AWS S3)
            if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
              return downloadFile(res.headers.location)
            }

            if (res.statusCode && res.statusCode >= 400) {
              file.close()
              this.setStatus({ status: 'error', error: `Download failed (${res.statusCode})` })
              return resolve({ success: false, error: `Status ${res.statusCode}` })
            }

            const totalBytes = parseInt(res.headers['content-length'] || '0', 10)
            let receivedBytes = 0

            res.on('data', (chunk) => {
              receivedBytes += chunk.length
              if (totalBytes > 0) {
                const progress = Math.round((receivedBytes / totalBytes) * 100)
                this.setStatus({ status: 'downloading', downloadProgress: progress })
              }
            })

            res.pipe(file)

            file.on('finish', () => {
              file.close(() => {
                this.downloadedFilePath = targetPath
                this.setStatus({ status: 'ready', downloadProgress: 100 })
                resolve({ success: true, filePath: targetPath })
              })
            })
          })
          .on('error', (err) => {
            fs.unlink(targetPath, () => {})
            this.setStatus({ status: 'error', error: err.message })
            resolve({ success: false, error: err.message })
          })
      }

      downloadFile(downloadUrl)
    })
  }

  private downloadedFilePath?: string

  public getDownloadedFilePath(): string | undefined {
    return this.downloadedFilePath
  }

  public installUpdate(installerPath?: string): void {
    const fileToRun = installerPath || this.downloadedFilePath
    if (fileToRun && fs.existsSync(fileToRun)) {
      try {
        spawn(fileToRun, [], { detached: true, stdio: 'ignore' }).unref()
        app.quit()
        return
      } catch (e) {
        console.error('Failed to spawn installer:', e)
      }
    }
    
    if (this.currentStatus.downloadUrl) {
      shell.openExternal(this.currentStatus.downloadUrl)
    }
  }
}

export const updaterService = new UpdaterService()
