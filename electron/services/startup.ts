import { app } from 'electron'

export class StartupService {
  public setLaunchAtStartup(openAtLogin: boolean): boolean {
    try {
      app.setLoginItemSettings({
        openAtLogin,
        openAsHidden: true,
      })
      return true
    } catch (err) {
      console.error('[StartupService] Error setting login items:', err)
      return false
    }
  }

  public getLaunchAtStartup(): boolean {
    try {
      const settings = app.getLoginItemSettings()
      return settings.openAtLogin
    } catch {
      return false
    }
  }
}

export const startupService = new StartupService()
