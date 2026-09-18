class ClientStorageService {
  public async get<T>(key: string, defaultValue?: T): Promise<T> {
    if (typeof window !== 'undefined' && window.electronAPI?.storage) {
      try {
        return (await window.electronAPI.storage.get(key, defaultValue)) as T
      } catch (err) {
        console.error(`[StorageService] Failed to get key "${key}" from Electron store:`, err)
      }
    }

    // Fallback to browser localStorage for dev/preview
    try {
      const raw = localStorage.getItem(`prompt-sidecar:${key}`)
      if (raw !== null) {
        return JSON.parse(raw) as T
      }
    } catch {
      // ignore parse errors
    }
    return defaultValue as T
  }

  public async set(key: string, value: unknown): Promise<void> {
    if (typeof window !== 'undefined' && window.electronAPI?.storage) {
      try {
        await window.electronAPI.storage.set(key, value)
        return
      } catch (err) {
        console.error(`[StorageService] Failed to set key "${key}" in Electron store:`, err)
      }
    }

    try {
      localStorage.setItem(`prompt-sidecar:${key}`, JSON.stringify(value))
    } catch (err) {
      console.error(`[StorageService] Fallback localStorage set failed:`, err)
    }
  }

  public async delete(key: string): Promise<void> {
    if (typeof window !== 'undefined' && window.electronAPI?.storage) {
      try {
        await window.electronAPI.storage.delete(key)
        return
      } catch (err) {
        console.error(`[StorageService] Failed to delete key "${key}":`, err)
      }
    }

    localStorage.removeItem(`prompt-sidecar:${key}`)
  }

  public async has(key: string): Promise<boolean> {
    if (typeof window !== 'undefined' && window.electronAPI?.storage) {
      try {
        return await window.electronAPI.storage.has(key)
      } catch {
        return false
      }
    }

    return localStorage.getItem(`prompt-sidecar:${key}`) !== null
  }

  public async clear(): Promise<void> {
    if (typeof window !== 'undefined' && window.electronAPI?.storage) {
      try {
        await window.electronAPI.storage.clear()
        return
      } catch (err) {
        console.error(`[StorageService] Failed to clear:`, err)
      }
    }

    localStorage.clear()
  }
}

export const storage = new ClientStorageService()
