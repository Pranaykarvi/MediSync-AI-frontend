'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Bed, Calendar, LogOut, Package, Phone, Plus, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/layout/PageHeader'
import { MonoValue } from '@/components/ui/MonoValue'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { StatCard } from '@/components/ui/StatCard'
import { Panel, PanelBody, PanelHeader } from '@/components/ui/Panel'
import {
  useBedOccupancy,
  useOTSchedule,
  usePharmacyInventory,
  useUpdateBed,
  useCreateOTBooking,
  useUpdateOTBooking,
  useUpdatePharmacyStock,
} from '@/hooks/useOperations'
import type { BedData, DrugInventory, OTSchedule } from '@/lib/api/operations'
import { VoiceCallLog } from '@/components/voice/voice-call-log'
import { AssignBedDialog } from '@/components/operations/assign-bed-dialog'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils/cn'

type Tab = 'beds' | 'schedule' | 'pharmacy' | 'voice'

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'beds', label: 'Bed Management', icon: <Bed className="h-4 w-4" /> },
  { id: 'schedule', label: 'Schedule', icon: <Calendar className="h-4 w-4" /> },
  { id: 'pharmacy', label: 'Pharmacy', icon: <Package className="h-4 w-4" /> },
  { id: 'voice', label: 'Voice Calls', icon: <Phone className="h-4 w-4" /> },
]

const OT_STATUS_ACTIONS: { status: OTSchedule['status']; label: string }[] = [
  { status: 'scheduled', label: 'Scheduled' },
  { status: 'in_progress', label: 'In progress' },
  { status: 'completed', label: 'Completed' },
  { status: 'cancelled', label: 'Cancelled' },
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
  const updateBed = useUpdateBed()
  const [assignBed, setAssignBed] = useState<BedData | null>(null)
  const [dischargeBed, setDischargeBed] = useState<BedData | null>(null)

  if (isError) {
    return (
      <EmptyState icon={Bed} title="Unable to load bed data" description="Try refreshing the page." />
    )
  }

  const wards = [...new Set(beds.map((b) => b.wardName))]

  async function confirmDischarge() {
    if (!dischargeBed || updateBed.isPending) return
    try {
      await updateBed.mutateAsync({
        id: dischargeBed.id,
        updates: { isOccupied: false },
      })
      toast.success('Bed released')
    } catch {
      // useUpdateBed surfaces the error toast
    } finally {
      setDischargeBed(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Beds" value={beds.length} icon={Bed} variant="primary" />
        <StatCard
          label="Occupied"
          value={occupiedCount}
          hint={`${Math.round((occupiedCount / Math.max(beds.length, 1)) * 100)}% occupancy`}
          icon={Bed}
        />
        <StatCard
          label="Available"
          value={beds.length - occupiedCount}
          hint="Use Assign Patient to admit to a bed"
          icon={Bed}
          variant="success"
        />
      </div>

      {wards.map((ward) => (
        <Panel key={ward}>
          <PanelHeader title={ward} />
          <PanelBody>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {beds
                .filter((b) => b.wardName === ward)
                .map((bed) => (
                  <div
                    key={bed.id}
                    className={cn(
                      'flex flex-col rounded-xl border p-4 text-left transition-all duration-fast',
                      bed.isOccupied
                        ? 'border-border-primary bg-background hover:shadow-sm'
                        : 'border-border-secondary border-dashed bg-surface-secondary/50'
                    )}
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
                        {bed.patientId ? (
                          <Link
                            href={`/app/patients/${bed.patientId}`}
                            className="text-sm font-medium text-foreground hover:underline"
                          >
                            {bed.patientName}
                          </Link>
                        ) : (
                          <p className="text-sm font-medium text-foreground">{bed.patientName}</p>
                        )}
                        {bed.admittedAt ? (
                          <p className="mt-1 text-2xs text-tertiary">
                            Admitted <MonoValue size="xs">{formatDate(bed.admittedAt)}</MonoValue>
                          </p>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => setDischargeBed(bed)}
                          disabled={updateBed.isPending}
                          className="btn-secondary btn-sm mt-3 inline-flex items-center gap-1.5 self-start"
                        >
                          <LogOut className="h-3.5 w-3.5" aria-hidden />
                          Discharge
                        </button>
                      </>
                    ) : (
                      <>
                        <p className="text-sm text-tertiary">Available</p>
                        <button
                          type="button"
                          onClick={() => setAssignBed(bed)}
                          disabled={updateBed.isPending}
                          className="btn-secondary btn-sm mt-3 inline-flex items-center gap-1.5 self-start"
                        >
                          <UserPlus className="h-3.5 w-3.5" aria-hidden />
                          Assign Patient
                        </button>
                      </>
                    )}
                  </div>
                ))}
            </div>
          </PanelBody>
        </Panel>
      ))}

      <AssignBedDialog
        open={assignBed !== null}
        onClose={() => setAssignBed(null)}
        bed={assignBed}
      />

      <ConfirmDialog
        open={dischargeBed !== null}
        onOpenChange={(open) => {
          if (!open) setDischargeBed(null)
        }}
        title="Discharge patient"
        description={`Discharge patient from bed ${dischargeBed?.bedNumber ?? ''}? This frees the bed.`}
        confirmLabel="Discharge"
        variant="danger"
        onConfirm={() => void confirmDischarge()}
      />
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
  const createBooking = useCreateOTBooking()
  const updateBooking = useUpdateOTBooking()
  const [form, setForm] = useState({
    patientName: '',
    procedure: '',
    surgeon: '',
    scheduledAt: '',
  })

  if (isError) {
    return (
      <EmptyState
        icon={Calendar}
        title="Unable to load OT schedule"
        description="Try refreshing the page."
      />
    )
  }

  function submitBooking(e: React.FormEvent) {
    e.preventDefault()
    if (!form.patientName.trim() || !form.procedure.trim() || !form.surgeon.trim() || !form.scheduledAt) {
      return
    }
    createBooking.mutate(
      {
        patientName: form.patientName.trim(),
        procedure: form.procedure.trim(),
        surgeon: form.surgeon.trim(),
        scheduledAt: new Date(form.scheduledAt).toISOString(),
      },
      {
        onSuccess: () =>
          setForm({ patientName: '', procedure: '', surgeon: '', scheduledAt: '' }),
      }
    )
  }

  return (
    <div className="space-y-6">
      <Panel>
        <PanelHeader title="Book OT slot" />
        <PanelBody>
          <form onSubmit={submitBooking} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="app-label" htmlFor="ot-patient">
                Patient
              </label>
              <input
                id="ot-patient"
                className="app-input"
                value={form.patientName}
                onChange={(e) => setForm((f) => ({ ...f, patientName: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="app-label" htmlFor="ot-procedure">
                Procedure
              </label>
              <input
                id="ot-procedure"
                className="app-input"
                value={form.procedure}
                onChange={(e) => setForm((f) => ({ ...f, procedure: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="app-label" htmlFor="ot-surgeon">
                Surgeon
              </label>
              <input
                id="ot-surgeon"
                className="app-input"
                value={form.surgeon}
                onChange={(e) => setForm((f) => ({ ...f, surgeon: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="app-label" htmlFor="ot-when">
                Scheduled at
              </label>
              <input
                id="ot-when"
                type="datetime-local"
                className="app-input"
                value={form.scheduledAt}
                onChange={(e) => setForm((f) => ({ ...f, scheduledAt: e.target.value }))}
                required
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
              <button type="submit" className="btn-primary" disabled={createBooking.isPending}>
                <Plus className="h-4 w-4" aria-hidden />
                {createBooking.isPending ? 'Booking…' : 'Book OT'}
              </button>
            </div>
          </form>
        </PanelBody>
      </Panel>

      {slots.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No procedures scheduled"
          description="Use the form above to book the first OT slot."
        />
      ) : (
        <div className="relative space-y-0">
          <div className="absolute left-[88px] top-0 bottom-0 w-px bg-border-secondary" aria-hidden />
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
                <div className="mt-3 flex flex-wrap gap-2">
                  {OT_STATUS_ACTIONS.filter((a) => a.status !== slot.status).map((action) => (
                    <button
                      key={action.status}
                      type="button"
                      className="btn-secondary btn-sm"
                      disabled={updateBooking.isPending}
                      onClick={() =>
                        updateBooking.mutate({ id: slot.id, status: action.status })
                      }
                    >
                      Mark {action.label.toLowerCase()}
                    </button>
                  ))}
                </div>
                {i < slots.length - 1 ? (
                  <p className="mt-2 text-2xs text-tertiary">
                    Next at {formatDate(slots[i + 1].scheduledAt, 'HH:mm')}
                  </p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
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
  const updateStock = useUpdatePharmacyStock()
  const [drafts, setDrafts] = useState<Record<string, string>>({})

  if (isError) {
    return (
      <EmptyState
        icon={Package}
        title="Unable to load pharmacy inventory"
        description="Try refreshing the page."
      />
    )
  }

  function restock(drug: DrugInventory) {
    const raw = drafts[drug.id] ?? String(drug.stock)
    const stock = Number(raw)
    if (!Number.isFinite(stock) || stock < 0) return
    updateStock.mutate(
      { id: drug.id, stock: Math.round(stock) },
      {
        onSuccess: () =>
          setDrafts((prev) => {
            const next = { ...prev }
            delete next[drug.id]
            return next
          }),
      }
    )
  }

  return (
    <div className="space-y-4">
      {lowStockCount > 0 ? (
        <div className="flex items-center gap-2 rounded-xl border border-border-secondary border-l-[3px] border-l-warning bg-background px-4 py-3 text-sm text-secondary">
          <StatusBadge label="Low stock" variant="warning" size="sm" dot />
          {lowStockCount} item{lowStockCount === 1 ? '' : 's'} at or below minimum stock
        </div>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-border-secondary bg-background">
        <table className="data-table">
          <thead>
            <tr>
              {['Drug', 'Stock', 'Min Stock', 'Status', 'Restock'].map((h) => (
                <th key={h}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {inventory.map((drug) => {
              const variant = stockVariant(drug)
              return (
                <tr key={drug.id}>
                  <td className="text-foreground">{drug.drugName}</td>
                  <td>
                    <MonoValue className="text-secondary">
                      {drug.stock.toLocaleString()}
                    </MonoValue>
                  </td>
                  <td>
                    <MonoValue className="text-tertiary">
                      {drug.minStock.toLocaleString()}
                    </MonoValue>
                  </td>
                  <td>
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
                  <td>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        className="app-input app-input-sm w-24"
                        aria-label={`New stock for ${drug.drugName}`}
                        value={drafts[drug.id] ?? String(drug.stock)}
                        onChange={(e) =>
                          setDrafts((prev) => ({ ...prev, [drug.id]: e.target.value }))
                        }
                      />
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        disabled={updateStock.isPending}
                        onClick={() => restock(drug)}
                      >
                        Save
                      </button>
                    </div>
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
