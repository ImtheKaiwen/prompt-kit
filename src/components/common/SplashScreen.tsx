import React, { useEffect, useState } from 'react'
import logoBlack from '../../public/logo/kaiwen-logo-transparent.png'
import logoWhite from '../../public/logo/kaiwen-logo-transparent-white.png'

interface SplashScreenProps {
  onFinish?: () => void
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [stage, setStage] = useState<'fade-in' | 'visible' | 'fade-out' | 'hidden'>('fade-in')

  useEffect(() => {
    // 1. Fade in smoothly (0 - 300ms)
    const t1 = setTimeout(() => {
      setStage('visible')
    }, 50)

    // 2. Start fade out at 1300ms
    const t2 = setTimeout(() => {
      setStage('fade-out')
    }, 1350)

    // 3. Remove completely at 1800ms
    const t3 = setTimeout(() => {
      setStage('hidden')
      onFinish?.()
    }, 1800)

    // Allow user to click to skip
    const handleSkip = () => {
      setStage('fade-out')
      setTimeout(() => {
        setStage('hidden')
        onFinish?.()
      }, 250)
    }

    window.addEventListener('keydown', handleSkip, { once: true })
    window.addEventListener('mousedown', handleSkip, { once: true })

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
      window.removeEventListener('keydown', handleSkip)
      window.removeEventListener('mousedown', handleSkip)
    }
  }, [onFinish])

  if (stage === 'hidden') return null

  return (
    <div
      className={`fixed inset-0 z-[9999] bg-background flex flex-col items-center justify-center select-none transition-opacity duration-500 ease-out ${
        stage === 'fade-out'
          ? 'opacity-0 pointer-events-none'
          : stage === 'fade-in'
          ? 'opacity-0'
          : 'opacity-100'
      }`}
    >
      <div
        className={`flex flex-col items-center justify-center transition-all duration-700 ease-out ${
          stage === 'visible'
            ? 'scale-100 translate-y-0 opacity-100'
            : stage === 'fade-in'
            ? 'scale-90 translate-y-2 opacity-0'
            : 'scale-98 -translate-y-1 opacity-0'
        }`}
      >
        {/* Brand Logo */}
        <div className="w-16 h-16 relative flex items-center justify-center mb-3">
          <img
            src={logoBlack}
            alt="kaiwen"
            className="w-16 h-16 object-contain block dark:hidden drop-shadow-xs"
          />
          <img
            src={logoWhite}
            alt="kaiwen"
            className="w-16 h-16 object-contain hidden dark:block drop-shadow-xs"
          />
        </div>

        {/* Studio / Author Wordmark */}
        <span className="font-medium text-[13px] tracking-[0.32em] uppercase text-text-primary">
          kaiwen
        </span>
      </div>
    </div>
  )
}
