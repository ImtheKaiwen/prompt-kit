import React from 'react'
import {
  Sun,
  Moon,
  Monitor,
  Minus,
  Square,
  X,
  Pin,
  Minimize2,
  Maximize2,
  Sparkles,
  ArrowDownCircle,
  RotateCw,
} from 'lucide-react'
import logoBlack from '../../public/logo/prompt-sidecar-logo-black-transparent.png'
import logoWhite from '../../public/logo/prompt-sidecar-logo-white-transparent.png'
import { useUIStore } from '../../stores/uiStore'
import { IconButton } from '../common/IconButton'
import { cn } from '../../lib/utils'

export const TopBar: React.FC = () => {
  const {
    theme,
    setTheme,
    compactMode,
    toggleCompactMode,
    alwaysOnTop,
    toggleAlwaysOnTop,
    updateInfo,
    setShowUpdateModal,
  } = useUIStore()

  const handleMinimize = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    window.electronAPI?.window.minimize()
  }

  const handleMaximize = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    window.electronAPI?.window.maximize()
  }

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    window.electronAPI?.window.close()
  }

  const cycleTheme = () => {
    if (theme === 'system') setTheme('dark')
    else if (theme === 'dark') setTheme('light')
    else setTheme('system')
  }

  const getThemeIcon = () => {
    if (theme === 'dark') return <Moon className="w-3.5 h-3.5" />
    if (theme === 'light') return <Sun className="w-3.5 h-3.5" />
    return <Monitor className="w-3.5 h-3.5" />
  }

  return (
    <header className="h-10 border-b border-border bg-background flex items-center justify-between px-3 text-xs select-none app-drag-region z-50 shrink-0">
      {/* Left: App Brand with Logo */}
      <div className="flex items-center gap-2 text-text-primary font-medium tracking-tight">
        <div className="w-5 h-5 flex items-center justify-center shrink-0">
          <img
            src={logoBlack}
            alt="Logo"
            className="w-5 h-5 object-contain block dark:hidden"
          />
          <img
            src={logoWhite}
            alt="Logo"
            className="w-5 h-5 object-contain hidden dark:block"
          />
        </div>
        <span className="font-semibold text-[13px] tracking-tight">Prompt Sidecar</span>
      </div>

      {/* Center: Update Banner or Status */}
      <div className="app-no-drag flex items-center gap-2 font-normal">
        {updateInfo?.status === 'available' && (
          <button
            type="button"
            onClick={() => setShowUpdateModal(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-accent text-background text-[11px] font-medium hover:opacity-90 transition-opacity cursor-pointer shadow-xs animate-pulse"
          >
            <Sparkles className="w-3 h-3" />
            <span>Update {updateInfo.latestVersion}</span>
          </button>
        )}

        {updateInfo?.status === 'downloading' && (
          <button
            type="button"
            onClick={() => setShowUpdateModal(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface border border-border text-[11px] text-text-primary hover:bg-surface-hover cursor-pointer transition-colors"
          >
            <ArrowDownCircle className="w-3 h-3 animate-bounce" />
            <span>Downloading {updateInfo.downloadProgress ?? 0}%</span>
          </button>
        )}

        {updateInfo?.status === 'ready' && (
          <button
            type="button"
            onClick={() => setShowUpdateModal(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-green-600 text-white text-[11px] font-medium hover:bg-green-700 transition-colors cursor-pointer"
          >
            <RotateCw className="w-3 h-3" />
            <span>Restart & Install</span>
          </button>
        )}

        {(!updateInfo || (updateInfo.status !== 'available' && updateInfo.status !== 'downloading' && updateInfo.status !== 'ready')) && (
          <span className="text-text-muted text-[11px] hidden sm:inline">
            {compactMode ? 'Compact Mode' : 'Desktop Prompt Manager'}
          </span>
        )}
      </div>

      {/* Right: Controls */}
      <div className="flex items-center gap-1 app-no-drag">
        {/* Always On Top Toggle */}
        <IconButton
          size="sm"
          variant="ghost"
          onClick={toggleAlwaysOnTop}
          title={alwaysOnTop ? 'Disable Always On Top' : 'Enable Always On Top'}
          aria-label="Toggle always on top"
          className={cn(
            'transition-colors',
            alwaysOnTop
              ? 'text-text-primary bg-surface border border-border'
              : 'text-text-muted hover:text-text-primary'
          )}
        >
          <Pin
            className={cn(
              'w-3 h-3',
              alwaysOnTop && 'fill-current -rotate-45'
            )}
          />
        </IconButton>

        {/* Compact Mode Toggle */}
        <IconButton
          size="sm"
          variant="ghost"
          onClick={toggleCompactMode}
          title={compactMode ? 'Normal View' : 'Compact View'}
          aria-label="Toggle compact view"
          className={cn(
            'transition-colors',
            compactMode
              ? 'text-text-primary bg-surface border border-border'
              : 'text-text-muted hover:text-text-primary'
          )}
        >
          {compactMode ? (
            <Maximize2 className="w-3 h-3" />
          ) : (
            <Minimize2 className="w-3 h-3" />
          )}
        </IconButton>

        {/* Theme Switcher */}
        <IconButton
          size="sm"
          variant="ghost"
          onClick={cycleTheme}
          title={`Theme: ${theme.charAt(0).toUpperCase() + theme.slice(1)} (Click to switch)`}
          aria-label="Toggle theme"
          className="text-text-secondary hover:text-text-primary mr-1"
        >
          {getThemeIcon()}
        </IconButton>

        {/* Window controls (Electron) */}
        <div className="flex items-center border-l border-border pl-1 space-x-0.5 app-no-drag">
          <IconButton
            size="sm"
            variant="ghost"
            onClick={handleMinimize}
            aria-label="Minimize window"
            className="app-no-drag hover:bg-surface-hover text-text-secondary hover:text-text-primary"
          >
            <Minus className="w-3 h-3 pointer-events-none" />
          </IconButton>
          {!compactMode && (
            <IconButton
              size="sm"
              variant="ghost"
              onClick={handleMaximize}
              aria-label="Maximize window"
              className="app-no-drag hover:bg-surface-hover text-text-secondary hover:text-text-primary"
            >
              <Square className="w-2.5 h-2.5 pointer-events-none" />
            </IconButton>
          )}
          <IconButton
            size="sm"
            variant="ghost"
            onClick={handleClose}
            aria-label="Close window"
            className="app-no-drag hover:bg-red-500 hover:text-white text-text-secondary transition-colors"
          >
            <X className="w-3 h-3 pointer-events-none" />
          </IconButton>
        </div>
      </div>
    </header>
  )
}
