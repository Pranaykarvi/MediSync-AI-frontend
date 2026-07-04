'use client'

import { cn } from '@/lib/utils/cn'

interface SkeletonProps {
  className?: string
}

function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse rounded bg-[var(--color-bg-elevated)]',
        className
      )}
      aria-hidden
    />
  )
}

export function CardSkeleton() {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-5 space-y-3">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-3 w-2/3" />
    </div>
  )
}

export function TableRowSkeleton({ cols = 6 }: { cols?: number }) {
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

export function TableSkeleton({ rows = 5, cols = 6 }: { rows?: number; cols?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <TableRowSkeleton key={i} cols={cols} />
      ))}
    </>
  )
}

export function ChartSkeleton({ height = 300 }: { height?: number }) {
  return (
    <div
      className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] animate-pulse"
      style={{ height }}
      aria-hidden
    />
  )
}

export function PageSkeleton() {
  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-9 w-32" />
      </div>
      <div className="grid grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <CardSkeleton key={i} />)}
      </div>
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-5">
        <Skeleton className="h-4 w-48 mb-4" />
        <table className="w-full">
          <TableSkeleton rows={8} cols={6} />
        </table>
      </div>
    </div>
  )
}

/** Variant-aware skeleton loader for cards, tables, and charts */
export function LoadingSkeleton({
  variant = 'page',
  rows,
  cols,
  height,
}: {
  variant?: 'page' | 'card' | 'table' | 'chart'
  rows?: number
  cols?: number
  height?: number
}) {
  if (variant === 'card') return <CardSkeleton />
  if (variant === 'table') return <TableSkeleton rows={rows} cols={cols} />
  if (variant === 'chart') return <ChartSkeleton height={height} />
  return <PageSkeleton />
}
