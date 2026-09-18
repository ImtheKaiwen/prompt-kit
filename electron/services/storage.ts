import Store from 'electron-store'

export interface StorageSchema {
  projects: unknown[]
  prompts: unknown[]
  settings: Record<string, unknown>
  [key: string]: unknown
}

export class StorageService {
  private store: Store<StorageSchema>

  constructor() {
    this.store = new Store<StorageSchema>({
      name: 'prompt-sidecar-data',
      defaults: {
        projects: [],
        prompts: [],
        settings: {
          theme: 'system',
          alwaysOnTop: false,
        },
      },
    })
  }

  public get<T>(key: string, defaultValue?: T): T {
    const val = this.store.get(key)
    return (val !== undefined ? val : defaultValue) as T
  }

  public set(key: string, value: unknown): void {
    this.store.set(key, value)
  }

  public delete(key: string): void {
    this.store.delete(key as keyof StorageSchema)
  }

  public has(key: string): boolean {
    return this.store.has(key as keyof StorageSchema)
  }

  public clear(): void {
    this.store.clear()
  }
}

export const storageService = new StorageService()
