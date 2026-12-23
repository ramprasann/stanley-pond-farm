import { createPortal } from 'react-dom'
import { useOverlay } from '@/context/OverlayContext'
import { Button } from './Button'

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'danger' | 'primary'
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'primary',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { portalHost } = useOverlay()
  if (!open || !portalHost) return null

  return createPortal(
    <div
      className="absolute inset-0 z-[60] flex items-center justify-center bg-[#172B22]/45 px-5"
      onClick={onCancel}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
    >
      <div
        className="w-full max-w-[330px] rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xl animate-screen-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="confirm-title" className="text-[16px] font-semibold text-[#172B22]">
          {title}
        </h3>
        <p className="mt-1.5 text-[13px] leading-relaxed text-[#52665C]">
          {description}
        </p>
        <div className="mt-5 flex gap-2.5">
          <Button variant="outline" size="md" fullWidth onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            variant={tone === 'danger' ? 'danger' : 'primary'}
            size="md"
            fullWidth
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    portalHost
  )
}
