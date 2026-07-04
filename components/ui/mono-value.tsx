'use client'

import { cn } from '@/lib/utils/cn'

interface MonoValueProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode
  className?: string
  size?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl'
}

const sizeMap = {
  xs: 'text-xs',
  sm: 'text-sm',
  base: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
  '2xl': 'text-2xl',
  '3xl': 'text-3xl',
}

export function MonoValue({ children, className, size = 'sm', style, ...props }: MonoValueProps) {
  return (
    <span
      className={cn(
        'font-mono tracking-tight',
        sizeMap[size],
        className
      )}
      style={{ fontFamily: 'var(--font-jetbrains-mono, "JetBrains Mono", monospace)', ...style }}
      {...props}
    >
      {children}
    </span>
  )
}
