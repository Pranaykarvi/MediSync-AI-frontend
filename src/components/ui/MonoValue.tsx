'use client'

import { cn } from '@/lib/utils'

export type MonoValueSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'base' | '2xl'
export type MonoValueColor =
  | 'default'
  | 'success'
  | 'warning'
  | 'danger'
  | 'muted'
  | 'primary'
  | 'accent'

export interface MonoValueProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode
  size?: MonoValueSize
  color?: MonoValueColor
  className?: string
}

const sizeMap: Record<MonoValueSize, string> = {
  xs: 'text-xs',
  sm: 'text-sm',
  md: 'text-base',
  base: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
  '2xl': 'text-2xl',
}

const colorMap: Record<MonoValueColor, string> = {
  default: 'text-foreground',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  muted: 'text-tertiary',
  primary: 'text-foreground',
  accent: 'text-foreground',
}

export function MonoValue({
  children,
  size = 'sm',
  color = 'default',
  className,
  ...props
}: MonoValueProps) {
  return (
    <span
      className={cn(
        'font-mono tabular-nums tracking-tight',
        sizeMap[size],
        colorMap[color],
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}
