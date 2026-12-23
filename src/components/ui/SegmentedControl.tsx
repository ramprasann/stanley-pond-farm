import { cn } from '@/utils/cn'

export interface SegmentOption<T extends string> {
  value: T
  label: string
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: SegmentOption<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
}) {
  return (
    <div
      role="tablist"
      className={cn(
        'grid rounded-xl border border-[#E5E0D5] bg-[#F3EFE6] p-1 gap-1',
        className
      )}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'min-h-[38px] rounded-lg px-2.5 text-[13px] font-medium transition-all cursor-pointer truncate',
              active
                ? 'bg-white text-[#1E4D3B] shadow-xs'
                : 'text-[#52665C] hover:text-[#172B22]'
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
