'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Check,
  Mic,
  Languages,
  ChevronLeft,
  ChevronRight,
  Brain,
  Activity,
  Zap,
  ArrowRight,
} from 'lucide-react'

import { AgentPulseRing } from '@/components/clinical/agent-pulse-ring'
import { ConfidenceGauge } from '@/components/clinical/confidence-gauge'
import { VitalsGrid } from '@/components/clinical/vitals-grid'
import { StatusBadge } from '@/components/ui/status-badge'

// ── Types ──────────────────────────────────────────────────────────────────

type AgentId =
  | 'nlp'
  | 'hypothesis'
  | 'lab'
  | 'drug'
  | 'temporal'
  | 'evidence'
  | 'imaging'
  | 'epidemiological'

type AgentStatus = 'queued' | 'running' | 'complete'

interface AgentMeta {
  id: AgentId
  label: string
}

// ── Constants ──────────────────────────────────────────────────────────────

const STEPS = [
  { n: 1, label: 'Patient Intake' },
  { n: 2, label: 'Clinical Notes' },
  { n: 3, label: 'Vitals' },
  { n: 4, label: 'AI Analysis' },
  { n: 5, label: 'Results' },
] as const

const AGENTS: AgentMeta[] = [
  { id: 'nlp',              label: 'NLP Processor'        },
  { id: 'hypothesis',       label: 'Hypothesis Generator' },
  { id: 'lab',              label: 'Lab Analyzer'         },
  { id: 'drug',             label: 'Drug Checker'         },
  { id: 'temporal',         label: 'Temporal Analyzer'    },
  { id: 'evidence',         label: 'Evidence Retriever'   },
  { id: 'imaging',          label: 'Imaging Interpreter'  },
  { id: 'epidemiological',  label: 'Epi Agent'            },
]

const PATIENT_VITALS = {
  bp_systolic:     100,
  bp_diastolic:    65,
  heartRate:       110,
  respiratoryRate: 22,
  temperature:     39.2,
  spo2:            97,
  weight:          68,
}

interface DiagnosisEntry {
  name:       string
  icd:        string
  confidence: number
  barColor:   string
}

const DIAGNOSES: DiagnosisEntry[] = [
  { name: 'Plasmodium falciparum Malaria', icd: 'B50',   confidence: 87, barColor: '#10B981' },
  { name: 'Dengue Fever',                  icd: 'A90',   confidence: 61, barColor: '#F59E0B' },
  { name: 'Typhoid Fever',                 icd: 'A01.0', confidence: 34, barColor: '#F97316' },
  { name: 'Viral Hemorrhagic Fever',       icd: 'A99',   confidence: 12, barColor: '#EF4444' },
]

// ── Sub-components ─────────────────────────────────────────────────────────

function FieldBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span style={{ color: '#94A3B8', fontSize: '0.75rem', fontWeight: 500 }}>{label}</span>
      <div
        style={{
          border: '1px solid #1E2D45',
          background: '#1A2235',
          borderRadius: '0.375rem',
          padding: '0.5rem 0.75rem',
          color: '#F1F5F9',
          fontSize: '0.875rem',
        }}
      >
        {value}
      </div>
    </div>
  )
}

// ── Step 1 ─────────────────────────────────────────────────────────────────

function StepPatientIntake() {
  return (
    <div className="flex flex-col gap-6">
      <h2 style={{ color: '#F1F5F9', fontSize: '1.25rem', fontWeight: 600 }}>
        Patient Registration — Prasad Raghunathan
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <FieldBox label="Full Name" value="Prasad Raghunathan" />
        </div>
        <FieldBox label="Age" value="52" />
        <FieldBox label="Gender" value="Male" />
        <FieldBox label="ABHA ID" value="12-3456-7890-5521" />
        <FieldBox label="State" value="Rajasthan" />
        <FieldBox label="District" value="Barmer" />
        <div className="sm:col-span-2">
          <FieldBox
            label="Chief Complaint"
            value="High fever with chills and rigors for 4 days, headache, body aches"
          />
        </div>
        <FieldBox label="Comorbidities" value="None" />
        <FieldBox
          label="Emergency Contact"
          value="Lakshmi Raghunathan (+91 94520 11234)"
        />
      </div>
    </div>
  )
}

// ── Step 2 ─────────────────────────────────────────────────────────────────

function StepClinicalNotes() {
  const [showHindi, setShowHindi] = useState(false)

  const englishNote = `Patient Prasad Raghunathan, 52-year-old male from Barmer, Rajasthan, presents with a 4-day history of high-grade fever (measured at 39.2°C), accompanied by rigors and chills, severe headache, and diffuse body aches. Patient reports visiting a nearby pond area 10 days ago. No prior history of malaria. Currently taking no regular medications.

On examination: Patient appears acutely ill, febrile, mildly dehydrated. Spleen palpable 2 cm below costal margin (splenomegaly). No signs of cerebral malaria. Peripheral smear ordered. RDT performed on-site — positive for P. falciparum antigen.`

  const hindiNote = `मरीज़ प्रसाद रघुनाथन, 52 वर्षीय पुरुष, बाड़मेर, राजस्थान से, 4 दिनों से तेज़ बुखार (39.2°C), कंपकंपी, सिरदर्द और शरीर दर्द की शिकायत के साथ आए हैं। मरीज़ ने 10 दिन पहले पास के तालाब के पास जाने की बात बताई। मलेरिया का कोई पुराना इतिहास नहीं। कोई नियमित दवाइयाँ नहीं।

परीक्षण पर: मरीज़ तीव्र रूप से बीमार, बुखार से ग्रसित, हल्के निर्जलीकरण के साथ दिखाई दे रहे हैं। तिल्ली कोस्टल मार्जिन से 2 सेमी नीचे स्पर्शनीय (स्प्लेनोमेगाली)। सेरेब्रल मलेरिया के कोई संकेत नहीं। परिधीय स्मियर का आदेश दिया। ऑन-साइट RDT — P. falciparum एंटीजन के लिए पॉजिटिव।`

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 style={{ color: '#F1F5F9', fontSize: '1.25rem', fontWeight: 600 }}>
          Clinical Documentation — Prasad Raghunathan
        </h2>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.375rem',
            background: '#1A2235',
            border: '1px solid #1E2D45',
            borderRadius: '9999px',
            padding: '0.25rem 0.75rem',
            fontSize: '0.75rem',
            color: '#94A3B8',
          }}
        >
          <Languages size={12} />
          Hindi → English
        </span>
      </div>

      <div
        style={{
          border: '1px solid #1E2D45',
          background: '#111827',
          borderRadius: '0.5rem',
          padding: '1rem',
          color: '#F1F5F9',
          fontSize: '0.875rem',
          lineHeight: '1.75',
          whiteSpace: 'pre-line',
          minHeight: '12rem',
        }}
      >
        {showHindi ? hindiNote : englishNote}
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        {/* Mic button — disabled in demo */}
        <div className="relative group">
          <button
            disabled
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 1rem',
              borderRadius: '0.375rem',
              border: '1px solid #1E2D45',
              background: '#1A2235',
              color: '#475569',
              fontSize: '0.875rem',
              cursor: 'not-allowed',
            }}
          >
            <Mic size={14} />
            Voice Input
          </button>
          <span
            style={{
              position: 'absolute',
              bottom: 'calc(100% + 6px)',
              left: '50%',
              transform: 'translateX(-50%)',
              background: '#1A2235',
              border: '1px solid #1E2D45',
              borderRadius: '0.375rem',
              padding: '0.25rem 0.5rem',
              fontSize: '0.7rem',
              color: '#94A3B8',
              whiteSpace: 'nowrap',
              opacity: 0,
              pointerEvents: 'none',
              transition: 'opacity 0.15s',
            }}
            className="group-hover:opacity-100"
          >
            Voice input active in full version
          </span>
        </div>

        {/* Hindi toggle */}
        <button
          onClick={() => setShowHindi((v) => !v)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem 1rem',
            borderRadius: '0.375rem',
            border: '1px solid #1E2D45',
            background: showHindi ? '#1E3A5F' : '#1A2235',
            color: showHindi ? '#3B82F6' : '#94A3B8',
            fontSize: '0.875rem',
            cursor: 'pointer',
          }}
        >
          <Languages size={14} />
          {showHindi ? 'Show English translation' : 'Show Hindi original'}
        </button>
      </div>
    </div>
  )
}

// ── Step 3 ─────────────────────────────────────────────────────────────────

function StepVitals() {
  return (
    <div className="flex flex-col gap-6">
      <h2 style={{ color: '#F1F5F9', fontSize: '1.25rem', fontWeight: 600 }}>
        Vital Signs — Prasad Raghunathan
      </h2>

      <VitalsGrid vitals={PATIENT_VITALS} />

      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '0.625rem',
          padding: '0.75rem 1rem',
          background: '#2D1B00',
          border: '1px solid #F59E0B40',
          borderRadius: '0.5rem',
          color: '#F59E0B',
          fontSize: '0.875rem',
        }}
      >
        <Activity size={16} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
        <span>
          BP and HR are outside normal range — flagged for clinical attention
        </span>
      </div>
    </div>
  )
}

// ── Step 4 ─────────────────────────────────────────────────────────────────

function StepAIAnalysis({
  completedAgents,
}: {
  completedAgents: AgentId[]
}) {
  const getAgentStatus = (id: AgentId): AgentStatus => {
    const completedIndex = completedAgents.indexOf(id)
    if (completedIndex !== -1) return 'complete'

    const agentIndex = AGENTS.findIndex((a) => a.id === id)
    const nextIndex = completedAgents.length

    if (agentIndex === nextIndex) return 'running'
    return 'queued'
  }

  const statusVariant = (status: AgentStatus) => {
    if (status === 'complete') return 'success' as const
    if (status === 'running') return 'info' as const
    return 'muted' as const
  }

  return (
    <div className="flex flex-col gap-8">
      <h2 style={{ color: '#F1F5F9', fontSize: '1.25rem', fontWeight: 600 }}>
        Multi-Agent AI Pipeline — Processing
      </h2>

      {/* Pulse ring centred */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <AgentPulseRing
          size="lg"
          showLabels={true}
          activeAgents={completedAgents}
        />
      </div>

      {/* Agent status grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {AGENTS.map(({ id, label }) => {
          const status = getAgentStatus(id)
          return (
            <div
              key={id}
              style={{
                border: '1px solid #1E2D45',
                background: '#111827',
                borderRadius: '0.5rem',
                padding: '0.75rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
              }}
            >
              <span
                style={{
                  fontSize: '0.75rem',
                  color: '#94A3B8',
                  fontWeight: 500,
                  lineHeight: 1.3,
                }}
              >
                {label}
              </span>
              <StatusBadge
                label={status.charAt(0).toUpperCase() + status.slice(1)}
                variant={statusVariant(status)}
                dot
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Step 5 ─────────────────────────────────────────────────────────────────

function StepResults() {
  return (
    <div className="flex flex-col gap-8">
      <h2 style={{ color: '#F1F5F9', fontSize: '1.25rem', fontWeight: 600 }}>
        AI Differential Diagnosis — Completed
      </h2>

      {/* Diagnosis cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {DIAGNOSES.map(({ name, icd, confidence, barColor }) => (
          <div
            key={icd}
            style={{
              border: '1px solid #1E2D45',
              background: '#111827',
              borderRadius: '0.5rem',
              padding: '1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-0.5">
                <span
                  style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '0.7rem',
                    color: '#475569',
                    letterSpacing: '0.05em',
                  }}
                >
                  {icd}
                </span>
                <span
                  style={{
                    color: '#F1F5F9',
                    fontSize: '0.9rem',
                    fontWeight: 500,
                    lineHeight: 1.3,
                  }}
                >
                  {name}
                </span>
              </div>
              <span
                style={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '1rem',
                  fontWeight: 700,
                  color: barColor,
                  flexShrink: 0,
                }}
              >
                {confidence}%
              </span>
            </div>

            {/* Confidence bar */}
            <div
              style={{
                height: '6px',
                background: '#1E2D45',
                borderRadius: '9999px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${confidence}%`,
                  background: barColor,
                  borderRadius: '9999px',
                  transition: 'width 0.6s ease',
                }}
              />
            </div>

            <button
              disabled
              style={{
                alignSelf: 'flex-start',
                padding: '0.25rem 0.75rem',
                borderRadius: '0.375rem',
                border: '1px solid #1E2D45',
                background: 'transparent',
                color: '#475569',
                fontSize: '0.75rem',
                cursor: 'not-allowed',
              }}
            >
              View Evidence
            </button>
          </div>
        ))}
      </div>

      {/* Consensus gauge */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <ConfidenceGauge value={71} size="lg" label="Consensus Confidence" />
      </div>

      {/* Recommended action */}
      <div
        style={{
          border: '1px solid #3B82F640',
          background: '#0D1F3C',
          borderRadius: '0.5rem',
          padding: '1rem 1.25rem',
          display: 'flex',
          gap: '0.75rem',
          alignItems: 'flex-start',
        }}
      >
        <Zap size={16} style={{ color: '#3B82F6', flexShrink: 0, marginTop: '0.125rem' }} />
        <div className="flex flex-col gap-1">
          <span style={{ color: '#3B82F6', fontSize: '0.75rem', fontWeight: 600 }}>
            Recommended Action
          </span>
          <span style={{ color: '#F1F5F9', fontSize: '0.875rem', lineHeight: 1.6 }}>
            Initiate artemisinin-based combination therapy (ACT). Admit for observation.
            Monitor for cerebral malaria signs.
          </span>
        </div>
      </div>
    </div>
  )
}

// ── Step Indicator ─────────────────────────────────────────────────────────

function StepIndicator({
  current,
  onSelect,
}: {
  current: number
  onSelect: (n: number) => void
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 0,
        padding: '1.25rem 1rem',
        borderBottom: '1px solid #1E2D45',
        overflowX: 'auto',
      }}
    >
      {STEPS.map(({ n, label }, i) => {
        const isCompleted = n < current
        const isActive    = n === current

        return (
          <div
            key={n}
            style={{ display: 'flex', alignItems: 'center' }}
          >
            {/* Connector line */}
            {i > 0 && (
              <div
                style={{
                  width: '2rem',
                  height: '1px',
                  background: n <= current ? '#3B82F6' : '#1E2D45',
                  flexShrink: 0,
                }}
              />
            )}

            <button
              onClick={() => onSelect(n)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.375rem',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                padding: '0 0.25rem',
              }}
            >
              {/* Circle */}
              <div
                style={{
                  width: '2rem',
                  height: '2rem',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  flexShrink: 0,
                  background: isCompleted
                    ? '#10B981'
                    : isActive
                    ? '#3B82F6'
                    : '#1A2235',
                  border: `2px solid ${
                    isCompleted ? '#10B981' : isActive ? '#3B82F6' : '#1E2D45'
                  }`,
                  color: isCompleted || isActive ? '#fff' : '#475569',
                  transition: 'all 0.2s',
                }}
              >
                {isCompleted ? <Check size={12} /> : n}
              </div>
              {/* Label */}
              <span
                style={{
                  fontSize: '0.65rem',
                  fontWeight: 500,
                  color: isActive ? '#F1F5F9' : isCompleted ? '#10B981' : '#475569',
                  whiteSpace: 'nowrap',
                  transition: 'color 0.2s',
                }}
              >
                {label}
              </span>
            </button>
          </div>
        )
      })}
    </div>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────

export default function DemoPage() {
  const [step, setStep] = useState<number>(1)
  const [completedAgents, setCompletedAgents] = useState<AgentId[]>([])

  // Reset and run agent animation when step 4 becomes active
  useEffect(() => {
    if (step !== 4) {
      setCompletedAgents([])
      return
    }

    setCompletedAgents([])

    let idx = 0
    const interval = setInterval(() => {
      if (idx < AGENTS.length) {
        const agentId = AGENTS[idx].id
        setCompletedAgents((prev) => [...prev, agentId])
        idx++
      } else {
        clearInterval(interval)
        // Auto-advance to step 5 after a brief pause
        setTimeout(() => setStep(5), 500)
      }
    }, 800)

    return () => clearInterval(interval)
  }, [step])

  const allAgentsDone = completedAgents.length === AGENTS.length

  const handlePrev = () => setStep((s) => Math.max(1, s - 1))
  const handleNext = () => setStep((s) => Math.min(5, s + 1))

  return (
    <div style={{ minHeight: '100vh', background: '#0A0F1E', color: '#F1F5F9' }}>

      {/* ── Top Nav ── */}
      <nav
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: '#0A0F1E',
          borderBottom: '1px solid #1E2D45',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 1.5rem',
          height: '3.5rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <Brain size={20} style={{ color: '#3B82F6' }} />
          <span style={{ fontWeight: 700, color: '#fff', fontSize: '1rem' }}>
            MediSync AI
          </span>
          <span
            style={{
              fontSize: '0.65rem',
              fontWeight: 600,
              background: '#1E3A5F',
              color: '#3B82F6',
              border: '1px solid #3B82F640',
              borderRadius: '0.25rem',
              padding: '0.15rem 0.4rem',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            Demo
          </span>
        </div>

        <Link
          href="/sign-up"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.375rem',
            padding: '0.4rem 1rem',
            borderRadius: '0.375rem',
            background: '#3B82F6',
            color: '#fff',
            fontSize: '0.875rem',
            fontWeight: 500,
            textDecoration: 'none',
          }}
        >
          Create Account
          <ArrowRight size={14} />
        </Link>
      </nav>

      {/* ── Step Indicator ── */}
      <StepIndicator current={step} onSelect={setStep} />

      {/* ── Step Content ── */}
      <main style={{ maxWidth: '56rem', margin: '0 auto', padding: '2rem 1rem' }}>
        <div
          style={{
            background: '#111827',
            border: '1px solid #1E2D45',
            borderRadius: '0.75rem',
            padding: '2rem',
          }}
        >
          {step === 1 && <StepPatientIntake />}
          {step === 2 && <StepClinicalNotes />}
          {step === 3 && <StepVitals />}
          {step === 4 && <StepAIAnalysis completedAgents={completedAgents} />}
          {step === 5 && <StepResults />}
        </div>

        {/* ── Navigation Buttons ── */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '1.5rem',
          }}
        >
          {/* Previous */}
          {step > 1 ? (
            <button
              onClick={handlePrev}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.375rem',
                padding: '0.5rem 1.25rem',
                borderRadius: '0.375rem',
                border: '1px solid #1E2D45',
                background: '#1A2235',
                color: '#94A3B8',
                fontSize: '0.875rem',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              <ChevronLeft size={16} />
              Previous
            </button>
          ) : (
            <div />
          )}

          {/* Next */}
          {step < 5 && (
            <button
              onClick={handleNext}
              disabled={step === 4 && !allAgentsDone}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.375rem',
                padding: '0.5rem 1.25rem',
                borderRadius: '0.375rem',
                border: 'none',
                background: step === 4 && !allAgentsDone ? '#1A2235' : '#3B82F6',
                color: step === 4 && !allAgentsDone ? '#475569' : '#fff',
                fontSize: '0.875rem',
                fontWeight: 500,
                cursor: step === 4 && !allAgentsDone ? 'not-allowed' : 'pointer',
                transition: 'background 0.2s, color 0.2s',
              }}
            >
              Next
              <ChevronRight size={16} />
            </button>
          )}
        </div>
      </main>

      {/* ── CTA Section ── */}
      <section
        style={{
          background: '#111827',
          borderTop: '1px solid #1E2D45',
          padding: '4rem 1rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: '1.25rem',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.375rem',
            background: '#1A2235',
            border: '1px solid #1E2D45',
            borderRadius: '9999px',
            padding: '0.25rem 0.875rem',
            fontSize: '0.75rem',
            color: '#94A3B8',
            marginBottom: '0.25rem',
          }}
        >
          <Zap size={12} style={{ color: '#3B82F6' }} />
          Powered by multi-agent AI
        </div>

        <h2
          style={{
            fontSize: 'clamp(1.5rem, 4vw, 2rem)',
            fontWeight: 700,
            color: '#F1F5F9',
            maxWidth: '36rem',
            lineHeight: 1.25,
          }}
        >
          See it work on your real cases.
        </h2>

        <p
          style={{
            color: '#94A3B8',
            fontSize: '1rem',
            maxWidth: '34rem',
            lineHeight: 1.7,
          }}
        >
          MediSync AI analyses clinical notes, vitals, and lab data to generate
          differential diagnoses in under 90 seconds.
        </p>

        <div
          style={{
            display: 'flex',
            gap: '0.75rem',
            flexWrap: 'wrap',
            justifyContent: 'center',
            marginTop: '0.5rem',
          }}
        >
          <Link
            href="/sign-up"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.625rem 1.5rem',
              borderRadius: '0.375rem',
              background: '#3B82F6',
              color: '#fff',
              fontSize: '0.9rem',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            Request Full Access
            <ArrowRight size={15} />
          </Link>

          <button
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.625rem 1.5rem',
              borderRadius: '0.375rem',
              border: '1px solid #1E2D45',
              background: 'transparent',
              color: '#94A3B8',
              fontSize: '0.9rem',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            View Case Study
          </button>
        </div>
      </section>
    </div>
  )
}
