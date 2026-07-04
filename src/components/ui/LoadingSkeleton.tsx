'use client'

import { cn } from '@/lib/utils'

export type LoadingSkeletonVariant = 'page' | 'card' | 'table' | 'chart'

export interface LoadingSkeletonProps {
  variant?: LoadingSkeletonVariant
  rows?: number
  cols?: number
  height?: number
  className?: string
}

function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn('animate-pulse rounded-md bg-bg-elevated', className)}
      aria-hidden
    />
  )
}

function CardSkeleton() {
  return (
    <div className="rounded-lg border border-border-subtle bg-bg-surface p-5 space-y-3 shadow-card">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-3 w-2/3" />
    </div>
  )
}

function TableRowSkeleton({ cols }: { cols: number }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <Skeleton className={cn('h-4', i === 0 ? 'w-32' : 'w-20')} />
        </td>
      ))}
    </tr>
  )
}

function TableSkeleton({ rows, cols }: { rows: number; cols: number }) {
  return (
    <table className="w-full">
      <tbody>
        {Array.from({ length: rows }).map((_, i) => (
          <TableRowSkeleton key={i} cols={cols} />
        ))}
      </tbody>
    </table>
  )
}

function ChartSkeleton({ height }: { height: number }) {
  return (
    <div
      className="rounded-lg border border-border-subtle bg-bg-surface animate-pulse shadow-card"
      style={{ height }}
      aria-hidden
    />
  )
}

function PageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-9 w-32" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
      <div className="rounded-lg border border-border-subtle bg-bg-surface p-5 shadow-card">
        <Skeleton className="h-4 w-48 mb-4" />
        <TableSkeleton rows={8} cols={6} />
      </div>
    </div>
  )
}

export function LoadingSkeleton({
  variant = 'page',
  rows = 5,
  cols = 6,
  height = 300,
  className,
}: LoadingSkeletonProps) {
  const content = (() => {
    switch (variant) {
      case 'card':
        return <CardSkeleton />
      case 'table':
        return <TableSkeleton rows={rows} cols={cols} />
      case 'chart':
        return <ChartSkeleton height={height} />
      default:
        return <PageSkeleton />
    }
  })()

  return <div className={cn(className)}>{content}</div>
}
