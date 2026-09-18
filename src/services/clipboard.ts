class ClientClipboardService {
  public async writeText(text: string): Promise<boolean> {
    if (typeof window !== 'undefined' && window.electronAPI?.clipboard) {
      try {
        await window.electronAPI.clipboard.writeText(text)
        return true
      } catch (err) {
        console.error('[ClipboardService] Electron clipboard write error:', err)
      }
    }

    if (navigator?.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text)
        return true
      } catch (err) {
        console.error('[ClipboardService] Navigator clipboard write error:', err)
      }
    }

    return false
  }

  public async readText(): Promise<string> {
    if (typeof window !== 'undefined' && window.electronAPI?.clipboard) {
      try {
        return await window.electronAPI.clipboard.readText()
      } catch (err) {
        console.error('[ClipboardService] Electron clipboard read error:', err)
      }
    }

    if (navigator?.clipboard?.readText) {
      try {
        return await navigator.clipboard.readText()
      } catch (err) {
        console.error('[ClipboardService] Navigator clipboard read error:', err)
      }
    }

    return ''
  }
}

export const clipboard = new ClientClipboardService()
