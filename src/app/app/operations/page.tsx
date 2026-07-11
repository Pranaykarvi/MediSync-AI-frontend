'use client'

import { useState } from 'react'
import { Bed, Calendar, Package, Phone } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { MonoValue } from '@/components/ui/MonoValue'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { StatCard } from '@/components/ui/StatCard'
import { Panel, PanelBody } from '@/components/ui/Panel'
import {
  useBedOccupancy,
  useOTSchedule,
  usePharmacyInventory,
} from '@/hooks/useOperations'
import type { BedData, DrugInventory, OTSchedule } from '@/lib/api/operations'
import { VoiceCallLog } from '@/components/voice/voice-call-log'
import { formatDate } from '@/lib/utils'

type Tab = 'beds' | 'schedule' | 'pharmacy' | 'voice'

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'beds', label: 'Bed Management', icon: <Bed className="h-4 w-4" /> },
  { id: 'schedule', label: 'Schedule', icon: <Calendar className="h-4 w-4" /> },
  { id: 'pharmacy', label: 'Pharmacy', icon: <Package className="h-4 w-4" /> },
  { id: 'voice', label: 'Voice Calls', icon: <Phone className="h-4 w-4" /> },
]

function riskVariant(score?: number) {
  if (score == null) return 'muted' as const
  if (score >= 0.8) return 'danger' as const
  if (score >= 0.5) return 'warning' as const
  return 'success' as const
}

function otStatusVariant(status: OTSchedule['status']) {
  if (status === 'in_progress') return 'warning' as const
  if (status === 'completed') return 'success' as const
  if (status === 'cancelled') return 'danger' as const
  return 'muted' as const
}

function stockVariant(drug: DrugInventory) {
  if (drug.isLowStock && drug.stock < drug.minStock * 0.5) return 'danger' as const
  if (drug.isLowStock) return 'warning' as const
  return 'success' as const
}

export default function OperationsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('beds')
  const bedsQuery = useBedOccupancy()
  const otQuery = useOTSchedule()
  const pharmacyQuery = usePharmacyInventory()

  const isLoading =
    (activeTab === 'beds' && bedsQuery.isLoading) ||
    (activeTab === 'schedule' && otQuery.isLoading) ||
    (activeTab === 'pharmacy' && pharmacyQuery.isLoading)

  const beds = bedsQuery.data ?? []
  const otSlots = [...(otQuery.data ?? [])].sort(
    (a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
  )
  const inventory = pharmacyQuery.data ?? []
  const lowStockCount = inventory.filter((d) => d.isLowStock).length
  const occupiedCount = beds.filter((b) => b.isOccupied).length

  return (
    <div className="page-layout">
      <PageHeader
        eyebrow="Facility ops"
        title="Hospital Operations"
        subtitle="Real-time ward management, scheduling, and pharmacy inventory."
      />

      <div className="app-tabs">
        {TABS.map((tab) => {
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`app-tab ${active ? 'app-tab-active' : ''}`}
            >
              {tab.icon}
              {tab.label}
            </button>
          )
        })}
      </div>

      {isLoading ? <LoadingSkeleton variant="page" /> : null}

      {!isLoading && activeTab === 'beds' ? (
        <BedsTab beds={beds} occupiedCount={occupiedCount} isError={bedsQuery.isError} />
      ) : null}

      {!isLoading && activeTab === 'schedule' ? (
        <ScheduleTab slots={otSlots} isError={otQuery.isError} />
      ) : null}

      {!isLoading && activeTab === 'pharmacy' ? (
        <PharmacyTab inventory={inventory} lowStockCount={lowStockCount} isError={pharmacyQuery.isError} />
      ) : null}

      {activeTab === 'voice' ? <VoiceCallLog /> : null}
    </div>
  )
}

function BedsTab({
  beds,
  occupiedCount,
  isError,
}: {
  beds: BedData[]
  occupiedCount: number
  isError: boolean
}) {
  if (isError) {
    return (
      <EmptyState icon={Bed} title="Unable to load bed data" description="Try refreshing the page." />
    )
  }

  const wards = [...new Set(beds.map((b) => b.wardName))]

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Beds"
          value={beds.length}
          icon={Bed}
          variant="primary"
        />
        <StatCard
          label="Occupied"
          value={occupiedCount}
          hint={`${Math.round((occupiedCount / Math.max(beds.length, 1)) * 100)}% occupancy`}
          icon={Bed}
        />
        <StatCard
          label="Available"
          value={beds.length - occupiedCount}
          hint="Ready for admission"
          icon={Bed}
          variant="success"
        />
      </div>

      {wards.map((ward) => (
        <Panel key={ward}>
          <div className="border-b border-border-secondary px-6 py-3">
            <h3 className="text-sm font-semibold text-foreground">{ward}</h3>
          </div>
          <PanelBody>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {beds
                .filter((b) => b.wardName === ward)
                .map((bed) => (
                  <div
                    key={bed.bedNumber}
                    className={`rounded-xl border p-3.5 transition-all duration-fast ${
                      bed.isOccupied
                        ? 'border-border-primary bg-background hover:shadow-sm'
                        : 'border-border-secondary border-dashed bg-surface-secondary/50 opacity-80'
                    }`}
                  >
                  <div className="mb-2 flex items-center justify-between">
                    <MonoValue
                      size="xs"
                      className={bed.isOccupied ? 'font-semibold text-foreground' : 'text-secondary'}
                    >
                      {bed.bedNumber}
                    </MonoValue>
                    {bed.isOccupied && bed.riskScore != null ? (
                      <StatusBadge
                        label={`${Math.round(bed.riskScore * 100)}%`}
                        variant={riskVariant(bed.riskScore)}
                        size="sm"
                      />
                    ) : null}
                  </div>
                  {bed.isOccupied ? (
                    <>
                      <p className="text-sm font-medium text-foreground">{bed.patientName}</p>
                      {bed.admittedAt ? (
                        <p className="mt-1 text-2xs text-tertiary">
                          Admitted{' '}
                          <MonoValue size="xs">{formatDate(bed.admittedAt)}</MonoValue>
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <p className="text-sm text-tertiary">Available</p>
                  )}
                </div>
                ))}
            </div>
          </PanelBody>
        </Panel>
      ))}
    </div>
  )
}

function ScheduleTab({
  slots,
  isError,
}: {
  slots: OTSchedule[]
  isError: boolean
}) {
  if (isError) {
    return (
      <EmptyState
        icon={Calendar}
        title="Unable to load OT schedule"
        description="Try refreshing the page."
      />
    )
  }

  if (slots.length === 0) {
    return (
      <EmptyState
        icon={Calendar}
        title="No procedures scheduled"
        description="OT timeline will appear here when slots are booked."
      />
    )
  }

  return (
    <div className="relative space-y-0">
      <div className="absolute left-[88px] top-0 bottom-0 w-px bg-border" aria-hidden />
      {slots.map((slot, i) => (
        <div key={slot.id} className="relative flex gap-4 pb-6 last:pb-0">
          <div className="w-20 shrink-0 pt-1 text-right">
            <MonoValue className="text-secondary">
              {formatDate(slot.scheduledAt, 'HH:mm')}
            </MonoValue>
          </div>
          <div className="relative z-10 mt-1.5 h-3 w-3 shrink-0 rounded-full border-2 border-primary bg-background" />
          <div className="min-w-0 flex-1 rounded-xl border border-border-primary bg-background p-6">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <p className="font-medium text-foreground">{slot.procedure}</p>
              <StatusBadge
                label={slot.status.replace('_', ' ')}
                variant={otStatusVariant(slot.status)}
                dot
              />
            </div>
            <p className="text-sm text-secondary">{slot.patientName}</p>
            <p className="mt-1 text-xs text-tertiary">Surgeon: {slot.surgeon}</p>
            {i < slots.length - 1 ? (
              <p className="mt-2 text-2xs text-tertiary">
                Next at {formatDate(slots[i + 1].scheduledAt, 'HH:mm')}
              </p>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  )
}

function PharmacyTab({
  inventory,
  lowStockCount,
  isError,
}: {
  inventory: DrugInventory[]
  lowStockCount: number
  isError: boolean
}) {
  if (isError) {
    return (
      <EmptyState
        icon={Package}
        title="Unable to load pharmacy inventory"
        description="Try refreshing the page."
      />
    )
  }

  return (
    <div className="space-y-4">
      {lowStockCount > 0 ? (
        <div className="flex items-center gap-2 rounded-lg border border-warning/40 border-l-[3px] border-l-warning bg-background px-4 py-3 text-sm text-warning">
          <Package className="h-4 w-4 shrink-0" />
          {lowStockCount} item{lowStockCount === 1 ? '' : 's'} at or below minimum stock
        </div>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-border-secondary bg-background">
        <table className="data-table">
          <thead>
            <tr className="border-b border-border-primary bg-surface-secondary text-left text-xs font-medium uppercase tracking-wide text-tertiary">
              {['Drug', 'Stock', 'Min Stock', 'Status'].map((h) => (
                <th key={h} className="px-4 py-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {inventory.map((drug) => {
              const variant = stockVariant(drug)
              const isLow = variant !== 'success'
              return (
                <tr
                  key={drug.drugName}
                  className="border-b border-border-secondary last:border-0"
                >
                  <td className="px-4 py-3 text-foreground">{drug.drugName}</td>
                  <td className="px-4 py-3">
                    <MonoValue className={isLow ? 'text-warning' : 'text-secondary'}>
                      {drug.stock.toLocaleString()}
                    </MonoValue>
                  </td>
                  <td className="px-4 py-3">
                    <MonoValue className="text-tertiary">
                      {drug.minStock.toLocaleString()}
                    </MonoValue>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      label={
                        variant === 'danger'
                          ? 'Critical'
                          : variant === 'warning'
                            ? 'Low Stock'
                            : 'Adequate'
                      }
                      variant={variant}
                      dot
                    />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
