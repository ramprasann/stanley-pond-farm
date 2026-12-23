import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

export type BadgeTone = 'neutral' | 'primary' | 'sunflower' | 'success' | 'warning' | 'error'

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-[#F3EFE6] text-[#52665C] border-[#E5E0D5]',
  primary: 'bg-[#EAF2EE] text-[#1E4D3B] border-[#C8DDD2]',
  sunflower: 'bg-[#FEF6DF] text-[#8B5E00] border-[#F3DC96]',
  success: 'bg-[#E7F5EE] text-[#1F7A4C] border-[#CBEAD9]',
  warning: 'bg-[#FEF5E1] text-[#9A6700] border-[#F5DFAA]',
  error: 'bg-[#FEF0EF] text-[#B42318] border-[#F5CCC9]',
}

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode
  tone?: BadgeTone
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-tight whitespace-nowrap',
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  )
}

export function Card({
  children,
  className,
  onClick,
}: {
  children: ReactNode
  className?: string
  onClick?: () => void
}) {
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          'w-full text-left rounded-2xl border border-[#E5E0D5] bg-white p-4 transition-colors duration-150 active:bg-[#FAF8F2] cursor-pointer',
          className
        )}
      >
        {children}
      </button>
    )
  }

  return (
    <div className={cn('rounded-2xl border border-[#E5E0D5] bg-white p-4', className)}>
      {children}
    </div>
  )
}

export function SectionHeader({
  title,
  actionLabel,
  onAction,
}: {
  title: string
  actionLabel?: string
  onAction?: () => void
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-[15px] font-semibold tracking-tight text-[#172B22]">{title}</h2>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="min-h-[36px] px-1 text-[13px] font-medium text-[#1E4D3B] hover:underline cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
