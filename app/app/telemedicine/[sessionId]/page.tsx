'use client'

import { use, useState, useEffect, useCallback } from 'react'
import { MonoValue } from '@/components/ui/mono-value'
import { ConfidenceGauge } from '@/components/clinical/confidence-gauge'
import { Mic, MicOff, Video, VideoOff, Monitor, PhoneOff, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

const sessionData = {
  'SES-4471': {
    patient: 'Ananya Krishnan',
    age: 48,
    complaint: 'Chest tightness with dyspnoea on exertion for 2 days. History of hypertension.',
    differentials: [
      { diagnosis: 'Hypertensive Urgency', icd: 'I16.0', confidence: 78 },
      { diagnosis: 'Unstable Angina', icd: 'I20.0', confidence: 65 },
      { diagnosis: 'Costochondritis', icd: 'M94.0', confidence: 31 },
    ],
  },
  'SES-4472': {
    patient: 'Rajan Subramaniam',
    age: 55,
    complaint: 'Follow-up for Type 2 DM. Recent HbA1c 9.2%. Poor dietary compliance reported.',
    differentials: [
      { diagnosis: 'Uncontrolled T2DM', icd: 'E11.9', confidence: 92 },
      { diagnosis: 'Diabetic Neuropathy', icd: 'E11.40', confidence: 48 },
      { diagnosis: 'Metabolic Syndrome', icd: 'E88.81', confidence: 41 },
    ],
  },
}

const defaultSession = {
  patient: 'Patient',
  age: 0,
  complaint: 'No complaint data available.',
  differentials: [],
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function SessionPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = use(params)
  const [micOn, setMicOn] = useState(true)
  const [camOn, setCamOn] = useState(true)
  const [screenShare, setScreenShare] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [notes, setNotes] = useState('')
  const [ended, setEnded] = useState(false)

  const session = sessionData[sessionId as keyof typeof sessionData] ?? defaultSession

  useEffect(() => {
    if (ended) return
    const interval = setInterval(() => setElapsed(s => s + 1), 1000)
    return () => clearInterval(interval)
  }, [ended])

  const handleEnd = useCallback(() => {
    setEnded(true)
  }, [])

  return (
    <div style={{ background: 'var(--color-bg-base)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top bar */}
      <div style={{ height: 52, background: 'var(--color-bg-surface)', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', padding: '0 20px', gap: 16, flexShrink: 0 }}>
        <Link href="/telemedicine" style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--color-text-muted)', textDecoration: 'none', fontSize: 13 }}>
          <ArrowLeft size={15} /> Back
        </Link>
        <div style={{ width: 1, height: 20, background: 'var(--color-border)' }} />
        <MonoValue size="sm" style={{ color: 'var(--color-text-secondary)' }}>{sessionId}</MonoValue>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: ended ? '#475569' : '#10B981', display: 'inline-block' }} />
          <MonoValue size="sm" style={{ color: ended ? 'var(--color-text-muted)' : '#10B981' }}>
            {ended ? 'Ended' : `Connected · ${formatTime(elapsed)}`}
          </MonoValue>
        </div>
      </div>

      {/* Main area */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '60fr 40fr', overflow: 'hidden' }}>
        {/* ── Video area ── */}
        <div style={{ display: 'flex', flexDirection: 'column', background: '#070C18' }}>
          {/* Video feed */}
          <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {ended ? (
              <div style={{ textAlign: 'center' }}>
                <p style={{ color: 'var(--color-text-muted)', fontSize: 16, marginBottom: 8 }}>Call Ended</p>
                <MonoValue size="sm" style={{ color: 'var(--color-text-muted)' }}>Duration: {formatTime(elapsed)}</MonoValue>
              </div>
            ) : (
              <>
                {/* Video placeholder */}
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
                  <Video size={48} style={{ color: '#1E2D45' }} />
                  <p style={{ color: '#1E2D45', fontSize: 14 }}>Video feed will appear here</p>
                </div>

                {/* Participant overlays */}
                <div style={{ position: 'absolute', bottom: 80, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 40 }}>
                  {[
                    { name: session.patient, role: 'Patient', color: '#3B82F6' },
                    { name: 'Dr. Priya Menon', role: 'Doctor (You)', color: '#10B981' },
                  ].map(p => (
                    <div key={p.name} style={{ textAlign: 'center' }}>
                      <div style={{ width: 56, height: 56, borderRadius: '50%', background: `${p.color}22`, border: `2px solid ${p.color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 6px', fontSize: 18, fontWeight: 700, color: p.color }}>
                        {p.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                      </div>
                      <p style={{ color: '#F1F5F9', fontSize: 12, fontWeight: 500 }}>{p.name}</p>
                      <p style={{ color: '#94A3B8', fontSize: 10 }}>{p.role}</p>
                    </div>
                  ))}
                </div>

                {/* Screen share indicator */}
                {screenShare && (
                  <div style={{ position: 'absolute', top: 14, left: 14, padding: '5px 10px', background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 5, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Monitor size={13} style={{ color: '#F59E0B' }} />
                    <span style={{ color: '#F59E0B', fontSize: 12 }}>Screen sharing</span>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Controls bar */}
          <div style={{ height: 72, background: 'rgba(7,12,24,0.95)', borderTop: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, flexShrink: 0 }}>
            <ControlButton
              icon={micOn ? <Mic size={18} /> : <MicOff size={18} />}
              label={micOn ? 'Mute' : 'Unmute'}
              active={micOn}
              onClick={() => setMicOn(!micOn)}
            />
            <ControlButton
              icon={camOn ? <Video size={18} /> : <VideoOff size={18} />}
              label={camOn ? 'Stop Video' : 'Start Video'}
              active={camOn}
              onClick={() => setCamOn(!camOn)}
            />
            <ControlButton
              icon={<Monitor size={18} />}
              label="Share Screen"
              active={screenShare}
              onClick={() => setScreenShare(!screenShare)}
            />
            <ControlButton
              icon={<PhoneOff size={18} />}
              label="End Call"
              danger
              onClick={handleEnd}
              disabled={ended}
            />
          </div>
        </div>

        {/* ── Patient panel ── */}
        <div style={{ background: 'var(--color-bg-surface)', borderLeft: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Patient header */}
          <div style={{ padding: '20px', borderBottom: '1px solid var(--color-border)', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(59,130,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3B82F6', fontSize: 16, fontWeight: 700, flexShrink: 0 }}>
                {session.patient.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
              </div>
              <div>
                <p style={{ color: 'var(--color-text-primary)', fontSize: 16, fontWeight: 600 }}>{session.patient}</p>
                <p style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>{session.age > 0 ? `${session.age} years old` : ''}</p>
              </div>
            </div>
            <div style={{ padding: '10px 12px', background: 'var(--color-bg-elevated)', borderRadius: 6 }}>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Chief Complaint</p>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: 13, lineHeight: 1.5 }}>{session.complaint}</p>
            </div>
          </div>

          {/* Differentials */}
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', flexShrink: 0 }}>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>Active Differentials</p>
            {session.differentials.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {session.differentials.map((d, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <ConfidenceGauge value={d.confidence} size="sm" />
                    <div style={{ flex: 1 }}>
                      <p style={{ color: 'var(--color-text-primary)', fontSize: 13, fontWeight: 500 }}>{d.diagnosis}</p>
                      <MonoValue size="xs" style={{ color: 'var(--color-text-muted)' }}>{d.icd}</MonoValue>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>No differentials available</p>
            )}
          </div>

          {/* Notes */}
          <div style={{ flex: 1, padding: '16px 20px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Session Notes</p>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Type session notes here… (findings, plan, instructions)"
              style={{
                flex: 1, width: '100%', background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 6, color: 'var(--color-text-primary)', fontSize: 13, padding: '10px 12px', outline: 'none', resize: 'none', lineHeight: 1.6, fontFamily: 'inherit',
              }}
            />
            <button style={{ marginTop: 10, padding: '8px 0', background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 5, color: 'var(--color-text-secondary)', fontSize: 13, cursor: 'pointer' }}>
              Save Notes
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function ControlButton({
  icon, label, active = true, danger = false, onClick, disabled = false,
}: {
  icon: React.ReactNode
  label: string
  active?: boolean
  danger?: boolean
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
        padding: '8px 12px', borderRadius: 8, border: 'none', cursor: disabled ? 'not-allowed' : 'pointer',
        background: danger ? 'rgba(239,68,68,0.85)' : active ? 'rgba(255,255,255,0.08)' : 'rgba(239,68,68,0.15)',
        color: danger ? '#fff' : active ? '#F1F5F9' : '#EF4444',
        opacity: disabled ? 0.4 : 1,
        transition: 'background 0.2s',
      }}
    >
      {icon}
      <span style={{ fontSize: 10 }}>{label}</span>
    </button>
  )
}
