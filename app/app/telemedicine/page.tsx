'use client'

import { useState } from 'react'
import Link from 'next/link'
import { PageHeader } from '@/components/layout/page-header'
import { MonoValue } from '@/components/ui/mono-value'
import { StatusBadge } from '@/components/ui/status-badge'
import { Video, Clock, MessageSquare, ChevronDown, Calendar, AlertCircle } from 'lucide-react'

// ── Data ────────────────────────────────────────────────────────────────────

const upcomingSessions = [
  { id: 'SES-4471', patient: 'Ananya Krishnan', initials: 'AK', time: '10:00', date: 'Today', type: 'OPD', duration: '15 min', color: '#3B82F6' },
  { id: 'SES-4472', patient: 'Rajan Subramaniam', initials: 'RS', time: '11:30', date: 'Today', type: 'Follow-up', duration: '10 min', color: '#10B981' },
  { id: 'SES-4473', patient: 'Meena Devi Yadav', initials: 'MD', time: '14:15', date: 'Today', type: 'Specialist', duration: '30 min', color: '#8B5CF6' },
  { id: 'SES-4474', patient: 'Vikram Nair', initials: 'VN', time: '09:00', date: 'Tomorrow', type: 'OPD', duration: '15 min', color: '#3B82F6' },
]

const asyncConsultations = [
  { id: 'ASYNC-221', patient: 'Fatima Begum Sheikh', initials: 'FB', submitted: '2h ago', complaint: 'Persistent cough for 3 days with low-grade fever. No breathlessness. Seeking guidance on management.', priority: 'Normal' },
  { id: 'ASYNC-220', patient: 'Sanjay Kumar Tiwari', initials: 'SK', submitted: '4h ago', complaint: 'Follow-up on diabetes management. HbA1c done at local lab — results attached. Medication adjustment query.', priority: 'Low' },
  { id: 'ASYNC-219', patient: 'Lakshmi Bai Patil', initials: 'LP', submitted: '6h ago', complaint: 'Chest tightness since yesterday evening. Radiates to left arm. Denies diaphoresis. Seeking urgent opinion.', priority: 'High' },
  { id: 'ASYNC-218', patient: 'Gopal Prasad Sharma', initials: 'GP', submitted: '8h ago', complaint: 'COPD patient — increased dyspnea on exertion. Current inhalers not providing adequate relief.', priority: 'Normal' },
  { id: 'ASYNC-217', patient: 'Pooja Rajesh Kulkarni', initials: 'PK', submitted: '1d ago', complaint: 'Post-typhoid weakness. Unable to resume normal activities. Requesting dietary and recovery guidance.', priority: 'Low' },
]

const specialists = [
  { id: 'SP-01', name: 'Dr. Arjun Sharma', specialty: 'Cardiology', available: true, experience: '14 yrs' },
  { id: 'SP-02', name: 'Dr. Kavita Nair', specialty: 'Neurology', available: true, experience: '11 yrs' },
  { id: 'SP-03', name: 'Dr. Rohit Verma', specialty: 'Endocrinology', available: false, experience: '9 yrs' },
  { id: 'SP-04', name: 'Dr. Sunita Iyer', specialty: 'Pulmonology', available: true, experience: '16 yrs' },
  { id: 'SP-05', name: 'Dr. Deepa Krishnan', specialty: 'Nephrology', available: false, experience: '8 yrs' },
  { id: 'SP-06', name: 'Dr. Vikram Patel', specialty: 'Orthopaedics', available: true, experience: '12 yrs' },
]

const specialties = ['All', 'Cardiology', 'Neurology', 'Endocrinology', 'Pulmonology', 'Nephrology', 'Orthopaedics']

const priorityVariant: Record<string, 'danger' | 'warning' | 'muted'> = {
  High: 'danger',
  Normal: 'muted',
  Low: 'muted',
}

const sessionTypeColor: Record<string, string> = {
  OPD: 'info',
  'Follow-up': 'success',
  Specialist: 'warning',
}

// ── Page ────────────────────────────────────────────────────────────────────

export default function TelemedicinePage() {
  const [specialtyFilter, setSpecialtyFilter] = useState('All')

  const filteredSpecialists = specialists.filter(s => specialtyFilter === 'All' || s.specialty === specialtyFilter)

  return (
    <div style={{ padding: '24px 32px', background: 'var(--color-bg-base)', minHeight: '100vh' }}>
      <PageHeader
        title="Telemedicine Hub"
        subtitle="Manage video sessions, async consultations, and specialist referrals"
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
        {/* ── Column 1: Upcoming Sessions ── */}
        <div>
          <ColumnHeader icon={<Video size={15} />} title="Upcoming Sessions" count={upcomingSessions.length} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {upcomingSessions.map(s => (
              <div key={s.id} style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)', borderRadius: 8, padding: '14px 16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: `${s.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color, fontSize: 14, fontWeight: 700, flexShrink: 0 }}>
                    {s.initials}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ color: 'var(--color-text-primary)', fontSize: 14, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.patient}</p>
                    <StatusBadge label={s.type} variant={sessionTypeColor[s.type] as 'info' | 'success' | 'warning'} size="sm" />
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
                  <Clock size={12} style={{ color: 'var(--color-text-muted)' }} />
                  <MonoValue size="sm" style={{ color: 'var(--color-text-secondary)' }}>{s.date} · {s.time}</MonoValue>
                  <span style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>({s.duration})</span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Link href={`/telemedicine/${s.id}`} style={{ flex: 1 }}>
                    <button style={{ width: '100%', padding: '7px 0', background: 'var(--color-primary)', border: 'none', borderRadius: 5, color: '#fff', fontSize: 13, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
                      <Video size={13} /> Join
                    </button>
                  </Link>
                  <button style={{ flex: 1, padding: '7px 0', background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 5, color: 'var(--color-text-secondary)', fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
                    <Calendar size={13} /> Reschedule
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Column 2: Async Consultations ── */}
        <div>
          <ColumnHeader icon={<MessageSquare size={15} />} title="Async Consultations" count={asyncConsultations.length} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {asyncConsultations.map(c => (
              <div key={c.id} style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)', borderRadius: 8, padding: '14px 16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(139,92,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8B5CF6', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                    {c.initials}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'space-between' }}>
                      <p style={{ color: 'var(--color-text-primary)', fontSize: 13, fontWeight: 500 }}>{c.patient}</p>
                      {c.priority === 'High' && <AlertCircle size={14} style={{ color: '#EF4444' }} />}
                    </div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 2 }}>
                      <MonoValue size="xs" style={{ color: 'var(--color-text-muted)' }}>{c.id}</MonoValue>
                      <span style={{ color: 'var(--color-text-muted)', fontSize: 11 }}>· {c.submitted}</span>
                      <StatusBadge label={c.priority} variant={priorityVariant[c.priority]} size="sm" />
                    </div>
                  </div>
                </div>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: 12, lineHeight: 1.5, marginBottom: 10, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {c.complaint}
                </p>
                <button style={{ width: '100%', padding: '7px 0', background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 5, color: 'var(--color-text-secondary)', fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
                  <MessageSquare size={13} /> Respond
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* ── Column 3: Specialist Directory ── */}
        <div>
          <ColumnHeader icon={<Video size={15} />} title="Specialist Directory" count={filteredSpecialists.length} />

          {/* Filter */}
          <div style={{ position: 'relative', marginBottom: 14 }}>
            <select
              value={specialtyFilter}
              onChange={e => setSpecialtyFilter(e.target.value)}
              style={{
                width: '100%', padding: '8px 32px 8px 12px', appearance: 'none',
                background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)',
                borderRadius: 6, color: 'var(--color-text-primary)', fontSize: 13, cursor: 'pointer', outline: 'none',
              }}
            >
              {specialties.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', width: 14, height: 14, pointerEvents: 'none' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filteredSpecialists.map(sp => (
              <div key={sp.id} style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)', borderRadius: 8, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'rgba(6,182,212,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#06B6D4', fontSize: 13, fontWeight: 700, flexShrink: 0 }}>
                  {sp.name.split(' ').slice(1).map((n: string) => n[0]).join('').slice(0, 2)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <p style={{ color: 'var(--color-text-primary)', fontSize: 13, fontWeight: 500 }}>{sp.name}</p>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: sp.available ? '#10B981' : '#475569', flexShrink: 0 }} />
                  </div>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: 11, marginTop: 2 }}>{sp.specialty} · {sp.experience}</p>
                </div>
                <button
                  disabled={!sp.available}
                  style={{
                    padding: '6px 12px', border: 'none', borderRadius: 5, fontSize: 12, cursor: sp.available ? 'pointer' : 'not-allowed',
                    background: sp.available ? 'rgba(59,130,246,0.15)' : 'var(--color-bg-elevated)',
                    color: sp.available ? '#3B82F6' : 'var(--color-text-muted)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {sp.available ? 'Request Opinion' : 'Away'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function ColumnHeader({ icon, title, count }: { icon: React.ReactNode; title: string; count: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
      <span style={{ color: 'var(--color-text-muted)' }}>{icon}</span>
      <h2 style={{ color: 'var(--color-text-primary)', fontSize: 15, fontWeight: 600 }}>{title}</h2>
      <span style={{ marginLeft: 'auto', background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 12, padding: '1px 8px', color: 'var(--color-text-muted)', fontSize: 11 }}>{count}</span>
    </div>
  )
}
