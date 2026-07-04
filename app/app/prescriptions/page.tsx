'use client'

import { useState } from 'react'
import Link from 'next/link'
import { PageHeader } from '@/components/layout/page-header'
import { MonoValue } from '@/components/ui/mono-value'
import { StatusBadge } from '@/components/ui/status-badge'
import { Search, Printer, Eye, ChevronDown } from 'lucide-react'

type PrescriptionStatus = 'Active' | 'Dispensed' | 'Expired' | 'Cancelled'

interface Drug {
  name: string
  dose: string
  freq: string
}

interface Prescription {
  id: string
  patient: string
  age: number
  icdCode: string
  diagnosis: string
  drugs: Drug[]
  issuedDate: string
  issuedBy: string
  status: PrescriptionStatus
}

const prescriptions: Prescription[] = [
  {
    id: 'RX-2024-0891',
    patient: 'Ananya Krishnan',
    age: 48,
    icdCode: 'I10',
    diagnosis: 'Essential Hypertension',
    drugs: [{ name: 'Amlodipine', dose: '5mg', freq: 'OD' }, { name: 'Atenolol', dose: '50mg', freq: 'OD' }],
    issuedDate: '2024-07-01',
    issuedBy: 'Dr. Priya Menon',
    status: 'Active',
  },
  {
    id: 'RX-2024-0887',
    patient: 'Rajan Subramaniam',
    age: 55,
    icdCode: 'E11',
    diagnosis: 'Type 2 Diabetes Mellitus',
    drugs: [{ name: 'Metformin', dose: '500mg', freq: 'BD' }, { name: 'Glimepiride', dose: '2mg', freq: 'OD' }],
    issuedDate: '2024-06-30',
    issuedBy: 'Dr. Arjun Sharma',
    status: 'Active',
  },
  {
    id: 'RX-2024-0882',
    patient: 'Meena Devi Yadav',
    age: 32,
    icdCode: 'B54',
    diagnosis: 'Unspecified Malaria',
    drugs: [{ name: 'Chloroquine', dose: '500mg', freq: 'OD' }, { name: 'Primaquine', dose: '15mg', freq: 'OD' }],
    issuedDate: '2024-06-28',
    issuedBy: 'Dr. Kavita Nair',
    status: 'Dispensed',
  },
  {
    id: 'RX-2024-0878',
    patient: 'Sanjay Kumar Tiwari',
    age: 28,
    icdCode: 'R50.9',
    diagnosis: 'Fever, Unspecified',
    drugs: [{ name: 'Paracetamol', dose: '500mg', freq: 'TDS' }],
    issuedDate: '2024-06-27',
    issuedBy: 'Dr. Rohit Verma',
    status: 'Dispensed',
  },
  {
    id: 'RX-2024-0873',
    patient: 'Lakshmi Bai Patil',
    age: 62,
    icdCode: 'E78.5',
    diagnosis: 'Hyperlipidaemia',
    drugs: [{ name: 'Atorvastatin', dose: '20mg', freq: 'OD' }, { name: 'Aspirin', dose: '75mg', freq: 'OD' }],
    issuedDate: '2024-06-25',
    issuedBy: 'Dr. Sunita Iyer',
    status: 'Active',
  },
  {
    id: 'RX-2024-0869',
    patient: 'Vikram Nair',
    age: 44,
    icdCode: 'I21.9',
    diagnosis: 'Acute Coronary Syndrome',
    drugs: [{ name: 'Aspirin', dose: '75mg', freq: 'OD' }, { name: 'Atorvastatin', dose: '40mg', freq: 'OD' }, { name: 'Clopidogrel', dose: '75mg', freq: 'OD' }],
    issuedDate: '2024-06-24',
    issuedBy: 'Dr. Manish Gupta',
    status: 'Active',
  },
  {
    id: 'RX-2024-0861',
    patient: 'Fatima Begum Sheikh',
    age: 38,
    icdCode: 'J06.9',
    diagnosis: 'Acute URTI',
    drugs: [{ name: 'Paracetamol', dose: '500mg', freq: 'TDS' }, { name: 'Cetirizine', dose: '10mg', freq: 'OD' }],
    issuedDate: '2024-06-22',
    issuedBy: 'Dr. Deepa Krishnan',
    status: 'Dispensed',
  },
  {
    id: 'RX-2024-0854',
    patient: 'Gopal Prasad Sharma',
    age: 71,
    icdCode: 'J44.1',
    diagnosis: 'COPD with Exacerbation',
    drugs: [{ name: 'Salbutamol', dose: '100mcg', freq: 'PRN' }, { name: 'Ipratropium', dose: '20mcg', freq: 'TDS' }],
    issuedDate: '2024-06-20',
    issuedBy: 'Dr. Vikram Patel',
    status: 'Active',
  },
  {
    id: 'RX-2024-0847',
    patient: 'Pooja Rajesh Kulkarni',
    age: 25,
    icdCode: 'A01.0',
    diagnosis: 'Typhoid Fever',
    drugs: [{ name: 'Azithromycin', dose: '500mg', freq: 'OD' }],
    issuedDate: '2024-06-18',
    issuedBy: 'Dr. Priya Menon',
    status: 'Expired',
  },
  {
    id: 'RX-2024-0839',
    patient: 'Harish Mohan Reddy',
    age: 58,
    icdCode: 'N18.3',
    diagnosis: 'Chronic Kidney Disease Stage 3',
    drugs: [{ name: 'Amlodipine', dose: '5mg', freq: 'OD' }, { name: 'Erythropoietin', dose: '4000IU', freq: 'SOS' }],
    issuedDate: '2024-06-15',
    issuedBy: 'Dr. Arjun Sharma',
    status: 'Cancelled',
  },
]

const statusVariant: Record<PrescriptionStatus, 'success' | 'info' | 'muted' | 'danger'> = {
  Active: 'success',
  Dispensed: 'info',
  Expired: 'muted',
  Cancelled: 'danger',
}

export default function PrescriptionsPage() {
  const [patientSearch, setPatientSearch] = useState('')
  const [drugSearch, setDrugSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('All')

  const filtered = prescriptions.filter(rx => {
    const matchesPatient = rx.patient.toLowerCase().includes(patientSearch.toLowerCase())
    const matchesDrug = drugSearch === '' || rx.drugs.some(d => d.name.toLowerCase().includes(drugSearch.toLowerCase()))
    const matchesStatus = statusFilter === 'All' || rx.status === statusFilter
    return matchesPatient && matchesDrug && matchesStatus
  })

  return (
    <div style={{ padding: '24px 32px', background: 'var(--color-bg-base)', minHeight: '100vh' }}>
      <PageHeader
        title="Prescriptions"
        subtitle="Manage and issue patient prescriptions"
        actions={
          <Link href="/prescriptions/new">
            <button style={{
              background: 'var(--color-primary)',
              color: '#fff',
              border: 'none',
              borderRadius: 6,
              padding: '8px 16px',
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
            }}>
              + New Prescription
            </button>
          </Link>
        }
      />

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 200px' }}>
          <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', width: 15, height: 15 }} />
          <input
            value={patientSearch}
            onChange={e => setPatientSearch(e.target.value)}
            placeholder="Search patient…"
            style={{
              width: '100%', paddingLeft: 32, paddingRight: 12, paddingTop: 8, paddingBottom: 8,
              background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)',
              borderRadius: 6, color: 'var(--color-text-primary)', fontSize: 14, outline: 'none',
            }}
          />
        </div>
        <div style={{ position: 'relative', flex: '1 1 200px' }}>
          <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', width: 15, height: 15 }} />
          <input
            value={drugSearch}
            onChange={e => setDrugSearch(e.target.value)}
            placeholder="Search drug name…"
            style={{
              width: '100%', paddingLeft: 32, paddingRight: 12, paddingTop: 8, paddingBottom: 8,
              background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)',
              borderRadius: 6, color: 'var(--color-text-primary)', fontSize: 14, outline: 'none',
            }}
          />
        </div>
        <div style={{ position: 'relative' }}>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            style={{
              appearance: 'none', paddingLeft: 12, paddingRight: 32, paddingTop: 8, paddingBottom: 8,
              background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)',
              borderRadius: 6, color: 'var(--color-text-primary)', fontSize: 14, cursor: 'pointer', outline: 'none',
            }}
          >
            {['All', 'Active', 'Dispensed', 'Expired', 'Cancelled'].map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <ChevronDown style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', width: 14, height: 14, pointerEvents: 'none' }} />
        </div>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)', borderRadius: 8, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                {['Patient', 'Diagnosis', 'Drugs', 'Issued Date', 'Status', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 500, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 14 }}>No prescriptions match the current filters.</td>
                </tr>
              )}
              {filtered.map((rx, i) => (
                <tr key={rx.id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid var(--color-border-muted)' : 'none' }}>
                  <td style={{ padding: '14px 16px' }}>
                    <p style={{ color: 'var(--color-text-primary)', fontSize: 14, fontWeight: 500 }}>{rx.patient}</p>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: 12, marginTop: 2 }}>{rx.age}y · {rx.issuedBy}</p>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: 13 }}>{rx.diagnosis}</p>
                    <MonoValue size="xs" style={{ color: 'var(--color-text-muted)' }}>{rx.icdCode}</MonoValue>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {rx.drugs.map((d, j) => (
                        <span key={j} style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                          {d.name} <span style={{ color: 'var(--color-text-muted)' }}>{d.dose} {d.freq}</span>
                        </span>
                      ))}
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <MonoValue size="sm" style={{ color: 'var(--color-text-secondary)' }}>{rx.issuedDate}</MonoValue>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: 11, marginTop: 2 }}><MonoValue size="xs">{rx.id}</MonoValue></p>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <StatusBadge label={rx.status} variant={statusVariant[rx.status]} dot />
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        title="Print prescription"
                        style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '5px 10px', background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 5, color: 'var(--color-text-secondary)', fontSize: 12, cursor: 'pointer' }}
                      >
                        <Printer size={13} /> Print
                      </button>
                      <button
                        title="View prescription"
                        style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '5px 10px', background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 5, color: 'var(--color-text-secondary)', fontSize: 12, cursor: 'pointer' }}
                      >
                        <Eye size={13} /> View
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ padding: '10px 16px', borderTop: '1px solid var(--color-border)', color: 'var(--color-text-muted)', fontSize: 12 }}>
          Showing {filtered.length} of {prescriptions.length} prescriptions
        </div>
      </div>
    </div>
  )
}
