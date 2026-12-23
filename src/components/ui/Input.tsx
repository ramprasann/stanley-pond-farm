import React from 'react'
import { cn } from '@/utils/cn'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  rightSlot?: React.ReactNode
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, rightSlot, id, ...props }, ref) => {
    const inputId = id || React.useId()
    return (
      <div className="space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-[13px] font-medium text-[#172B22]"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full min-h-[44px] rounded-xl border bg-white px-3.5 py-2.5 text-[14px] text-[#172B22] placeholder:text-[#6E8076] transition-colors',
              error
                ? 'border-[#B42318] focus:border-[#B42318]'
                : 'border-[#DDD6C8] focus:border-[#1E4D3B]',
              rightSlot ? 'pr-11' : '',
              className
            )}
            {...props}
          />
          {rightSlot && (
            <div className="absolute right-1.5 flex items-center">{rightSlot}</div>
          )}
        </div>
        {error && <p className="text-[12px] text-[#B42318]">{error}</p>}
        {!error && hint && <p className="text-[12px] text-[#52665C]">{hint}</p>}
      </div>
    )
  }
)
Input.displayName = 'Input'

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const inputId = id || React.useId()
    return (
      <div className="space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-[13px] font-medium text-[#172B22]"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            'w-full min-h-[88px] rounded-xl border bg-white px-3.5 py-2.5 text-[14px] text-[#172B22] placeholder:text-[#6E8076] transition-colors resize-y',
            error
              ? 'border-[#B42318] focus:border-[#B42318]'
              : 'border-[#DDD6C8] focus:border-[#1E4D3B]',
            className
          )}
          {...props}
        />
        {error && <p className="text-[12px] text-[#B42318]">{error}</p>}
      </div>
    )
  }
)
Textarea.displayName = 'Textarea'
