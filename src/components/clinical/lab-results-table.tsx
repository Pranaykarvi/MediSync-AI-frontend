'use client'

import { cn } from '@/lib/utils/cn'
import { MonoValue } from '@/components/ui/MonoValue'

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

const statusColors: Record<LabResultItem['status'], { text: string; pill: string }> = {
  normal:   { text: 'text-foreground', pill: 'bg-background text-secondary border-border-secondary' },
  low:      { text: 'text-foreground font-semibold', pill: 'bg-background text-warning border-warning/40' },
  high:     { text: 'text-foreground font-semibold', pill: 'bg-background text-danger border-danger/40' },
  critical: { text: 'text-foreground font-semibold', pill: 'bg-background text-danger border-danger/40' },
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
        <div key={panel.panelName} className="rounded-xl border border-border-primary overflow-hidden">
          <div className="bg-surface-secondary px-4 py-2.5 border-b border-border-secondary">
            <h4 className="text-sm font-semibold text-foreground">{panel.panelName}</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full" aria-label={`${panel.panelName} results`}>
              <thead>
                <tr className="border-b border-border-secondary bg-background">
                  <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-tertiary">Test</th>
                  <th className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-tertiary">Value</th>
                  <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-tertiary">Unit</th>
                  <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-tertiary">Reference</th>
                  <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-tertiary">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-secondary">
                {panel.results.map((row) => {
                  const colors = statusColors[row.status]
                  return (
                    <tr
                      key={row.testName}
                      className="transition-colors"
                    >
                      <td className="px-4 py-1.5">
                        <span className="text-sm text-foreground">{row.testName}</span>
                      </td>
                      <td className="px-4 py-1.5 text-right">
                        <MonoValue
                          size="sm"
                          className={cn('font-bold', colors.text)}
                        >
                          {row.value}
                        </MonoValue>
                      </td>
                      <td className="px-4 py-1.5">
                        <span className="text-xs text-tertiary">{row.unit}</span>
                      </td>
                      <td className="px-4 py-1.5">
                        <MonoValue size="xs" className="text-tertiary">{row.referenceRange}</MonoValue>
                      </td>
                      <td className="px-4 py-1.5">
                        <span
                          className={cn(
                            'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium',
                            colors.pill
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
