'use client'

import { cn } from '@/lib/utils/cn'
import { MonoValue } from '@/components/ui/mono-value'

export interface LabResultItem {
  testName: string
  value: string | number
  unit: string
  referenceRange: string
  status: 'normal' | 'low' | 'high' | 'critical'
}

export interface LabPanelData {
  panelName: string
  results: LabResultItem[]
}

interface LabResultsTableProps {
  panels: LabPanelData[]
  className?: string
}

const statusColors: Record<LabResultItem['status'], { text: string; bg: string }> = {
  normal:   { text: 'text-success', bg: 'bg-success/10' },
  low:      { text: 'text-warning', bg: 'bg-warning/10' },
  high:     { text: 'text-danger',  bg: 'bg-danger/10' },
  critical: { text: 'text-danger',  bg: 'bg-danger/15' },
}

const statusLabels: Record<LabResultItem['status'], string> = {
  normal: 'Normal',
  low: 'Low',
  high: 'High',
  critical: 'Critical',
}

export function LabResultsTable({ panels, className }: LabResultsTableProps) {
  return (
    <div className={cn('space-y-4', className)}>
      {panels.map((panel) => (
        <div key={panel.panelName} className="rounded-xl border border-border overflow-hidden">
          <div className="bg-bg-elevated px-4 py-2.5 border-b border-border-subtle">
            <h4 className="text-sm font-semibold text-text-primary">{panel.panelName}</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full" aria-label={`${panel.panelName} results`}>
              <thead>
                <tr className="border-b border-border-subtle bg-bg-base">
                  <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-text-muted">Test</th>
                  <th className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-text-muted">Value</th>
                  <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-text-muted">Unit</th>
                  <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-text-muted">Reference</th>
                  <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-text-muted">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {panel.results.map((row) => {
                  const colors = statusColors[row.status]
                  return (
                    <tr
                      key={row.testName}
                      className={cn(
                        'transition-colors',
                        row.status === 'critical' && 'bg-danger/5',
                        row.status === 'high' && 'bg-danger/[0.03]',
                        row.status === 'low' && 'bg-warning/[0.03]',
                      )}
                    >
                      <td className="px-4 py-2.5">
                        <span className="text-sm text-text-primary">{row.testName}</span>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <MonoValue
                          size="sm"
                          className={cn('font-bold', colors.text)}
                        >
                          {row.value}
                        </MonoValue>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="text-xs text-text-muted">{row.unit}</span>
                      </td>
                      <td className="px-4 py-2.5">
                        <MonoValue size="xs" className="text-text-muted">{row.referenceRange}</MonoValue>
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={cn(
                            'inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium',
                            colors.bg,
                            colors.text
                          )}
                        >
                          {statusLabels[row.status]}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  )
}
