'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Brain,
  ChevronLeft,
  ChevronRight,
  Check,
  Activity,
  Zap,
} from 'lucide-react'
import { AgentPulseRing } from '@/components/clinical/AgentPulseRing'
import { AgentCard } from '@/components/clinical/AgentCard'
import { ConfidenceGauge } from '@/components/clinical/ConfidenceGauge'
import { VitalsGrid } from '@/components/clinical/vitals-grid'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { MonoValue } from '@/components/ui/MonoValue'
import { getCaseById } from './demo-case'
import { cn, formatConfidence } from '@/lib/utils'
import type { AgentId } from '@/types/agent'

const DEMO_CASE = getCaseById('CASE-001')

const STEPS = [
  { n: 1, label: 'Patient Intake' },
  { n: 2, label: 'Clinical Notes' },
  { n: 3, label: 'Vitals & Labs' },
  { n: 4, label: 'AI Analysis' },
  { n: 5, label: 'Differential' },
] as const

function StepIndicator({
  current,
  onSelect,
}: {
  current: number
  onSelect: (n: number) => void
}) {
  return (
    <div className="flex items-center justify-center gap-0 px-4 py-5 border-b border-border-secondary overflow-x-auto">
      {STEPS.map(({ n, label }, i) => {
        const isCompleted = n < current
        const isActive = n === current
        return (
          <div key={n} className="flex items-center">
            {i > 0 && (
              <div
                className={cn(
                  'w-8 h-px shrink-0',
                  n <= current ? 'bg-foreground' : 'bg-border-secondary'
                )}
              />
            )}
            <button
              type="button"
              onClick={() => onSelect(n)}
              className="flex flex-col items-center gap-1.5 bg-transparent border-0 cursor-pointer px-1"
            >
              <div
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold border-2 transition-colors duration-fast',
                  isCompleted && 'bg-background border-success text-success',
                  isActive && !isCompleted && 'bg-foreground border-primary text-background',
                  !isActive && !isCompleted && 'bg-surface-secondary border-border-secondary text-tertiary'
                )}
              >
                {isCompleted ? <Check className="h-3.5 w-3.5" aria-hidden /> : n}
              </div>
              <span
                className={cn(
                  'text-2xs font-medium whitespace-nowrap',
                  isActive ? 'text-foreground' : isCompleted ? 'text-success' : 'text-tertiary'
                )}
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

export default function DemoPage() {
  const [step, setStep] = useState(1)
  const [completedAgents, setCompletedAgents] = useState<AgentId[]>([])

  const caseData = DEMO_CASE
  const latestVitals = caseData?.vitals[caseData.vitals.length - 1]
  const vitalsForGrid = latestVitals
    ? {
        bp_systolic: latestVitals.bpSystolic,
        bp_diastolic: latestVitals.bpDiastolic,
        heartRate: latestVitals.heartRate,
        respiratoryRate: latestVitals.respiratoryRate,
        temperature: latestVitals.temperatureCelsius,
        spo2: latestVitals.spo2,
        weight: latestVitals.weightKg,
      }
    : undefined

  const agentIds = useMemo(
    () => (caseData?.agentOutputs.map((o) => o.agentId) ?? []) as AgentId[],
    [caseData]
  )

  useEffect(() => {
    if (step !== 4) {
      setCompletedAgents([])
      return
    }
    setCompletedAgents([])
    let idx = 0
    const interval = setInterval(() => {
      if (idx < agentIds.length) {
        setCompletedAgents((prev) => [...prev, agentIds[idx]])
        idx++
      } else {
        clearInterval(interval)
        setTimeout(() => setStep(5), 600)
      }
    }, 700)
    return () => clearInterval(interval)
  }, [step, agentIds])

  const agentStatuses = useMemo(() => {
    const statuses: Partial<Record<AgentId, 'queued' | 'running' | 'complete'>> = {}
    agentIds.forEach((id, i) => {
      if (completedAgents.includes(id)) statuses[id] = 'complete'
      else if (i === completedAgents.length) statuses[id] = 'running'
      else statuses[id] = 'queued'
    })
    return statuses
  }, [agentIds, completedAgents])

  if (!caseData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-secondary">
        Demo case unavailable.
      </div>
    )
  }

  const allAgentsDone = completedAgents.length === agentIds.length
  const topDiagnosis = caseData.differential[0]
  const consensusPct = Math.round(caseData.interAgentAgreementScore * 100)

  return (
    <div className="min-h-screen bg-background text-foreground">
      <nav className="sticky top-0 z-50 flex items-center justify-between border-b border-border-secondary bg-background px-6 h-14">
        <div className="flex items-center gap-2.5">
          <Brain className="h-5 w-5 text-primary" aria-hidden />
          <span className="font-bold">MediSync AI</span>
          <span className="rounded border border-primary/30 bg-surface-secondary px-1.5 py-0.5 text-2xs font-semibold uppercase tracking-wider text-foreground">
            Demo
          </span>
        </div>
        <Link
          href="/#request-demo"
          className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90 transition-colors duration-fast"
        >
          Request a Demo
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </nav>

      <StepIndicator current={step} onSelect={setStep} />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="card p-6 sm:p-8">
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="font-display text-xl font-semibold text-foreground">
                Patient Registration — {caseData.patientName}
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { label: 'Full Name', value: caseData.patientName, span: 2 },
                  { label: 'Age / Gender', value: '54y · Male' },
                  { label: 'Case ID', value: caseData.id },
                  { label: 'ABHA ID', value: '45381276903412' },
                  { label: 'Location', value: 'Jaipur Rural, Rajasthan' },
                  { label: 'Department', value: caseData.department },
                  { label: 'Chief Complaint', value: caseData.chiefComplaint, span: 2 },
                  { label: 'Triage', value: caseData.triageLevel.toUpperCase() },
                  { label: 'Language', value: caseData.language },
                ].map((field) => (
                  <div
                    key={field.label}
                    className={field.span === 2 ? 'sm:col-span-2' : undefined}
                  >
                    <p className="text-xs font-medium text-tertiary mb-1">{field.label}</p>
                    <div className="rounded-md border border-border-secondary bg-surface-secondary px-3 py-2 text-sm text-foreground">
                      {field.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="font-display text-xl font-semibold text-foreground">Clinical Documentation</h2>
                <StatusBadge label={`${caseData.language} → English`} variant="info" size="sm" />
              </div>
              <div className="rounded-lg border border-border-secondary bg-surface-secondary p-4 text-sm text-secondary leading-relaxed whitespace-pre-line">
                {caseData.clinicalNotes}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h2 className="font-display text-xl font-semibold text-foreground">Vitals & Laboratory</h2>
              {vitalsForGrid && <VitalsGrid vitals={vitalsForGrid} />}
              <div className="flex items-start gap-2 rounded-lg border border-warning/40 border-l-[3px] border-l-warning bg-background px-4 py-3 text-sm text-warning">
                <Activity className="h-4 w-4 shrink-0 mt-0.5" aria-hidden />
                Fever 39.1°C with tachycardia — thrombocytopenia flagged for dengue/malaria workup
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {caseData.labResults.map((lab) => (
                  <div
                    key={lab.id}
                    className="rounded-lg border border-border-secondary bg-surface-secondary p-3"
                  >
                    <p className="text-xs text-tertiary">{lab.name}</p>
                    <div className="flex items-baseline gap-2 mt-1">
                      <MonoValue
                        size="lg"
                        className={cn(
                          'font-semibold',
                          lab.status === 'critical' ? 'text-danger' : 'text-foreground'
                        )}
                      >
                        {lab.value.toLocaleString('en-IN')}
                      </MonoValue>
                      <span className="text-xs text-tertiary">{lab.unit}</span>
                      {lab.status !== 'normal' && (
                        <StatusBadge
                          label={lab.status}
                          variant={lab.status === 'critical' ? 'danger' : 'warning'}
                          size="sm"
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-8">
              <h2 className="font-display text-xl font-semibold text-foreground">Multi-Agent AI Pipeline</h2>
              <div className="flex justify-center">
                <AgentPulseRing variant="dashboard" showLabels agentStatuses={agentStatuses} />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {caseData.agentOutputs.map((output) => {
                  const status = agentStatuses[output.agentId] ?? 'queued'
                  const variant =
                    status === 'complete' ? 'success' : status === 'running' ? 'info' : 'muted'
                  return (
                    <div key={output.agentId} className="card p-3">
                      <StatusBadge
                        label={status.charAt(0).toUpperCase() + status.slice(1)}
                        variant={variant}
                        dot
                        size="sm"
                      />
                      <p className="mt-2 text-xs text-secondary line-clamp-2">
                        {output.summary}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-8">
              <h2 className="font-display text-xl font-semibold text-foreground">AI Differential Diagnosis</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {caseData.differential.map((dx) => (
                  <div key={dx.id} className="card p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <MonoValue size="xs" className="text-tertiary">
                          {dx.icdCode}
                        </MonoValue>
                        <p className="text-sm font-medium text-foreground mt-0.5">
                          {dx.diagnosisName}
                        </p>
                      </div>
                      <MonoValue
                        size="lg"
                        className='font-mono font-bold shrink-0 text-foreground'
                      >
                        {formatConfidence(dx.confidence)}
                      </MonoValue>
                    </div>
                    <div className="h-1.5 rounded-full bg-surface-secondary overflow-hidden">
                      <div
                        className="h-full rounded-full bg-foreground transition-all duration-slow"
                        style={{ width: `${Math.round(dx.confidence * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-center">
                <ConfidenceGauge
                  value={consensusPct}
                  size="lg"
                  label="Inter-Agent Consensus"
                />
              </div>
              <div className="rounded-lg border border-primary/30 bg-surface-secondary p-4 flex gap-3">
                <Zap className="h-4 w-4 text-primary shrink-0 mt-0.5" aria-hidden />
                <div>
                  <p className="text-xs font-semibold text-foreground mb-1">Recommended Action</p>
                  <p className="text-sm text-foreground leading-relaxed">
                    Obtain peripheral smear and NS1 antigen stat. Avoid NSAIDs given thrombocytopenia.
                    Consider presumptive ACT per WHO guidelines while ruling out dengue haemorrhagic fever.
                    Top diagnosis: {topDiagnosis?.diagnosisName} at{' '}
                    {formatConfidence(topDiagnosis?.confidence ?? 0)}.
                  </p>
                </div>
              </div>
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-foreground">Agent Outputs</h3>
                {caseData.agentOutputs.slice(0, 4).map((output) => (
                  <AgentCard key={output.agentId} output={output} />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-between mt-6">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex items-center gap-1.5 rounded-md border border-border-secondary bg-surface-secondary px-4 py-2 text-sm text-secondary hover:text-foreground transition-colors duration-fast"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden />
              Previous
            </button>
          ) : (
            <div />
          )}
          {step < 5 && (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              disabled={step === 4 && !allAgentsDone}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium transition-colors duration-fast',
                step === 4 && !allAgentsDone
                  ? 'bg-surface-secondary text-tertiary cursor-not-allowed'
                  : 'bg-foreground text-background hover:opacity-90'
              )}
            >
              Next
              <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>
      </main>

      <section className="border-t border-border-secondary bg-background py-16 px-4 text-center">
        <h2 className="font-display text-2xl font-bold text-foreground mb-3">See it work on your real cases.</h2>
        <p className="text-secondary max-w-lg mx-auto mb-6">
          MediSync AI analyses clinical notes, vitals, and lab data to generate differential
          diagnoses in under 90 seconds.
        </p>
        <Link
          href="/#request-demo"
          className="inline-flex items-center gap-2 rounded-md bg-foreground px-6 py-2.5 text-sm font-semibold text-background hover:opacity-90 transition-colors duration-fast"
        >
          Request a Demo
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </section>
    </div>
  )
}
