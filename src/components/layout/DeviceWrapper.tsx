import React, { useEffect, useState } from 'react'
import { Smartphone, Monitor, RotateCcw, WifiOff } from 'lucide-react'
import { ToastViewport, useOverlay } from '@/context/OverlayContext'
import { cn } from '@/utils/cn'

interface DeviceWrapperProps {
  children: React.ReactNode
  showFrame: boolean
  onToggleFrame: () => void
  onResetDemo?: () => void
}

export function DeviceWrapper({
  children,
  showFrame,
  onToggleFrame,
  onResetDemo,
}: DeviceWrapperProps) {
  const { setPortalHost } = useOverlay()
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  )
  const [isStandalone, setIsStandalone] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(display-mode: standalone)').matches
      : false
  )

  useEffect(() => {
    const onOnline = () => setIsOnline(true)
    const onOffline = () => setIsOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)

    const mq = window.matchMedia('(display-mode: standalone)')
    const handleMq = (e: MediaQueryListEvent) => setIsStandalone(e.matches)
    mq.addEventListener('change', handleMq)

    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
      mq.removeEventListener('change', handleMq)
    }
  }, [])

  const frameActiveOnDesktop = showFrame && !isStandalone

  return (
    <div
      className={cn(
        'w-full h-[100dvh] bg-[#FAF8F2] overflow-hidden transition-colors duration-200',
        frameActiveOnDesktop
          ? 'md:min-h-screen md:h-auto md:bg-[#EAE5D9] md:py-5 md:px-4 md:flex md:flex-col md:items-center md:justify-center'
          : 'md:flex md:flex-col md:items-center md:justify-center'
      )}
    >
      <div
        className={cn(
          'relative flex flex-col overflow-hidden bg-[#FAF8F2] min-w-0 max-w-full',
          'w-full h-[100dvh] max-h-[100dvh]',
          frameActiveOnDesktop
            ? 'md:w-[390px] md:h-[844px] md:max-h-[92vh] md:rounded-[40px] md:border-[7px] md:border-[#18221D] md:ring-1 md:ring-black/20 md:shadow-[0_20px_60px_rgba(0,0,0,0.22),0_8px_20px_rgba(0,0,0,0.10)]'
            : 'md:w-full md:max-w-[440px] md:h-[100dvh] md:border-x md:border-[#E5E0D5]'
        )}
      >
        {!isOnline && (
          <div
            role="status"
            className="flex items-center justify-center gap-1.5 bg-[#FEF5E1] px-3 py-1.5 text-[12px] font-medium text-[#9A6700] border-b border-[#F5DFAA] shrink-0"
          >
            <WifiOff className="h-3.5 w-3.5 shrink-0" />
            <span>Offline mode — viewing cached farm details</span>
          </div>
        )}

        <div
          ref={setPortalHost}
          className="relative flex flex-1 flex-col min-w-0 w-full overflow-hidden bg-[#FAF8F2]"
        >
          <ToastViewport />
          {children}
        </div>

        {frameActiveOnDesktop && (
          <div className="hidden md:block absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-[#172B22]/20 rounded-full z-50 pointer-events-none" />
        )}
      </div>

      {!isStandalone && (
        <div className="hidden md:flex fixed bottom-4 right-4 z-40 items-center gap-1.5">
          {onResetDemo && (
            <button
              type="button"
              onClick={onResetDemo}
              title="Reset Demo Data"
              className="inline-flex h-8 items-center gap-1 rounded-full border border-[#D9D2C5] bg-white/95 px-2.5 text-[11px] font-medium text-[#52665C] shadow-xs hover:bg-white hover:text-[#172B22] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset Demo</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleFrame}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#D9D2C5] bg-white/95 px-3 text-[11px] font-medium text-[#1E4D3B] shadow-xs hover:bg-white cursor-pointer"
          >
            {showFrame ? (
              <>
                <Monitor className="h-3 w-3" />
                <span>Hide Frame</span>
              </>
            ) : (
              <>
                <Smartphone className="h-3 w-3" />
                <span>Show Frame</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  )
}
