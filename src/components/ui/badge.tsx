import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/utils/cn'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium tracking-wide border',
  {
    variants: {
      variant: {
        default: 'bg-blue-500/12 text-blue-200 border-blue-400/25',
        chemistry: 'bg-blue-500/15 text-blue-200 border-blue-400/30',
        libras: 'bg-violet-500/15 text-violet-200 border-violet-400/30',
        inclusive: 'bg-cyan-500/15 text-cyan-200 border-cyan-400/30',
        success: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/30',
        warning: 'bg-amber-500/15 text-amber-200 border-amber-400/30',
        neutral: 'bg-white/6 text-slate-300 border-white/12',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
