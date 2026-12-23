import React, { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useOverlay } from '@/context/OverlayContext'
import { cn } from '@/utils/cn'

interface BottomSheetProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: React.ReactNode
  className?: string
}

export function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  className,
}: BottomSheetProps) {
  const { portalHost } = useOverlay()

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open || !portalHost) return null

  return createPortal(
    <div
      className="absolute inset-0 z-50 flex items-end justify-center bg-[#172B22]/40 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={cn(
          'w-full max-h-[88%] flex flex-col rounded-t-3xl border-t border-[#E5E0D5] bg-white shadow-xl animate-screen-enter pb-[env(safe-area-inset-bottom,0px)]',
          className
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center pt-2.5 pb-1">
          <div className="h-1 w-10 rounded-full bg-[#DDD6C8]" />
        </div>
        <div className="flex items-start justify-between gap-3 border-b border-[#EFECE4] px-4 pb-3 pt-1">
          <div className="min-w-0">
            <h3 className="text-[16px] font-semibold text-[#172B22]">{title}</h3>
            {subtitle && (
              <p className="mt-0.5 text-[12px] text-[#52665C]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FAF8F2] text-[#52665C] hover:bg-[#EFECE4] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mobile-scroll flex-1 px-4 py-4">{children}</div>
      </div>
    </div>,
    portalHost
  )
}
