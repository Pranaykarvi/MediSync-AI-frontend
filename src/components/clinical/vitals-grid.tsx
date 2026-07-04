'use client'

import { cn } from '@/lib/utils/cn'
import { MonoValue } from '@/components/ui/mono-value'
import { Activity, Thermometer, Droplets, Wind, Heart, Weight } from 'lucide-react'

interface VitalsData {
  bp_systolic?: number
  bp_diastolic?: number
  heartRate?: number
  respiratoryRate?: number
  temperature?: number
  spo2?: number
  weight?: number
  height?: number
  bmi?: number
}

interface VitalItem {
  key: keyof VitalsData | 'bp'
  label: string
  value: string
  unit: string
  icon: React.ElementType
  isAbnormal?: boolean
  isCritical?: boolean
  reference?: string
}

function getVitalStatus(
  key: string,
  value: number
): { isAbnormal: boolean; isCritical: boolean } {
  const ranges: Record<string, { normal: [number, number]; critical: [number, number] }> = {
    heartRate:        { normal: [60, 100],   critical: [40, 130] },
    respiratoryRate:  { normal: [12, 20],    critical: [8, 30]   },
    temperature:      { normal: [36.1, 37.5], critical: [35, 40] },
    spo2:             { normal: [95, 100],   critical: [90, 100] },
    bp_systolic:      { normal: [90, 140],   critical: [70, 180] },
    bp_diastolic:     { normal: [60, 90],    critical: [40, 120] },
  }

  const r = ranges[key]
  if (!r) return { isAbnormal: false, isCritical: false }

  const inNormal = value >= r.normal[0] && value <= r.normal[1]
  const inCritical = value < r.critical[0] || value > r.critical[1]
  return { isAbnormal: !inNormal, isCritical: inCritical }
}

interface VitalsGridProps {
  vitals: VitalsData
  className?: string
  compact?: boolean
}

export function VitalsGrid({ vitals, className, compact = false }: VitalsGridProps) {
  const items: VitalItem[] = []

  if (vitals.bp_systolic && vitals.bp_diastolic) {
    const systolicStatus = getVitalStatus('bp_systolic', vitals.bp_systolic)
    const diastolicStatus = getVitalStatus('bp_diastolic', vitals.bp_diastolic)
    items.push({
      key: 'bp',
      label: 'Blood Pressure',
      value: `${vitals.bp_systolic}/${vitals.bp_diastolic}`,
      unit: 'mmHg',
      icon: Activity,
      isAbnormal: systolicStatus.isAbnormal || diastolicStatus.isAbnormal,
      isCritical: systolicStatus.isCritical || diastolicStatus.isCritical,
      reference: '90–140 / 60–90',
    })
  }

  if (vitals.heartRate !== undefined) {
    const status = getVitalStatus('heartRate', vitals.heartRate)
    items.push({
      key: 'heartRate',
      label: 'Heart Rate',
      value: String(vitals.heartRate),
      unit: 'bpm',
      icon: Heart,
      ...status,
      reference: '60–100',
    })
  }

  if (vitals.respiratoryRate !== undefined) {
    const status = getVitalStatus('respiratoryRate', vitals.respiratoryRate)
    items.push({
      key: 'respiratoryRate',
      label: 'Resp. Rate',
      value: String(vitals.respiratoryRate),
      unit: '/min',
      icon: Wind,
      ...status,
      reference: '12–20',
    })
  }

  if (vitals.temperature !== undefined) {
    const status = getVitalStatus('temperature', vitals.temperature)
    items.push({
      key: 'temperature',
      label: 'Temperature',
      value: vitals.temperature.toFixed(1),
      unit: '°C',
      icon: Thermometer,
      ...status,
      reference: '36.1–37.5',
    })
  }

  if (vitals.spo2 !== undefined) {
    const status = getVitalStatus('spo2', vitals.spo2)
    items.push({
      key: 'spo2',
      label: 'SpO₂',
      value: String(vitals.spo2),
      unit: '%',
      icon: Droplets,
      ...status,
      reference: '≥95',
    })
  }

  if (vitals.weight !== undefined) {
    items.push({
      key: 'weight',
      label: 'Weight',
      value: String(vitals.weight),
      unit: 'kg',
      icon: Weight,
      isAbnormal: false,
      isCritical: false,
    })
  }

  return (
    <div
      className={cn(
        'grid gap-3',
        compact ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-3',
        className
      )}
    >
      {items.map((item) => {
        const Icon = item.icon
        return (
          <div
            key={item.key}
            className={cn(
              'rounded-lg border p-3',
              item.isCritical
                ? 'border-red-500/30 bg-red-500/5'
                : item.isAbnormal
                ? 'border-amber-500/30 bg-amber-500/5'
                : 'border-[var(--color-border)] bg-[var(--color-bg-elevated)]'
            )}
          >
            <div className="flex items-center gap-1.5 mb-1.5">
              <Icon
                className={cn(
                  'h-3.5 w-3.5',
                  item.isCritical
                    ? 'text-red-400'
                    : item.isAbnormal
                    ? 'text-amber-400'
                    : 'text-[var(--color-text-muted)]'
                )}
                aria-hidden
              />
              <span className="text-xs text-[var(--color-text-muted)]">{item.label}</span>
            </div>
            <div className="flex items-baseline gap-1">
              <MonoValue
                size="lg"
                className={cn(
                  'font-bold',
                  item.isCritical
                    ? 'text-red-400'
                    : item.isAbnormal
                    ? 'text-amber-400'
                    : 'text-[var(--color-text-primary)]'
                )}
              >
                {item.value}
              </MonoValue>
              <span className="text-xs text-[var(--color-text-muted)]">{item.unit}</span>
            </div>
            {item.reference && !compact && (
              <div className="mt-1 text-xs text-[var(--color-text-muted)]">
                Ref: {item.reference}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
