import React from 'react'
import { ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { cn } from '@/utils/cn'

interface AppHeaderProps {
  title: string
  subtitle?: string
  showBack?: boolean
  onBack?: () => void
  rightSlot?: React.ReactNode
  className?: string
}

export function AppHeader({
  title,
  subtitle,
  showBack = false,
  onBack,
  rightSlot,
  className,
}: AppHeaderProps) {
  const navigate = useNavigate()

  const handleBack = () => {
    if (onBack) {
      onBack()
    } else {
      navigate(-1)
    }
  }

  return (
    <header
      className={cn(
        'shrink-0 border-b border-[#E5E0D5] bg-white px-4 pt-[max(12px,env(safe-area-inset-top,0px))] pb-3',
        className
      )}
    >
      <div className="flex items-center justify-between gap-3 min-h-[36px]">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {showBack && (
            <button
              type="button"
              onClick={handleBack}
              aria-label="Go back"
              className="-ml-1.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#172B22] hover:bg-[#FAF8F2] active:bg-[#F0ECE1] cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[17px] font-semibold tracking-tight text-[#172B22]">
              {title}
            </h1>
            {subtitle && (
              <p className="truncate text-[12px] text-[#52665C]">{subtitle}</p>
            )}
          </div>
        </div>
        {rightSlot && <div className="flex items-center gap-1.5 shrink-0">{rightSlot}</div>}
      </div>
    </header>
  )
}
