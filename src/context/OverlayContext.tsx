import React, { createContext, useCallback, useContext, useState } from 'react'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'
import { cn } from '@/utils/cn'

export type ToastTone = 'success' | 'error' | 'info'

export interface ToastMessage {
  id: string
  title: string
  description?: string
  tone: ToastTone
}

interface OverlayContextValue {
  portalHost: HTMLDivElement | null
  setPortalHost: (node: HTMLDivElement | null) => void
  showToast: (title: string, tone?: ToastTone, description?: string) => void
  toasts: ToastMessage[]
  dismissToast: (id: string) => void
}

const OverlayContext = createContext<OverlayContextValue | null>(null)

export function OverlayProvider({ children }: { children: React.ReactNode }) {
  const [portalHost, setPortalHost] = useState<HTMLDivElement | null>(null)
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const showToast = useCallback(
    (title: string, tone: ToastTone = 'info', description?: string) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
      setToasts((prev) => [...prev.slice(-2), { id, title, description, tone }])
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id))
      }, 3600)
    },
    []
  )

  return (
    <OverlayContext.Provider value={{ portalHost, setPortalHost, showToast, toasts, dismissToast }}>
      {children}
    </OverlayContext.Provider>
  )
}

export function useOverlay() {
  const ctx = useContext(OverlayContext)
  if (!ctx) throw new Error('useOverlay must be used within OverlayProvider')
  return ctx
}

export function ToastViewport() {
  const { toasts, dismissToast } = useOverlay()
  if (toasts.length === 0) return null

  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute inset-x-3 top-3 z-[70] flex flex-col gap-2"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={cn(
            'pointer-events-auto flex items-start gap-2.5 rounded-xl border bg-white px-3.5 py-3 shadow-md animate-screen-enter',
            toast.tone === 'success' && 'border-[#CBEAD9]',
            toast.tone === 'error' && 'border-[#F5CCC9]',
            toast.tone === 'info' && 'border-[#E5E0D5]'
          )}
        >
          {toast.tone === 'success' && (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1F7A4C]" />
          )}
          {toast.tone === 'error' && (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B42318]" />
          )}
          {toast.tone === 'info' && (
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1E4D3B]" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium text-[#172B22]">{toast.title}</p>
            {toast.description && (
              <p className="mt-0.5 text-[12px] text-[#52665C]">{toast.description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#52665C] hover:bg-[#FAF8F2] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  )
}
