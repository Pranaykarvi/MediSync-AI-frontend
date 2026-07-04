'use client'

import { useState } from 'react'
import { PageHeader } from '@/components/layout/page-header'
import { MonoValue } from '@/components/ui/mono-value'
import { StatusBadge } from '@/components/ui/status-badge'
import { Bed, Stethoscope, Package, ShieldAlert, Activity } from 'lucide-react'

// ── Types ────────────────────────────────────────────────────────────────────

type Tab = 'beds' | 'ot' | 'staff' | 'pharmacy' | 'infection'

interface BedRecord {
  number: string
  occupied: boolean
  patient?: string
  patientId?: string
  admitted?: string
  risk?: 'low' | 'medium' | 'high' | 'critical'
}

interface OTSlot {
  time: string
  patient: string
  procedure: string
  surgeon: string
  status: 'Scheduled' | 'In Progress' | 'Completed'
}

interface DrugStock {
  name: string
  stock: number
  minStock: number
  unit: string
}

interface Antibiotic {
  name: string
  count: number
  meetsGuidelines: boolean
}

// ── Mock data ─────────────────────────────────────────────────────────────────

const medicineWard: BedRecord[] = [
  { number: 'M-01', occupied: true, patient: 'Ananya Krishnan', patientId: 'PT-00142', admitted: '2024-06-28', risk: 'medium' },
  { number: 'M-02', occupied: true, patient: 'Rajan Subramaniam', patientId: 'PT-00189', admitted: '2024-06-30', risk: 'high' },
  { number: 'M-03', occupied: false },
  { number: 'M-04', occupied: true, patient: 'Meena Devi Yadav', patientId: 'PT-00237', admitted: '2024-06-29', risk: 'low' },
  { number: 'M-05', occupied: true, patient: 'Sanjay Kumar Tiwari', patientId: 'PT-00301', admitted: '2024-07-01', risk: 'low' },
  { number: 'M-06', occupied: true, patient: 'Lakshmi Bai Patil', patientId: 'PT-00312', admitted: '2024-06-25', risk: 'high' },
  { number: 'M-07', occupied: true, patient: 'Vikram Nair', patientId: 'PT-00318', admitted: '2024-06-27', risk: 'critical' },
  { number: 'M-08', occupied: true, patient: 'Fatima Begum Sheikh', patientId: 'PT-00324', admitted: '2024-07-01', risk: 'medium' },
  { number: 'M-09', occupied: false },
  { number: 'M-10', occupied: true, patient: 'Gopal Prasad Sharma', patientId: 'PT-00331', admitted: '2024-06-26', risk: 'high' },
  { number: 'M-11', occupied: true, patient: 'Pooja Rajesh Kulkarni', patientId: 'PT-00345', admitted: '2024-06-30', risk: 'low' },
  { number: 'M-12', occupied: true, patient: 'Harish Mohan Reddy', patientId: 'PT-00352', admitted: '2024-06-24', risk: 'critical' },
  { number: 'M-13', occupied: true, patient: 'Sunita Devi Sharma', patientId: 'PT-00361', admitted: '2024-06-29', risk: 'medium' },
  { number: 'M-14', occupied: true, patient: 'Aravind Kumar Pillai', patientId: 'PT-00367', admitted: '2024-07-01', risk: 'low' },
  { number: 'M-15', occupied: false },
  { number: 'M-16', occupied: true, patient: 'Nirmala Bai Joshi', patientId: 'PT-00372', admitted: '2024-06-28', risk: 'medium' },
  { number: 'M-17', occupied: true, patient: 'Rajesh Pratap Singh', patientId: 'PT-00381', admitted: '2024-06-26', risk: 'high' },
  { number: 'M-18', occupied: true, patient: 'Kavitha Nair Menon', patientId: 'PT-00390', admitted: '2024-07-01', risk: 'low' },
  { number: 'M-19', occupied: true, patient: 'Deepak Choudhury', patientId: 'PT-00398', admitted: '2024-06-30', risk: 'medium' },
  { number: 'M-20', occupied: false },
  { number: 'M-21', occupied: true, patient: 'Usha Kumari Yadav', patientId: 'PT-00405', admitted: '2024-06-27', risk: 'low' },
  { number: 'M-22', occupied: true, patient: 'Balram Pandey', patientId: 'PT-00412', admitted: '2024-06-25', risk: 'high' },
  { number: 'M-23', occupied: true, patient: 'Geeta Devi Mishra', patientId: 'PT-00421', admitted: '2024-06-29', risk: 'medium' },
  { number: 'M-24', occupied: false },
  { number: 'M-25', occupied: true, patient: 'Suresh Babu Iyer', patientId: 'PT-00430', admitted: '2024-07-01', risk: 'low' },
  { number: 'M-26', occupied: true, patient: 'Priya Laxmi Das', patientId: 'PT-00437', admitted: '2024-06-28', risk: 'critical' },
  { number: 'M-27', occupied: false },
  { number: 'M-28', occupied: true, patient: 'Mahesh Verma', patientId: 'PT-00444', admitted: '2024-06-30', risk: 'medium' },
  { number: 'M-29', occupied: true, patient: 'Rekha Nandakumar', patientId: 'PT-00451', admitted: '2024-06-26', risk: 'low' },
  { number: 'M-30', occupied: false },
  { number: 'M-31', occupied: true, patient: 'Ashok Kumar Gupta', patientId: 'PT-00458', admitted: '2024-06-29', risk: 'high' },
  { number: 'M-32', occupied: true, patient: 'Sumati Devi Rao', patientId: 'PT-00465', admitted: '2024-07-01', risk: 'medium' },
]

const otSlots: OTSlot[] = [
  { time: '08:00', patient: 'Mahesh Verma', procedure: 'Laparoscopic Cholecystectomy', surgeon: 'Dr. Rohit Verma', status: 'Completed' },
  { time: '10:30', patient: 'Balram Pandey', procedure: 'TURP', surgeon: 'Dr. Manish Gupta', status: 'Completed' },
  { time: '12:45', patient: 'Priya Laxmi Das', procedure: 'Appendicectomy (Emergency)', surgeon: 'Dr. Arjun Sharma', status: 'In Progress' },
  { time: '15:00', patient: 'Geeta Devi Mishra', procedure: 'Elective Hernia Repair', surgeon: 'Dr. Rohit Verma', status: 'Scheduled' },
  { time: '17:30', patient: 'Suresh Babu Iyer', procedure: 'Knee Arthroscopy', surgeon: 'Dr. Vikram Patel', status: 'Scheduled' },
  { time: '09:00', patient: 'Rekha Nandakumar', procedure: 'Total Abdominal Hysterectomy', surgeon: 'Dr. Kavita Nair', status: 'Scheduled' },
]

const pharmacy: DrugStock[] = [
  { name: 'Paracetamol 500mg', stock: 3200, minStock: 500, unit: 'tabs' },
  { name: 'Amlodipine 5mg', stock: 840, minStock: 200, unit: 'tabs' },
  { name: 'Metformin 500mg', stock: 1200, minStock: 300, unit: 'tabs' },
  { name: 'Atorvastatin 20mg', stock: 620, minStock: 200, unit: 'tabs' },
  { name: 'Aspirin 75mg', stock: 180, minStock: 300, unit: 'tabs' },
  { name: 'Chloroquine 500mg', stock: 95, minStock: 150, unit: 'tabs' },
  { name: 'Azithromycin 500mg', stock: 310, minStock: 100, unit: 'tabs' },
  { name: 'Omeprazole 20mg', stock: 740, minStock: 200, unit: 'caps' },
  { name: 'Salbutamol Inhaler', stock: 42, minStock: 30, unit: 'units' },
  { name: 'IV Normal Saline 500ml', stock: 88, minStock: 100, unit: 'bags' },
  { name: 'IV Dextrose 5%', stock: 62, minStock: 80, unit: 'bags' },
  { name: 'Morphine 10mg/ml', stock: 28, minStock: 20, unit: 'vials' },
  { name: 'Ceftriaxone 1g', stock: 45, minStock: 50, unit: 'vials' },
  { name: 'Metronidazole 500mg IV', stock: 120, minStock: 60, unit: 'vials' },
  { name: 'Insulin Regular 100IU/ml', stock: 15, minStock: 25, unit: 'vials' },
]

const antibiotics: Antibiotic[] = [
  { name: 'Ceftriaxone', count: 84, meetsGuidelines: true },
  { name: 'Amoxicillin-Clavulanate', count: 67, meetsGuidelines: true },
  { name: 'Metronidazole', count: 58, meetsGuidelines: true },
  { name: 'Meropenem', count: 31, meetsGuidelines: false },
  { name: 'Colistin', count: 12, meetsGuidelines: false },
]

// ── Helpers ───────────────────────────────────────────────────────────────────

const riskColors: Record<string, string> = {
  low: '#10B981',
  medium: '#F59E0B',
  high: '#EF4444',
  critical: '#8B5CF6',
}

const riskVariant: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
  low: 'success',
  medium: 'warning',
  high: 'danger',
  critical: 'info',
}

const otStatusVariant: Record<string, 'muted' | 'warning' | 'success'> = {
  Scheduled: 'muted',
  'In Progress': 'warning',
  Completed: 'success',
}

function stockVariant(drug: DrugStock): 'danger' | 'warning' | 'success' {
  const ratio = drug.stock / drug.minStock
  if (ratio < 0.7) return 'danger'
  if (ratio < 1.2) return 'warning'
  return 'success'
}

// ── Tabs ──────────────────────────────────────────────────────────────────────

const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'beds', label: 'Beds', icon: <Bed size={14} /> },
  { id: 'ot', label: 'OT Schedule', icon: <Activity size={14} /> },
  { id: 'staff', label: 'Staff', icon: <Stethoscope size={14} /> },
  { id: 'pharmacy', label: 'Pharmacy', icon: <Package size={14} /> },
  { id: 'infection', label: 'Infection Control', icon: <ShieldAlert size={14} /> },
]

// ── Page ──────────────────────────────────────────────────────────────────────

export default function OperationsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('beds')

  const occupiedCount = medicineWard.filter(b => b.occupied).length

  return (
    <div style={{ padding: '24px 32px', background: 'var(--color-bg-base)', minHeight: '100vh' }}>
      <PageHeader title="Hospital Operations" subtitle="Real-time ward management, scheduling, and supply chain" />

      {/* Tab bar */}
      <div style={{ display: 'flex', gap: 2, borderBottom: '1px solid var(--color-border)', marginBottom: 24 }}>
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '10px 18px',
              background: 'none', border: 'none', borderBottom: activeTab === t.id ? '2px solid var(--color-primary)' : '2px solid transparent',
              color: activeTab === t.id ? 'var(--color-primary)' : 'var(--color-text-muted)',
              fontSize: 13, fontWeight: activeTab === t.id ? 600 : 400, cursor: 'pointer',
              marginBottom: -1,
            }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* ── Beds Tab ── */}
      {activeTab === 'beds' && (
        <div>
          {/* Summary */}
          <div style={{ display: 'flex', gap: 16, marginBottom: 20, alignItems: 'center' }}>
            <div style={{ padding: '10px 18px', background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)', borderRadius: 7 }}>
              <span style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>Medicine Ward — </span>
              <MonoValue size="sm" style={{ color: occupiedCount > 28 ? '#EF4444' : occupiedCount > 24 ? '#F59E0B' : '#10B981' }}>
                {occupiedCount}/{medicineWard.length}
              </MonoValue>
              <span style={{ color: 'var(--color-text-muted)', fontSize: 12 }}> beds occupied</span>
            </div>
            {[
              { label: 'Available', count: medicineWard.length - occupiedCount, color: '#10B981' },
              { label: 'Critical risk', count: medicineWard.filter(b => b.risk === 'critical').length, color: '#8B5CF6' },
              { label: 'High risk', count: medicineWard.filter(b => b.risk === 'high').length, color: '#EF4444' },
            ].map(s => (
              <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: s.color }} />
                <span style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>{s.label}: </span>
                <MonoValue size="sm" style={{ color: s.color }}>{s.count}</MonoValue>
              </div>
            ))}
          </div>

          {/* Bed grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
            {medicineWard.map(bed => (
              <div
                key={bed.number}
                style={{
                  background: bed.occupied ? 'var(--color-bg-surface)' : 'var(--color-bg-elevated)',
                  border: `1px solid ${bed.occupied && bed.risk ? riskColors[bed.risk] + '44' : 'var(--color-border)'}`,
                  borderRadius: 7,
                  padding: '12px 14px',
                  opacity: bed.occupied ? 1 : 0.6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <MonoValue size="xs" style={{ color: 'var(--color-text-muted)' }}>{bed.number}</MonoValue>
                  {bed.occupied && bed.risk && (
                    <StatusBadge label={bed.risk} variant={riskVariant[bed.risk]} size="sm" />
                  )}
                </div>
                {bed.occupied ? (
                  <>
                    <p style={{ color: 'var(--color-text-primary)', fontSize: 13, fontWeight: 500, marginBottom: 2 }}>{bed.patient}</p>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: 11 }}>Admitted <MonoValue size="xs">{bed.admitted}</MonoValue></p>
                  </>
                ) : (
                  <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Available</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── OT Schedule Tab ── */}
      {activeTab === 'ot' && (
        <div>
          <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
            {(['Today', 'Tomorrow'] as const).map(d => (
              <div key={d} style={{ padding: '6px 14px', background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)', borderRadius: 6 }}>
                <span style={{ color: 'var(--color-text-secondary)', fontSize: 13, fontWeight: 500 }}>{d}</span>
              </div>
            ))}
          </div>

          <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)', borderRadius: 8, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  {['Time', 'Patient', 'Procedure', 'Surgeon', 'Status'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {otSlots.map((slot, i) => (
                  <tr key={i} style={{ borderBottom: i < otSlots.length - 1 ? '1px solid var(--color-border-muted)' : 'none' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <MonoValue size="sm" style={{ color: 'var(--color-text-secondary)' }}>{slot.time}</MonoValue>
                    </td>
                    <td style={{ padding: '14px 16px', color: 'var(--color-text-primary)', fontSize: 14 }}>{slot.patient}</td>
                    <td style={{ padding: '14px 16px', color: 'var(--color-text-secondary)', fontSize: 13 }}>{slot.procedure}</td>
                    <td style={{ padding: '14px 16px', color: 'var(--color-text-muted)', fontSize: 13 }}>{slot.surgeon}</td>
                    <td style={{ padding: '14px 16px' }}>
                      <StatusBadge label={slot.status} variant={otStatusVariant[slot.status]} dot />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Staff Tab ── */}
      {activeTab === 'staff' && (
        <div style={{ padding: '32px 0', textAlign: 'center' }}>
          <Stethoscope size={36} style={{ color: 'var(--color-text-muted)', margin: '0 auto 12px' }} />
          <p style={{ color: 'var(--color-text-muted)', fontSize: 15 }}>Staff scheduling module — coming soon</p>
        </div>
      )}

      {/* ── Pharmacy Tab ── */}
      {activeTab === 'pharmacy' && (
        <div>
          {/* Low stock alert */}
          {pharmacy.filter(d => stockVariant(d) !== 'success').length > 0 && (
            <div style={{ padding: '10px 16px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 7, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
              <Package size={15} style={{ color: '#F59E0B', flexShrink: 0 }} />
              <p style={{ color: '#F59E0B', fontSize: 13 }}>
                {pharmacy.filter(d => stockVariant(d) !== 'success').length} items at or below minimum stock threshold
              </p>
            </div>
          )}

          <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)', borderRadius: 8, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  {['Drug', 'Current Stock', 'Min Stock', 'Status', ''].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pharmacy.map((drug, i) => {
                  const variant = stockVariant(drug)
                  const isLow = variant !== 'success'
                  return (
                    <tr
                      key={i}
                      style={{
                        borderBottom: i < pharmacy.length - 1 ? '1px solid var(--color-border-muted)' : 'none',
                        background: isLow ? 'rgba(245,158,11,0.03)' : 'transparent',
                      }}
                    >
                      <td style={{ padding: '12px 16px', color: 'var(--color-text-primary)', fontSize: 14 }}>{drug.name}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <MonoValue size="sm" style={{ color: isLow ? '#F59E0B' : 'var(--color-text-secondary)' }}>
                          {drug.stock.toLocaleString()} {drug.unit}
                        </MonoValue>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <MonoValue size="sm" style={{ color: 'var(--color-text-muted)' }}>
                          {drug.minStock.toLocaleString()} {drug.unit}
                        </MonoValue>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <StatusBadge
                          label={variant === 'danger' ? 'Critical' : variant === 'warning' ? 'Low Stock' : 'Adequate'}
                          variant={variant}
                          dot
                        />
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        {isLow && (
                          <button style={{ padding: '5px 12px', background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)', borderRadius: 5, color: '#3B82F6', fontSize: 12, cursor: 'pointer' }}>
                            Order
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Infection Control Tab ── */}
      {activeTab === 'infection' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Stat cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {[
              { label: 'Antibiotic Prescriptions This Week', value: '252', sub: 'Across all wards', color: 'var(--color-text-primary)' },
              { label: 'Meeting Local AB Guidelines', value: '79.4%', sub: '≥80% target not met', color: '#F59E0B' },
              { label: 'Wards with Elevated AB Use', value: '2', sub: 'Medicine & Surgery flagged', color: '#EF4444' },
            ].map(s => (
              <div key={s.label} style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)', borderRadius: 8, padding: '18px 20px' }}>
                <p style={{ color: 'var(--color-text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>{s.label}</p>
                <MonoValue size="2xl" style={{ color: s.color }}>{s.value}</MonoValue>
                <p style={{ color: 'var(--color-text-muted)', fontSize: 12, marginTop: 6 }}>{s.sub}</p>
              </div>
            ))}
          </div>

          {/* HAI risk flags */}
          <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)', borderRadius: 8, padding: '20px 24px' }}>
            <p style={{ color: 'var(--color-text-primary)', fontSize: 15, fontWeight: 600, marginBottom: 14 }}>HAI Risk Flags</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { ward: 'Medicine Ward', detail: 'Carbapenem use 22% above baseline. 3 ESBL isolates this week.', risk: 'High' },
                { ward: 'Surgery Ward', detail: 'Post-op SSI rate elevated at 4.2% (target <2%). Review prophylaxis protocol.', risk: 'Medium' },
              ].map(flag => (
                <div key={flag.ward} style={{ padding: '12px 16px', background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 7, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <ShieldAlert size={16} style={{ color: '#F59E0B', flexShrink: 0, marginTop: 1 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                      <p style={{ color: 'var(--color-text-primary)', fontSize: 14, fontWeight: 500 }}>{flag.ward}</p>
                      <StatusBadge label={`${flag.risk} Risk`} variant="warning" />
                    </div>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: 13 }}>{flag.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Antibiotic trend table */}
          <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)', borderRadius: 8, overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)' }}>
              <p style={{ color: 'var(--color-text-primary)', fontSize: 15, fontWeight: 600 }}>Top Prescribed Antibiotics — This Week</p>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  {['Antibiotic', 'Prescriptions', 'Meets Guidelines'].map(h => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {antibiotics.map((ab, i) => (
                  <tr key={i} style={{ borderBottom: i < antibiotics.length - 1 ? '1px solid var(--color-border-muted)' : 'none' }}>
                    <td style={{ padding: '12px 16px', color: 'var(--color-text-primary)', fontSize: 14 }}>{ab.name}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 80, height: 6, background: 'var(--color-bg-elevated)', borderRadius: 3 }}>
                          <div style={{ width: `${(ab.count / 84) * 100}%`, height: '100%', background: ab.meetsGuidelines ? '#10B981' : '#EF4444', borderRadius: 3 }} />
                        </div>
                        <MonoValue size="sm" style={{ color: 'var(--color-text-secondary)' }}>{ab.count}</MonoValue>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <StatusBadge label={ab.meetsGuidelines ? 'Yes' : 'No — Review'} variant={ab.meetsGuidelines ? 'success' : 'danger'} dot />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
