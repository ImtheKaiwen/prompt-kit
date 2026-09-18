import React from 'react'
import { Sparkles, Download, CheckCircle2, RotateCw, X, AlertCircle } from 'lucide-react'
import { useUIStore } from '../../stores/uiStore'
import { Button } from './Button'

export const UpdateModal: React.FC = () => {
  const {
    updateInfo,
    showUpdateModal,
    setShowUpdateModal,
    downloadUpdate,
    installUpdate,
  } = useUIStore()

  if (!showUpdateModal || !updateInfo) return null

  const progress = updateInfo.downloadProgress ?? 0
  const isDownloading = updateInfo.status === 'downloading'
  const isReady = updateInfo.status === 'ready'
  const isAvailable = updateInfo.status === 'available'
  const isError = updateInfo.status === 'error'

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-surface border border-border rounded-modal p-6 max-w-md w-full space-y-5 shadow-2xl text-text-primary animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-text-primary">
              {isReady ? (
                <CheckCircle2 className="w-5 h-5 text-green-500" />
              ) : isDownloading ? (
                <Download className="w-5 h-5 animate-bounce" />
              ) : (
                <Sparkles className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="font-semibold text-sm tracking-tight text-text-primary">
                {isReady
                  ? 'Güncelleme Hazır'
                  : isDownloading
                  ? 'Güncelleme İndiriliyor'
                  : 'Yeni Güncelleme Mevcut'}
              </h3>
              <p className="text-xs text-text-secondary">
                Prompt Sidecar {updateInfo.latestVersion || ''}
              </p>
            </div>
          </div>
          {!isDownloading && (
            <button
              type="button"
              onClick={() => setShowUpdateModal(false)}
              className="p-1 rounded text-text-muted hover:text-text-primary text-xs cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Body Content */}
        <div className="space-y-4 text-xs">
          {/* Release Notes / Description */}
          {updateInfo.releaseNotes && (
            <div className="bg-background border border-border rounded-lg p-3 max-h-32 overflow-y-auto space-y-1 text-text-secondary leading-relaxed">
              <span className="font-medium text-text-primary block text-[11px]">Sürüm Notları:</span>
              <p className="whitespace-pre-wrap">{updateInfo.releaseNotes}</p>
            </div>
          )}

          {/* Downloading Progress Bar */}
          {isDownloading && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-[11px] font-medium">
                <span className="text-text-primary flex items-center gap-1.5">
                  <Download className="w-3.5 h-3.5 animate-pulse" />
                  İndiriliyor...
                </span>
                <span className="font-mono text-text-primary text-xs">%{progress}</span>
              </div>
              <div className="w-full h-2.5 bg-background border border-border rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent transition-all duration-200 rounded-full"
                  style={{ width: `${Math.max(progress, 3)}%` }}
                />
              </div>
              <p className="text-[11px] text-text-muted text-center pt-1">
                İndirme tamamlandığında uygulama tek tıkla güncellenecektir.
              </p>
            </div>
          )}

          {/* Ready State */}
          {isReady && (
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3 text-center space-y-1">
              <p className="font-medium text-green-600 dark:text-green-400 text-xs">
                ✓ En son sürüm başarıyla indirildi.
              </p>
              <p className="text-[11px] text-text-muted">
                Uygulama yeniden başlatılarak yeni sürüme güncellenecektir.
              </p>
            </div>
          )}

          {/* Error State */}
          {isError && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 flex items-start gap-2 text-red-600 dark:text-red-400 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">İndirme sırasında bir hata oluştu</p>
                <p className="text-[11px] opacity-90">{updateInfo.error}</p>
              </div>
            </div>
          )}
        </div>

        {/* Actions Footer */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
          {!isDownloading && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setShowUpdateModal(false)}
            >
              {isReady ? 'Daha Sonra' : 'Kapat'}
            </Button>
          )}

          {isAvailable && (
            <Button
              size="sm"
              variant="primary"
              onClick={() => downloadUpdate()}
              className="gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Güncellemeyi İndir</span>
            </Button>
          )}

          {isReady && (
            <Button
              size="sm"
              variant="primary"
              onClick={() => installUpdate()}
              className="gap-1.5 bg-green-600 hover:bg-green-700 text-white"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Yeniden Başlat ve Yükle</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
