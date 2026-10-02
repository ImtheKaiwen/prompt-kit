import React from 'react'
import { FileUp, Sparkles } from 'lucide-react'

interface DropZoneOverlayProps {
  isVisible: boolean
}

export const DropZoneOverlay: React.FC<DropZoneOverlayProps> = ({ isVisible }) => {
  if (!isVisible) return null

  return (
    <div className="fixed inset-0 z-50 pointer-events-none bg-background/80 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-150">
      <div className="max-w-md w-full border-2 border-dashed border-accent bg-surface/90 rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-2xl">
        <div className="w-14 h-14 rounded-full bg-accent/10 text-accent flex items-center justify-center mb-4 animate-bounce">
          <FileUp className="w-7 h-7" />
        </div>
        <h3 className="text-base font-semibold text-text-primary tracking-tight mb-1 flex items-center gap-1.5">
          <span>Markdown Dosyalarını Buraya Bırakın</span>
          <Sparkles className="w-4 h-4 text-accent" />
        </h3>
        <p className="text-xs text-text-secondary leading-relaxed max-w-xs">
          Bıraktığınız <span className="font-mono text-text-primary font-medium">.md</span> dosyaları otomatik ayrıştırılarak mevcut projenize prompt olarak eklenecektir.
        </p>
      </div>
    </div>
  )
}
