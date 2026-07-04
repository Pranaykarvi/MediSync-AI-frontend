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
  normal:   { text: 'text-[#10B981]', bg: 'bg-[#10B981]/10' },
  low:      { text: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/10' },
  high:     { text: 'text-[#EF4444]', bg: 'bg-[#EF4444]/10' },
  critical: { text: 'text-[#EF4444]', bg: 'bg-[#EF4444]/15' },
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
        <div key={panel.panelName} className="rounded-xl border border-[#1E2D45] overflow-hidden">
          <div className="bg-[#1A2235] px-4 py-2.5 border-b border-[#1E2D45]">
            <h4 className="text-sm font-semibold text-[#F1F5F9]">{panel.panelName}</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full" aria-label={`${panel.panelName} results`}>
              <thead>
                <tr className="border-b border-[#1E2D45] bg-[#111827]">
                  <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-[#475569]">Test</th>
                  <th className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-[#475569]">Value</th>
                  <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-[#475569]">Unit</th>
                  <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-[#475569]">Reference</th>
                  <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-[#475569]">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#162032]">
                {panel.results.map((row) => {
                  const colors = statusColors[row.status]
                  return (
                    <tr
                      key={row.testName}
                      className={cn(
                        'transition-colors',
                        row.status === 'critical' && 'bg-[#EF4444]/5',
                        row.status === 'high' && 'bg-[#EF4444]/3',
                        row.status === 'low' && 'bg-[#F59E0B]/3',
                      )}
                    >
                      <td className="px-4 py-2.5">
                        <span className="text-sm text-[#F1F5F9]">{row.testName}</span>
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
                        <span className="text-xs text-[#475569]">{row.unit}</span>
                      </td>
                      <td className="px-4 py-2.5">
                        <MonoValue size="xs" className="text-[#475569]">{row.referenceRange}</MonoValue>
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
