import React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'
import { cn } from '@/utils/cn'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors duration-150 cursor-pointer select-none disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#1E4D3B] focus-visible:outline-offset-2',
  {
    variants: {
      variant: {
        primary: 'bg-[#1E4D3B] text-white hover:bg-[#173D2E] active:bg-[#133226]',
        secondary: 'bg-[#EAF2EE] text-[#1E4D3B] hover:bg-[#DCE9E2]',
        sunflower: 'bg-[#E6A817] text-[#172B22] hover:bg-[#D49812] font-semibold',
        outline: 'border border-[#D9D2C5] bg-white text-[#172B22] hover:bg-[#FAF8F2]',
        ghost: 'text-[#1E4D3B] hover:bg-[#EAF2EE]/70',
        danger: 'bg-[#B42318] text-white hover:bg-[#931C13]',
      },
      size: {
        sm: 'min-h-[40px] px-3.5 text-[13px]',
        md: 'min-h-[44px] px-4 text-[14px]',
        lg: 'min-h-[48px] px-5 text-[15px]',
        icon: 'h-11 w-11 shrink-0',
      },
      fullWidth: {
        true: 'w-full',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, fullWidth, loading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(buttonVariants({ variant, size, fullWidth }), className)}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" />}
        {children}
      </button>
    )
  }
)
Button.displayName = 'Button'
