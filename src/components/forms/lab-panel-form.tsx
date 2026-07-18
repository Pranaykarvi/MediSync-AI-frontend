'use client'

import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { MonoValue } from '@/components/ui/MonoValue'
import { StatusBadge } from '@/components/ui/StatusBadge'

export interface LabResultRow {
  id: string
  testName: string
  value: string
  unit: string
  refLow: number
  refHigh: number
}

const PANEL_TEMPLATES: Record<string, Omit<LabResultRow, 'id' | 'value'>[]> = {
  CBC: [
    { testName: 'Hemoglobin', unit: 'g/dL', refLow: 12, refHigh: 16 },
    { testName: 'WBC', unit: '×10³/µL', refLow: 4, refHigh: 11 },
    { testName: 'Platelets', unit: '×10³/µL', refLow: 150, refHigh: 450 },
  ],
  LFT: [
    { testName: 'ALT', unit: 'U/L', refLow: 7, refHigh: 56 },
    { testName: 'AST', unit: 'U/L', refLow: 10, refHigh: 40 },
    { testName: 'Bilirubin Total', unit: 'mg/dL', refLow: 0.1, refHigh: 1.2 },
  ],
  RFT: [
    { testName: 'Creatinine', unit: 'mg/dL', refLow: 0.6, refHigh: 1.2 },
    { testName: 'Urea', unit: 'mg/dL', refLow: 15, refHigh: 40 },
    { testName: 'eGFR', unit: 'mL/min', refLow: 90, refHigh: 120 },
  ],
  Dengue: [
    { testName: 'NS1 Antigen', unit: '', refLow: 0, refHigh: 0 },
    { testName: 'IgM', unit: '', refLow: 0, refHigh: 0 },
    { testName: 'IgG', unit: '', refLow: 0, refHigh: 0 },
  ],
}

export function createPanelRows(panel: keyof typeof PANEL_TEMPLATES): LabResultRow[] {
  const template = PANEL_TEMPLATES[panel] ?? []
  return template.map((t) => ({
    ...t,
    id: `${panel}-${t.testName}-${Date.now()}`,
    value: '',
  }))
}

interface LabPanelFormProps {
  value?: LabResultRow[]
  onChange?: (rows: LabResultRow[]) => void
  className?: string
}

function statusFor(row: LabResultRow): 'normal' | 'abnormal' | 'critical' | 'unknown' {
  const num = parseFloat(row.value)
  if (Number.isNaN(num) || (row.refLow === 0 && row.refHigh === 0)) return 'unknown'
  if (num < row.refLow * 0.7 || num > row.refHigh * 1.5) return 'critical'
  if (num < row.refLow || num > row.refHigh) return 'abnormal'
  return 'normal'
}

export function LabPanelForm({ value, onChange, className }: LabPanelFormProps) {
  const [rows, setRows] = useState<LabResultRow[]>(value ?? [])

  function update(next: LabResultRow[]) {
    setRows(next)
    onChange?.(next)
  }

  function addPanel(panel: string) {
    const template = PANEL_TEMPLATES[panel]
    if (!template) return
    const newRows = template.map((t) => ({
      ...t,
      id: `${panel}-${t.testName}-${Date.now()}`,
      value: '',
    }))
    update([...rows, ...newRows])
  }

  function updateValue(id: string, val: string) {
    update(rows.map((r) => (r.id === id ? { ...r, value: val } : r)))
  }

  function removeRow(id: string) {
    update(rows.filter((r) => r.id !== id))
  }

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex flex-wrap gap-2">
        {Object.keys(PANEL_TEMPLATES).map((panel) => (
          <button
            key={panel}
            type="button"
            onClick={() => addPanel(panel)}
            aria-label={`Add ${panel} panel`}
            className="btn-secondary btn-sm inline-flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden />
            {panel}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-tertiary py-6 text-center border border-dashed border-border-primary rounded-xl">
          Add a lab panel to enter results
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border-primary">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-primary bg-background text-left text-xs text-tertiary">
                <th className="px-3 py-2 font-medium">Test</th>
                <th className="px-3 py-2 font-medium">Value</th>
                <th className="px-3 py-2 font-medium">Unit</th>
                <th className="px-3 py-2 font-medium">Reference</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium w-10" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const status = statusFor(row)
                return (
                  <tr key={row.id} className="border-b border-border-secondary">
                    <td className="px-3 py-2 text-foreground">{row.testName}</td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={row.value}
                        onChange={(e) => updateValue(row.id, e.target.value)}
                        aria-label={`${row.testName} value`}
                        className="app-input app-input-sm w-24"
                      />
                    </td>
                    <td className="px-3 py-2 text-tertiary">{row.unit}</td>
                    <td className="px-3 py-2">
                      <MonoValue size="xs" className="text-tertiary">
                        {row.refLow === 0 && row.refHigh === 0
                          ? '—'
                          : `${row.refLow}–${row.refHigh}`}
                      </MonoValue>
                    </td>
                    <td className="px-3 py-2">
                      {status === 'critical' ? (
                        <StatusBadge label="Critical" variant="danger" size="sm" />
                      ) : status === 'abnormal' ? (
                        <StatusBadge label="Abnormal" variant="warning" size="sm" />
                      ) : status === 'normal' ? (
                        <StatusBadge label="Normal" variant="success" size="sm" />
                      ) : (
                        <span className="text-xs text-tertiary">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => removeRow(row.id)}
                        aria-label={`Remove ${row.testName}`}
                        className="text-tertiary hover:text-foreground transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
