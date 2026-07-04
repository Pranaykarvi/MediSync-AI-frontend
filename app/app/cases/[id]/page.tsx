'use client'

import { use, useState } from 'react'
import {
  CheckCircle2,
  XCircle,
  FlaskConical,
  ChevronDown,
  ChevronUp,
  FileText,
  Image as ImageIcon,
  Share2,
  UserPlus,
  Printer,
  Download,
  RefreshCw,
  Clock,
  User,
  AlertTriangle,
} from 'lucide-react'
import { TriageBadge } from '@/components/ui/triage-badge'
import { StatusBadge } from '@/components/ui/status-badge'
import { MonoValue } from '@/components/ui/mono-value'
import { VitalsGrid } from '@/components/clinical/vitals-grid'
import { AgentPulseRing } from '@/components/clinical/agent-pulse-ring'
import { ConfidenceGauge } from '@/components/clinical/confidence-gauge'
import { cn } from '@/lib/utils/cn'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type AgentId =
  | 'nlp'
  | 'hypothesis'
  | 'lab'
  | 'drug'
  | 'temporal'
  | 'evidence'
  | 'imaging'
  | 'epidemiological'

type DiagnosisState = 'accepted' | 'rejected' | 'none'

type SourceType = 'lab' | 'literature' | 'guideline' | 'vitals' | 'history' | 'imaging'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const AGENT_COLORS: Record<AgentId, string> = {
  nlp: '#8B5CF6',
  hypothesis: '#3B82F6',
  lab: '#06B6D4',
  drug: '#F59E0B',
  temporal: '#10B981',
  evidence: '#EC4899',
  imaging: '#F97316',
  epidemiological: '#6366F1',
}

const AGENT_LABELS: Record<AgentId, string> = {
  nlp: 'NLP',
  hypothesis: 'Hypothesis',
  lab: 'Lab',
  drug: 'Drug',
  temporal: 'Temporal',
  evidence: 'Evidence',
  imaging: 'Imaging',
  epidemiological: 'Epidemiological',
}

const SOURCE_COLORS: Record<SourceType, string> = {
  lab: 'bg-cyan-950 text-cyan-300 border border-cyan-800',
  literature: 'bg-purple-950 text-purple-300 border border-purple-800',
  guideline: 'bg-blue-950 text-blue-300 border border-blue-800',
  vitals: 'bg-amber-950 text-amber-300 border border-amber-800',
  history: 'bg-green-950 text-green-300 border border-green-800',
  imaging: 'bg-orange-950 text-orange-300 border border-orange-800',
}

const TABS = [
  'Overview',
  'Differential',
  'Evidence',
  'Timeline',
  'Medications',
  'Documents',
  'Notes',
] as const

type Tab = (typeof TABS)[number]

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function SourceBadge({ type, label }: { type: SourceType; label: string }) {
  return (
    <span className={cn('inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium', SOURCE_COLORS[type])}>
      {label}
    </span>
  )
}

function AgentBadge({ id }: { id: AgentId }) {
  const color = AGENT_COLORS[id]
  const label = AGENT_LABELS[id]
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border"
      style={{ backgroundColor: color + '18', color, borderColor: color + '40' }}
    >
      {label}
    </span>
  )
}

// ---------------------------------------------------------------------------
// Hardcoded Data
// ---------------------------------------------------------------------------

interface Diagnosis {
  rank: number
  icd: string
  name: string
  confidence: number
  supporting: { text: string; source: SourceType }[]
  contradicting: string[]
  tests: string[]
}

const DIAGNOSES: Diagnosis[] = [
  {
    rank: 1,
    icd: 'ICD:1F40.0',
    name: 'Plasmodium falciparum Malaria',
    confidence: 78,
    supporting: [
      { text: 'Thrombocytopenia (platelets 65k)', source: 'lab' },
      { text: 'Fever with rigors pattern', source: 'vitals' },
      { text: 'Travel to Jaisalmer (endemic area)', source: 'history' },
      { text: 'Abnormal peripheral smear morphology', source: 'lab' },
    ],
    contradicting: ['No splenomegaly documented', 'Parasitemia not yet confirmed'],
    tests: ['Peripheral blood smear', 'RDT HRP-2', 'Malarial antigen panel', 'Thick and thin smear'],
  },
  {
    rank: 2,
    icd: 'ICD:1D20.1',
    name: 'Dengue Hemorrhagic Fever',
    confidence: 65,
    supporting: [
      { text: 'Thrombocytopenia (platelets 65k)', source: 'lab' },
      { text: 'Fever pattern day 5', source: 'vitals' },
      { text: 'Severe myalgia', source: 'vitals' },
      { text: 'Rajasthan travel history', source: 'history' },
    ],
    contradicting: ['No tourniquet test performed', 'No rash or petechiae noted'],
    tests: ['NS1 antigen test', 'IgM/IgG dengue serology', 'CBC trending q12h'],
  },
  {
    rank: 3,
    icd: 'ICD:1A07.0',
    name: 'Enteric Fever / Typhoid',
    confidence: 42,
    supporting: [
      { text: 'Prolonged fever >5 days', source: 'vitals' },
      { text: 'Relative bradycardia', source: 'vitals' },
      { text: 'Generalised myalgia', source: 'vitals' },
    ],
    contradicting: ['No rose spots', 'No diarrhea/constipation', 'No hepatosplenomegaly on exam'],
    tests: ['Blood culture (gold standard)', 'Widal test', 'Typhidot rapid test'],
  },
  {
    rank: 4,
    icd: 'ICD:1C10',
    name: 'Leptospirosis',
    confidence: 28,
    supporting: [
      { text: 'Febrile illness', source: 'vitals' },
      { text: 'Myalgia', source: 'vitals' },
      { text: 'Travel to rural Rajasthan', source: 'history' },
    ],
    contradicting: ['No conjunctival suffusion', 'No jaundice', 'No renal involvement signs'],
    tests: ['MAT (microscopic agglutination test)', 'Lepto IgM ELISA', 'Urine dark-field microscopy'],
  },
]

interface AgentEvidence {
  id: AgentId
  confidence: number
  summary: string
  sources: { label: string; type: SourceType }[]
}

const AGENT_EVIDENCE: AgentEvidence[] = [
  {
    id: 'nlp',
    confidence: 84,
    summary:
      'Extracted key clinical entities: fever (5d), rigors, headache, thrombocytopenia, travel history. Symptom pattern strongly correlates with tropical febrile illness. Key temporal marker: travel 14 days prior.',
    sources: [
      { label: 'Clinical Notes', type: 'history' },
      { label: 'Chief Complaint', type: 'history' },
    ],
  },
  {
    id: 'hypothesis',
    confidence: 78,
    summary:
      'Generated 4 differential hypotheses ranked by Bayesian posterior probability. Malaria leads due to prior probability in travel context. Dengue second due to thrombocytopenia overlap.',
    sources: [
      { label: 'Prior DB', type: 'literature' },
      { label: 'Case History', type: 'history' },
    ],
  },
  {
    id: 'lab',
    confidence: 81,
    summary:
      'Platelets 65,000/μL is significant thrombocytopenia. WBC 3.2k suggests possible viral or parasitic etiology. Haemoglobin 10.8g/dL indicates mild anaemia consistent with haemolytic process.',
    sources: [
      { label: 'CBC Report', type: 'lab' },
      { label: 'Lab DB', type: 'lab' },
    ],
  },
  {
    id: 'drug',
    confidence: 76,
    summary:
      'No critical drug interactions identified in current regimen. Paracetamol appropriate for symptom management. Primaquine requires G6PD screening before administration.',
    sources: [
      { label: 'Pharmacopeia', type: 'guideline' },
      { label: 'Drug DB', type: 'literature' },
    ],
  },
  {
    id: 'temporal',
    confidence: 82,
    summary:
      'Symptom onset 5 days ago aligns with incubation period for both malaria (7-14d from Jaisalmer travel) and dengue (4-7d). Fever progression pattern more consistent with malaria periodicity.',
    sources: [
      { label: 'Timeline', type: 'history' },
      { label: 'Incubation DB', type: 'literature' },
    ],
  },
  {
    id: 'evidence',
    confidence: 79,
    summary:
      'Literature supports malaria as primary diagnosis in travelers from Rajasthan with thrombocytopenia. 3 high-quality RCTs confirm RDT sensitivity >95% for P. falciparum. WHO 2023 guidelines recommend empiric treatment when smear pending.',
    sources: [
      { label: 'PubMed', type: 'literature' },
      { label: 'WHO Guidelines', type: 'guideline' },
      { label: 'Cochrane', type: 'literature' },
    ],
  },
  {
    id: 'imaging',
    confidence: 45,
    summary:
      'No imaging ordered for current case. Chest X-ray would rule out pulmonary involvement. Abdominal ultrasound recommended to assess for splenomegaly and hepatomegaly if malaria confirmed.',
    sources: [
      { label: 'Imaging Protocol', type: 'guideline' },
      { label: 'Radiology DB', type: 'imaging' },
    ],
  },
  {
    id: 'epidemiological',
    confidence: 88,
    summary:
      'Barmer and Jaisalmer districts show elevated malaria incidence in monsoon/post-monsoon season. NVBDCP data shows P. falciparum dominance (68%) in this region. Current outbreak risk score: High.',
    sources: [
      { label: 'NVBDCP Data', type: 'guideline' },
      { label: 'District Health Report', type: 'literature' },
    ],
  },
]

interface TimelineEvent {
  time: string
  actor: string
  description: string
  dotColor: string
}

const TIMELINE_EVENTS: TimelineEvent[] = [
  { time: '2 min ago', actor: 'System', description: 'Pipeline analysis complete', dotColor: 'bg-blue-500' },
  { time: '5 min ago', actor: 'System', description: 'All 8 agent outputs received', dotColor: 'bg-blue-500' },
  {
    time: '18 min ago',
    actor: 'Dr. Vikram Anand',
    description: 'Lab results uploaded: CBC, Peripheral smear',
    dotColor: 'bg-cyan-500',
  },
  {
    time: '35 min ago',
    actor: 'Nurse Priya K',
    description: 'Vitals recorded: BP 100/65, HR 110, Temp 39.2',
    dotColor: 'bg-green-500',
  },
  { time: '1 hr ago', actor: 'Dr. Vikram Anand', description: 'Clinical notes submitted', dotColor: 'bg-purple-500' },
  {
    time: '2 hr ago',
    actor: 'System',
    description: 'Case created and patient registered',
    dotColor: 'bg-slate-500',
  },
  {
    time: 'Dec 17, 2024',
    actor: 'Dr. Vikram Anand',
    description: 'Patient Prasad admitted to Medicine ward',
    dotColor: 'bg-amber-500',
  },
  {
    time: 'Dec 13, 2024',
    actor: 'System',
    description: 'Patient record created in MediSync',
    dotColor: 'bg-slate-500',
  },
]

interface AgentCard {
  id: AgentId
  confidence: number
  duration: string
  summary: string
  fullOutput: string
}

const AGENT_CARDS: AgentCard[] = [
  {
    id: 'nlp',
    confidence: 84,
    duration: '1,240ms',
    summary: 'Extracted 12 clinical entities, 3 temporal markers',
    fullOutput:
      'Extracted key clinical entities: fever (5d), rigors, headache, thrombocytopenia, travel history to Jaisalmer. Identified 3 temporal markers: symptom onset, travel date (14d prior), and fever progression. Symptom cluster strongly associated with tropical febrile illness pattern.',
  },
  {
    id: 'hypothesis',
    confidence: 78,
    duration: '2,180ms',
    summary: '4 differentials generated, Malaria ranked #1',
    fullOutput:
      'Generated 4 differential hypotheses using Bayesian posterior probability. Malaria P. falciparum ranked #1 (78%) given travel history and thrombocytopenia. Dengue ranked #2 (65%), Typhoid #3 (42%), Leptospirosis #4 (28%). Prior probability from regional epidemiology weighted heavily.',
  },
  {
    id: 'lab',
    confidence: 81,
    duration: '890ms',
    summary: 'Thrombocytopenia + anaemia pattern detected',
    fullOutput:
      'Platelets 65,000/μL — significant thrombocytopenia consistent with both malaria and dengue. WBC 3.2k/μL — leukopenia suggesting viral or parasitic etiology. Hb 10.8g/dL — mild normocytic anaemia, consistent with haemolytic process in malaria. Peripheral smear morphology shows abnormal RBC forms.',
  },
  {
    id: 'drug',
    confidence: 76,
    duration: '560ms',
    summary: 'No critical interactions, G6PD flag raised',
    fullOutput:
      'No critical drug interactions identified in current regimen of Paracetamol and ORS. Primaquine flagged: requires mandatory G6PD enzyme assay before administration due to risk of haemolytic anaemia in G6PD-deficient patients. Artemether-lumefantrine safe for initial malaria treatment regardless of G6PD status.',
  },
  {
    id: 'temporal',
    confidence: 82,
    duration: '1,100ms',
    summary: 'Incubation timeline matches Jaisalmer travel',
    fullOutput:
      'Symptom onset 5 days ago. Patient travelled to Jaisalmer 14 days prior. Malaria incubation period: 7-14 days — timeline consistent. Dengue incubation: 4-7 days — exposure source would be different. Fever periodicity analysis: no clear tertian/quartan pattern established yet, but high-grade sustained fever more typical of P. falciparum.',
  },
  {
    id: 'evidence',
    confidence: 79,
    duration: '3,400ms',
    summary: '3 high-quality RCTs support Malaria dx',
    fullOutput:
      '3 high-quality RCTs (NEJM 2019, Lancet 2021, WHO 2023) confirm RDT sensitivity >95% for P. falciparum in endemic regions. Cochrane review supports empiric treatment when smear is pending in high-risk cases. WHO 2023 guidelines: artemether-lumefantrine as first-line for uncomplicated P. falciparum malaria. Evidence grade: 1A for treatment recommendation.',
  },
  {
    id: 'imaging',
    confidence: 45,
    duration: '720ms',
    summary: 'No imaging available, ultrasound recommended',
    fullOutput:
      'No imaging currently ordered or available for this case. Chest X-ray recommended to rule out pulmonary involvement (malaria-associated ARDS risk). Abdominal ultrasound recommended to assess for splenomegaly and hepatomegaly — both common in malaria. Imaging confidence low as analysis based on clinical protocols only, not actual imaging data.',
  },
  {
    id: 'epidemiological',
    confidence: 88,
    duration: '1,650ms',
    summary: 'High outbreak risk in Barmer-Jaisalmer corridor',
    fullOutput:
      'Barmer and Jaisalmer districts: elevated malaria incidence in monsoon/post-monsoon season (Aug-Nov). NVBDCP data shows P. falciparum dominance (68%) in this region versus P. vivax (32%). Current outbreak risk score: HIGH. District active case detection running. Patient travel window (14 days ago) corresponds to peak transmission period in Jaisalmer block.',
  },
]

// ---------------------------------------------------------------------------
// Tab Content Components
// ---------------------------------------------------------------------------

function OverviewTab() {
  return (
    <div className="space-y-6">
      {/* Chief Complaint */}
      <div className="border-l-4 border-amber-500 bg-amber-500/5 rounded-r-md p-4">
        <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--color-text-muted)' }}>
          Chief Complaint
        </p>
        <p className="text-sm" style={{ color: 'var(--color-text-primary)' }}>
          Fever with rigors and severe headache for 5 days with thrombocytopenia
        </p>
      </div>

      {/* Vitals */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--color-text-muted)' }}>
          Vitals
        </p>
        <VitalsGrid
          vitals={{
            bp_systolic: 100,
            bp_diastolic: 65,
            heartRate: 110,
            temperature: 39.2,
            spo2: 97,
            respiratoryRate: 22,
          }}
          compact
        />
      </div>

      {/* Risk Scores */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--color-text-muted)' }}>
          Risk Scores
        </p>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Deterioration 24h', value: '34%', color: 'text-amber-400' },
            { label: 'Readmission 30d', value: '22%', color: 'text-green-400' },
            { label: 'ICU Escalation', value: '18%', color: 'text-green-400' },
          ].map((score) => (
            <div
              key={score.label}
              className="rounded-lg border p-4 text-center"
              style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}
            >
              <MonoValue size="2xl" className={cn('font-bold block mb-1', score.color)}>
                {score.value}
              </MonoValue>
              <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                {score.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* NLP Summary */}
      <div
        className="rounded-lg border overflow-hidden"
        style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}
      >
        <div
          className="flex items-center gap-2 px-4 py-2.5 border-b"
          style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-bg-surface)' }}
        >
          <AgentBadge id="nlp" />
          <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
            Clinical Summary
          </span>
        </div>
        <div className="p-4">
          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
            52-year-old male presenting with 5-day history of high-grade fever (39–40°C) with rigors, severe headache,
            myalgia, and fatigue. Travel to Jaisalmer 2 weeks prior. Thrombocytopenia on CBC (platelets 65,000/μL). No
            rash noted.
          </p>
        </div>
      </div>
    </div>
  )
}

function DifferentialTab() {
  const [diagnosisStates, setDiagnosisStates] = useState<Record<number, DiagnosisState>>({})

  const setState = (rank: number, state: DiagnosisState) => {
    setDiagnosisStates((prev) => ({
      ...prev,
      [rank]: prev[rank] === state ? 'none' : state,
    }))
  }

  return (
    <div className="space-y-4">
      {DIAGNOSES.map((dx) => {
        const currentState = diagnosisStates[dx.rank] ?? 'none'
        return (
          <div
            key={dx.rank}
            className={cn(
              'rounded-lg border p-4',
              currentState === 'accepted' && 'border-green-700',
              currentState === 'rejected' && 'border-red-900 opacity-60',
            )}
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              borderColor:
                currentState === 'accepted'
                  ? undefined
                  : currentState === 'rejected'
                    ? undefined
                    : 'var(--color-border)',
            }}
          >
            {/* Top row */}
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-3">
                <span
                  className="text-4xl font-bold leading-none select-none"
                  style={{ color: 'var(--color-text-muted)', opacity: 0.3 }}
                >
                  {dx.rank}
                </span>
                <div>
                  <h3 className="text-base font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                    {dx.name}
                  </h3>
                  <MonoValue size="xs" className="mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                    {dx.icd}
                  </MonoValue>
                </div>
              </div>
              <ConfidenceGauge value={dx.confidence} size="sm" label={`${dx.confidence}%`} />
            </div>

            {/* Supporting evidence */}
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--color-text-muted)' }}>
                Supporting Evidence
              </p>
              <ul className="space-y-1.5">
                {dx.supporting.map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0 text-green-500" />
                    <span style={{ color: 'var(--color-text-secondary)' }}>{item.text}</span>
                    <SourceBadge type={item.source} label={item.source} />
                  </li>
                ))}
              </ul>
            </div>

            {/* Contradicting */}
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--color-text-muted)' }}>
                Contradicting Factors
              </p>
              <ul className="space-y-1.5">
                {dx.contradicting.map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <XCircle className="w-3.5 h-3.5 flex-shrink-0 text-orange-500" />
                    <span style={{ color: 'var(--color-text-secondary)' }}>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Recommended tests */}
            <div className="mb-4">
              <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--color-text-muted)' }}>
                Recommended Tests
              </p>
              <ul className="space-y-1.5">
                {dx.tests.map((test, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <FlaskConical className="w-3.5 h-3.5 flex-shrink-0 text-blue-400" />
                    <span style={{ color: 'var(--color-text-secondary)' }}>{test}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 pt-3 border-t" style={{ borderColor: 'var(--color-border)' }}>
              <button
                onClick={() => setState(dx.rank, 'accepted')}
                className={cn(
                  'px-3 py-1.5 text-xs font-medium rounded-md border transition-colors',
                  currentState === 'accepted'
                    ? 'bg-green-600 border-green-600 text-white'
                    : 'border-blue-600 text-blue-400 hover:bg-blue-600/10',
                )}
              >
                Accept
              </button>
              <button
                className="px-3 py-1.5 text-xs font-medium rounded-md border transition-colors"
                style={{
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                Modify
              </button>
              <button
                onClick={() => setState(dx.rank, 'rejected')}
                className={cn(
                  'px-3 py-1.5 text-xs font-medium rounded-md border transition-colors',
                  currentState === 'rejected'
                    ? 'bg-red-700 border-red-700 text-white'
                    : 'border-red-800 text-red-400 hover:bg-red-900/20',
                )}
              >
                Reject
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function EvidenceTab() {
  return (
    <div className="space-y-3">
      {AGENT_EVIDENCE.map((agent) => (
        <div
          key={agent.id}
          className="rounded-lg border overflow-hidden"
          style={{
            backgroundColor: 'var(--color-bg-elevated)',
            borderColor: 'var(--color-border)',
            borderLeftWidth: '4px',
            borderLeftColor: AGENT_COLORS[agent.id],
          }}
        >
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <AgentBadge id={agent.id} />
              </div>
              <MonoValue size="sm" className="font-semibold" style={{ color: AGENT_COLORS[agent.id] }}>
                {agent.confidence}%
              </MonoValue>
            </div>
            <p className="text-sm leading-relaxed mb-3" style={{ color: 'var(--color-text-secondary)' }}>
              {agent.summary}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {agent.sources.map((src, i) => (
                <SourceBadge key={i} type={src.type} label={src.label} />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function TimelineTab() {
  return (
    <div className="relative">
      <div
        className="absolute left-3 top-0 bottom-0 w-px"
        style={{ backgroundColor: 'var(--color-border)' }}
      />
      <div className="space-y-6">
        {TIMELINE_EVENTS.map((event, i) => (
          <div key={i} className="relative flex gap-4 pl-8">
            <span
              className={cn('absolute left-1.5 top-1.5 w-3 h-3 rounded-full border-2 flex-shrink-0', event.dotColor)}
              style={{ borderColor: 'var(--color-bg-base)' }}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                <MonoValue size="xs" style={{ color: 'var(--color-text-muted)' }}>
                  {event.time}
                </MonoValue>
                <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                  {event.actor}
                </span>
              </div>
              <p className="text-sm" style={{ color: 'var(--color-text-primary)' }}>
                {event.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function MedicationsTab() {
  const meds = [
    { drug: 'Paracetamol', dose: '500mg', freq: 'TDS (3x/day)', duration: '5 days', route: 'Oral', status: 'Active' },
    { drug: 'ORS', dose: 'Standard sachet', freq: 'PRN (as needed)', duration: '3 days', route: 'Oral', status: 'Active' },
    { drug: 'Primaquine', dose: '15mg', freq: 'OD (once daily)', duration: '14 days', route: 'Oral', status: 'Pending G6PD' },
  ]

  const drugNames = meds.map((m) => m.drug)

  return (
    <div className="space-y-6">
      {/* Medications table */}
      <div
        className="rounded-lg border overflow-hidden"
        style={{ borderColor: 'var(--color-border)' }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ backgroundColor: 'var(--color-bg-elevated)', borderBottom: '1px solid var(--color-border)' }}>
                {['Drug', 'Dose', 'Frequency', 'Duration', 'Route', 'Status'].map((col) => (
                  <th
                    key={col}
                    className="text-left px-4 py-2.5 text-xs font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {meds.map((med, i) => (
                <tr
                  key={i}
                  className="border-t"
                  style={{
                    borderColor: 'var(--color-border)',
                    backgroundColor: i % 2 === 0 ? 'var(--color-bg-surface)' : 'var(--color-bg-elevated)',
                  }}
                >
                  <td className="px-4 py-3 font-medium" style={{ color: 'var(--color-text-primary)' }}>
                    {med.drug}
                  </td>
                  <td className="px-4 py-3">
                    <MonoValue size="sm" style={{ color: 'var(--color-text-secondary)' }}>
                      {med.dose}
                    </MonoValue>
                  </td>
                  <td className="px-4 py-3" style={{ color: 'var(--color-text-secondary)' }}>
                    {med.freq}
                  </td>
                  <td className="px-4 py-3" style={{ color: 'var(--color-text-secondary)' }}>
                    {med.duration}
                  </td>
                  <td className="px-4 py-3" style={{ color: 'var(--color-text-secondary)' }}>
                    {med.route}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      label={med.status}
                      variant={med.status === 'Active' ? 'success' : 'warning'}
                      dot
                      size="sm"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Drug Interaction Matrix */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--color-text-muted)' }}>
          Drug Interaction Matrix
        </p>
        <div
          className="rounded-lg border overflow-hidden"
          style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-bg-elevated)' }}
        >
          <table className="w-full text-xs">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <th className="p-3" style={{ color: 'var(--color-text-muted)' }} />
                {drugNames.map((name) => (
                  <th key={name} className="p-3 text-center font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {drugNames.map((rowDrug, ri) => (
                <tr key={rowDrug} className="border-t" style={{ borderColor: 'var(--color-border)' }}>
                  <td className="p-3 font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                    {rowDrug}
                  </td>
                  {drugNames.map((colDrug, ci) => (
                    <td key={colDrug} className="p-3 text-center">
                      {ri === ci ? (
                        <span style={{ color: 'var(--color-text-muted)' }}>—</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-green-400">
                          <CheckCircle2 className="w-3 h-3" />
                          None
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function DocumentsTab() {
  const docs = [
    {
      name: 'CBC_Report_Prasad_20241218.pdf',
      size: '245 KB',
      type: 'Lab report',
      uploaded: 'Dec 18, 2024 10:24 AM',
      icon: 'pdf',
    },
    {
      name: 'PeripheralSmear_20241218.pdf',
      size: '512 KB',
      type: 'Lab report',
      uploaded: 'Dec 18, 2024 11:45 AM',
      icon: 'pdf',
    },
    {
      name: 'Old_Prescription_2023.jpg',
      size: '1.2 MB',
      type: 'Prescription photo',
      uploaded: 'Dec 18, 2024 09:15 AM',
      icon: 'img',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-3">
      {docs.map((doc, i) => (
        <div
          key={i}
          className="rounded-lg border p-4 flex items-start gap-4"
          style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}
        >
          <div
            className="flex-shrink-0 w-10 h-10 rounded-md flex items-center justify-center"
            style={{ backgroundColor: 'var(--color-bg-surface)', border: '1px solid var(--color-border)' }}
          >
            {doc.icon === 'pdf' ? (
              <FileText className="w-5 h-5 text-blue-400" />
            ) : (
              <ImageIcon className="w-5 h-5 text-amber-400" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <MonoValue size="xs" className="block truncate font-medium mb-1" style={{ color: 'var(--color-text-primary)' }}>
              {doc.name}
            </MonoValue>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                {doc.size}
              </span>
              <StatusBadge label={doc.type} variant="info" size="sm" />
              <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                {doc.uploaded}
              </span>
            </div>
          </div>
          <button
            className="flex-shrink-0 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors"
            style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}
          >
            View
          </button>
        </div>
      ))}
    </div>
  )
}

function NotesTab() {
  const [newNote, setNewNote] = useState('')

  const notes = [
    {
      initials: 'VA',
      doctor: 'Dr. Vikram Anand',
      time: 'Dec 18, 2024, 11:30 AM',
      text: 'Patient is oriented and cooperative. Denies any rash or bleeding tendency. Gave history of consuming water from open source in Jaisalmer. Advised strict bed rest and hydration. Awaiting smear results.',
    },
    {
      initials: 'SP',
      doctor: 'Dr. Sunita Patel',
      time: 'Dec 18, 2024, 2:15 PM',
      text: 'Reviewed CBC — thrombocytopenia significant. Dengue less likely given no rash. Malaria smear pending — if positive, start artemether-lumefantrine immediately. Check G6PD before primaquine.',
    },
  ]

  return (
    <div className="space-y-4">
      {notes.map((note, i) => (
        <div
          key={i}
          className="rounded-lg border p-4"
          style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}
        >
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
              style={{ backgroundColor: 'var(--color-bg-surface)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border)' }}
            >
              {note.initials}
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                {note.doctor}
              </p>
              <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                {note.time}
              </p>
            </div>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
            {note.text}
          </p>
        </div>
      ))}

      {/* Add note */}
      <div
        className="rounded-lg border p-4 space-y-3"
        style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}
      >
        <textarea
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          placeholder="Add a note..."
          rows={3}
          className="w-full text-sm rounded-md px-3 py-2 resize-none outline-none focus:ring-1 focus:ring-blue-600"
          style={{
            backgroundColor: 'var(--color-bg-surface)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border)',
          }}
        />
        <div className="flex justify-end">
          <button
            className="px-4 py-2 text-sm font-medium rounded-md transition-colors"
            style={{ backgroundColor: 'var(--color-primary)', color: '#fff' }}
          >
            Add Note
          </button>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Right Panel
// ---------------------------------------------------------------------------

function RightPanel() {
  const [expandedAgents, setExpandedAgents] = useState<Record<string, boolean>>({})
  const [expandedConflicts, setExpandedConflicts] = useState<Record<number, boolean>>({})

  const toggleAgent = (id: string) =>
    setExpandedAgents((prev) => ({ ...prev, [id]: !prev[id] }))

  const toggleConflict = (i: number) =>
    setExpandedConflicts((prev) => ({ ...prev, [i]: !prev[i] }))

  const conflicts = [
    {
      title: 'NLP vs Epidemiological',
      detail:
        'NLP scores Malaria at 78% based on symptom pattern; Epidemiological agent scores 65% due to different seasonal weighting factor applied to monsoon data.',
    },
    {
      title: 'Lab vs Hypothesis',
      detail:
        'Lab agent weights thrombocytopenia more heavily for Dengue (72%) than Hypothesis agent (65%) which applies broader Bayesian prior for Malaria.',
    },
  ]

  const quickActions = [
    { label: 'Share Case', icon: Share2 },
    { label: 'Request Specialist', icon: UserPlus },
    { label: 'Print Summary', icon: Printer },
    { label: 'Export FHIR', icon: Download },
    { label: 'Re-analyze', icon: RefreshCw },
  ]

  return (
    <div className="p-4 space-y-4">
      {/* Agent Pulse Ring */}
      <div className="flex flex-col items-center py-4">
        <AgentPulseRing size="md" />
        <p className="mt-2 text-xs font-medium text-green-400">Analysis Complete</p>
      </div>

      {/* Agent Status Cards */}
      <div className="space-y-2">
        {AGENT_CARDS.map((agent) => {
          const isExpanded = expandedAgents[agent.id] ?? false
          return (
            <div
              key={agent.id}
              className="rounded-md border overflow-hidden"
              style={{
                backgroundColor: 'var(--color-bg-elevated)',
                borderColor: 'var(--color-border)',
                borderLeftWidth: '3px',
                borderLeftColor: AGENT_COLORS[agent.id],
              }}
            >
              <div className="p-3">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <AgentBadge id={agent.id} />
                    <StatusBadge label="Complete" variant="success" dot size="sm" />
                  </div>
                </div>
                <div className="flex items-center justify-between mb-1">
                  <MonoValue size="sm" className="font-bold" style={{ color: AGENT_COLORS[agent.id] }}>
                    {agent.confidence}%
                  </MonoValue>
                  <MonoValue size="xs" style={{ color: 'var(--color-text-muted)' }}>
                    {agent.duration}
                  </MonoValue>
                </div>
                <p className="text-xs mb-2" style={{ color: 'var(--color-text-secondary)' }}>
                  {agent.summary}
                </p>
                <button
                  onClick={() => toggleAgent(agent.id)}
                  className="flex items-center gap-1 text-xs rounded-md px-2 py-1 transition-colors"
                  style={{
                    color: 'var(--color-text-muted)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  Details
                  {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>
                {isExpanded && (
                  <p
                    className="text-xs leading-relaxed mt-2 pt-2 border-t"
                    style={{ color: 'var(--color-text-secondary)', borderColor: 'var(--color-border)' }}
                  >
                    {agent.fullOutput}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Inter-Agent Consensus */}
      <div
        className="rounded-md border p-4 flex flex-col items-center"
        style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}
      >
        <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--color-text-muted)' }}>
          Inter-Agent Consensus
        </p>
        <ConfidenceGauge value={71} label="Consensus" size="md" />
      </div>

      {/* Conflict Highlights */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--color-text-muted)' }}>
          Conflict Highlights
        </p>
        <div className="space-y-2">
          {conflicts.map((conflict, i) => (
            <div
              key={i}
              className="rounded-md border border-amber-900/40 bg-amber-500/5 overflow-hidden"
            >
              <button
                onClick={() => toggleConflict(i)}
                className="w-full flex items-center justify-between px-3 py-2.5 text-left"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 text-amber-400" />
                  <span className="text-xs font-medium text-amber-300">{conflict.title}</span>
                </div>
                {expandedConflicts[i] ? (
                  <ChevronUp className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                )}
              </button>
              {expandedConflicts[i] && (
                <div
                  className="px-3 pb-3 pt-1 text-xs leading-relaxed border-t border-amber-900/30"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {conflict.detail}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="border-t pt-4" style={{ borderColor: 'var(--color-border)' }}>
        <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--color-text-muted)' }}>
          Quick Actions
        </p>
        <div className="grid grid-cols-2 gap-2">
          {quickActions.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className="flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-md border transition-colors"
              style={{
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-secondary)',
                backgroundColor: 'var(--color-bg-elevated)',
              }}
            >
              <Icon className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main Page
// ---------------------------------------------------------------------------

export default function CaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [activeTab, setActiveTab] = useState<Tab>('Overview')

  void id // id available for API calls

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'var(--color-bg-base)' }}>
      {/* ------------------------------------------------------------------ */}
      {/* LEFT PANEL                                                           */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden" style={{ width: '60%' }}>
        {/* Sticky patient header */}
        <div
          className="sticky top-0 z-10 px-6 py-3 border-b flex-shrink-0"
          style={{ backgroundColor: 'var(--color-bg-surface)', borderColor: 'var(--color-border)' }}
        >
          {/* Row 1 */}
          <div className="flex items-center gap-3 flex-wrap mb-1.5">
            <span className="text-xl font-semibold" style={{ color: 'var(--color-text-primary)' }}>
              Prasad Raghunathan
            </span>
            <span
              className="text-xs px-2 py-0.5 rounded border"
              style={{
                color: 'var(--color-text-secondary)',
                borderColor: 'var(--color-border)',
                backgroundColor: 'var(--color-bg-elevated)',
              }}
            >
              52M
            </span>
            <TriageBadge level="yellow" showLabel size="sm" />
            <span
              className="text-xs px-2 py-0.5 rounded border"
              style={{
                color: 'var(--color-text-secondary)',
                borderColor: 'var(--color-border)',
                backgroundColor: 'var(--color-bg-elevated)',
              }}
            >
              Medicine
            </span>
            <StatusBadge label="Complete" variant="success" dot size="sm" />
          </div>
          {/* Row 2 */}
          <div className="flex items-center gap-4 flex-wrap">
            <MonoValue size="xs" style={{ color: 'var(--color-text-muted)' }}>
              CASE-2024-00847
            </MonoValue>
            <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--color-text-muted)' }}>
              <Clock className="w-3 h-3" />
              Case opened: Dec 18, 2024
            </span>
            <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--color-text-muted)' }}>
              <User className="w-3 h-3" />
              Dr. Vikram Anand
            </span>
          </div>
        </div>

        {/* Sticky tab navigation */}
        <div
          className="sticky top-[72px] z-10 flex border-b flex-shrink-0 px-6 overflow-x-auto"
          style={{ backgroundColor: 'var(--color-bg-surface)', borderColor: 'var(--color-border)' }}
        >
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px',
                activeTab === tab
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent hover:text-slate-300',
              )}
              style={{
                color: activeTab === tab ? undefined : 'var(--color-text-muted)',
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab content area */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'Overview' && <OverviewTab />}
          {activeTab === 'Differential' && <DifferentialTab />}
          {activeTab === 'Evidence' && <EvidenceTab />}
          {activeTab === 'Timeline' && <TimelineTab />}
          {activeTab === 'Medications' && <MedicationsTab />}
          {activeTab === 'Documents' && <DocumentsTab />}
          {activeTab === 'Notes' && <NotesTab />}
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* RIGHT PANEL                                                          */}
      {/* ------------------------------------------------------------------ */}
      <div
        className="sticky top-0 h-screen overflow-y-auto flex-shrink-0 border-l"
        style={{
          width: '40%',
          backgroundColor: 'var(--color-bg-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <RightPanel />
      </div>
    </div>
  )
}
