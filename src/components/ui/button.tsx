import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/utils/cn'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-medium transition-all duration-150 cursor-pointer disabled:pointer-events-none disabled:opacity-50 select-none',
  {
    variants: {
      variant: {
        primary:
          'bg-gradient-to-r from-[#2563EB] to-[#0891B2] text-white shadow-lg shadow-blue-950/50 hover:brightness-110 active:scale-[0.99]',
        secondary:
          'bg-[#13264B] text-slate-100 border border-white/12 hover:bg-[#193260] hover:border-cyan-400/30',
        outline:
          'bg-transparent text-slate-100 border border-slate-600/70 hover:bg-white/5 hover:border-cyan-400/50',
        ghost: 'bg-transparent text-slate-300 hover:text-white hover:bg-white/6',
        violet:
          'bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white shadow-lg shadow-violet-950/40 hover:brightness-110 active:scale-[0.99]',
        presentation:
          'bg-cyan-400/12 text-cyan-200 border border-cyan-400/35 hover:bg-cyan-400/20 hover:border-cyan-300/60',
      },
      size: {
        sm: 'h-9 px-3.5 text-sm',
        md: 'h-11 px-5 text-sm',
        lg: 'h-12 px-6 text-base',
        xl: 'h-14 px-7 text-base font-semibold',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    )
  },
)
Button.displayName = 'Button'

export { buttonVariants }
