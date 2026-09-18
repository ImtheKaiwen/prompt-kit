import { BrowserWindow } from 'electron'

let compactWindow: BrowserWindow | null = null

export function getCompactWindow(): BrowserWindow | null {
  return compactWindow
}

// Compact window will be implemented in Phase 5 per project plan
export function createCompactWindow(): BrowserWindow | null {
  return null
}
