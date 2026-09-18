import { clipboard } from 'electron'

export class ClipboardService {
  public writeText(text: string): void {
    clipboard.writeText(text)
  }

  public readText(): string {
    return clipboard.readText()
  }
}

export const clipboardService = new ClipboardService()
