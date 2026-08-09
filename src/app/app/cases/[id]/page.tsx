'use client'

import { use, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { toast } from 'sonner'
import {
  Clock,
  User,
  FileText,
  Image as ImageIcon,
  Share2,
  UserPlus,
  Printer,
  Download,
  RefreshCw,
  Upload,
  Eye,
  Plus,
  Phone,
} from 'lucide-react'
import { TriageBadge } from '@/components/clinical/TriageBadge'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { MonoValue } from '@/components/ui/MonoValue'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { ForcedAckModal } from '@/components/ui/forced-ack-modal'
import { VitalsGrid } from '@/components/clinical/vitals-grid'
import { AgentStatusDots } from '@/components/clinical/agent-status-dots'
import { AgentCard } from '@/components/clinical/AgentCard'
import { DiagnosisCard } from '@/components/clinical/DiagnosisCard'
import { InterAgentConsensus } from '@/components/clinical/inter-agent-consensus'
import { DiagnosticUncertaintyIndex } from '@/components/clinical/diagnostic-uncertainty-index'
import { RiskScorePanel } from '@/components/clinical/risk-score-panel'
import { EvidenceTrail } from '@/components/clinical/evidence-trail'
import { AgentDebatePanel } from '@/components/clinical/agent-debate-panel'
import { DoctorDictationControl } from '@/components/voice/doctor-dictation-control'
import { VoiceCallPanel } from '@/components/voice/VoiceCallPanel'
import { DocumentPreviewModal } from '@/components/clinical/document-preview-modal'
import { AssignDoctorControl } from '@/components/clinical/AssignDoctorControl'
import { AddLabResultsDialog } from '@/components/clinical/add-lab-results-dialog'
import { UpdateVitalsDialog } from '@/components/clinical/update-vitals-dialog'
import { useCase, useDiagnosisDecision } from '@/hooks/useCases'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import {
  addCaseNote,
  exportCaseFhir,
  triggerPipeline,
  uploadCaseDocument,
} from '@/lib/api/cases'
import { indexPatientVault } from '@/lib/api/vault'
import { vitalsToGrid, latestVitals } from '@/lib/clinical-utils'
import { cn, formatRelativeTime, formatDate } from '@/lib/utils'
import { AGENT_META } from '@/types/agent'
import type { AgentId, AgentStatus } from '@/types/agent'
import type { EvidenceItem, LabResult, PipelineStatus, UploadedDocument } from '@/types/case'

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

function pipelineVariant(status: PipelineStatus) {
  const map = {
    idle: 'muted',
    running: 'info',
    complete: 'success',
    error: 'danger',
  } as const
  return map[status]
}

function pipelineLabel(status: PipelineStatus): string {
  const map: Record<PipelineStatus, string> = {
    idle: 'Idle',
    running: 'Running',
    complete: 'Complete',
    error: 'Error',
  }
  return map[status]
}

function buildTimeline(caseData: NonNullable<ReturnType<typeof useCase>['data']>) {
  const events: { time: string; actor: string; description: string }[] = []

  events.push({
    time: formatRelativeTime(caseData.updatedAt),
    actor: 'System',
    description: `Case updated — pipeline ${caseData.pipelineStatus}`,
  })

  caseData.notes?.forEach((note) => {
    events.push({
      time: formatRelativeTime(note.createdAt),
      actor: note.authorName,
      description: note.content.slice(0, 120) + (note.content.length > 120 ? '…' : ''),
    })
  })

  caseData.vitals?.forEach((v) => {
    events.push({
      time: formatRelativeTime(v.recordedAt),
      actor: v.recordedBy,
      description: `Vitals recorded — BP ${v.bpSystolic}/${v.bpDiastolic}, HR ${v.heartRate}, Temp ${v.temperatureCelsius}°C`,
    })
  })

  caseData.uploadedDocuments?.forEach((doc) => {
    events.push({
      time: formatRelativeTime(doc.uploadedAt),
      actor: doc.uploadedBy,
      description: `Document uploaded: ${doc.fileName}`,
    })
  })

  events.push({
    time: formatRelativeTime(caseData.createdAt),
    actor: 'System',
    description: 'Case created',
  })

  return events
}

function collectEvidence(
  differential: NonNullable<ReturnType<typeof useCase>['data']>['differential']
): EvidenceItem[] {
  const seen = new Set<string>()
  const items: EvidenceItem[] = []
  for (const dx of differential) {
    for (const ev of dx.supportingEvidence) {
      if (!seen.has(ev.id)) {
        seen.add(ev.id)
        items.push(ev)
      }
    }
  }
  return items
}

export default function CaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const queryClient = useQueryClient()
  const { data: caseData, isLoading, isError, refetch } = useCase(id)
  const diagnosisDecision = useDiagnosisDecision(id)
  const { data: currentUser } = useCurrentUser()
  const canAssignDoctor = currentUser?.role === 'hospital_admin' || currentUser?.role === 'front_desk'
  const [activeTab, setActiveTab] = useState<Tab>('Overview')
  const [criticalAcknowledged, setCriticalAcknowledged] = useState(false)
  const [noteDraft, setNoteDraft] = useState('')
  const [previewDoc, setPreviewDoc] = useState<UploadedDocument | null>(null)
  const [labsDialogOpen, setLabsDialogOpen] = useState(false)
  const [vitalsDialogOpen, setVitalsDialogOpen] = useState(false)
  const [showDoctorLine, setShowDoctorLine] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const invalidateCase = () => {
    void queryClient.invalidateQueries({ queryKey: ['cases', id] })
    void queryClient.invalidateQueries({ queryKey: ['cases'] })
    void refetch()
  }

  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadCaseDocument(id, file),
    onSuccess: async () => {
      toast.success('Document uploaded, parsed, and indexed')
      invalidateCase()
      if (caseData?.patientId) {
        try {
          await indexPatientVault(caseData.patientId)
        } catch {
          /* vault index is best-effort — upload path already indexes */
        }
        // Invalidate regardless of whether the explicit re-index call succeeds;
        // the backend upload handler already indexes the document.
        void queryClient.invalidateQueries({ queryKey: ['patient-vault', caseData.patientId] })
      }
    },
    onError: (err) => {
      const message =
        axios.isAxiosError(err) &&
        (err.response?.data as { error?: string; message?: string } | undefined)
          ? (err.response?.data as { error?: string; message?: string }).error ||
            (err.response?.data as { message?: string }).message
          : undefined
      toast.error(message || 'Failed to upload document')
    },
  })

  const noteMutation = useMutation({
    mutationFn: (content: string) =>
      addCaseNote(id, content, caseData?.assignedDoctorName || 'Clinician'),
    onSuccess: () => {
      toast.success('Note saved')
      setNoteDraft('')
      invalidateCase()
    },
    onError: () => toast.error('Failed to save note'),
  })

  const reanalyzeMutation = useMutation({
    mutationFn: () => triggerPipeline(id),
    onSuccess: () => {
      toast.success('Re-analysis started')
      invalidateCase()
    },
    onError: () => toast.error('Failed to start re-analysis'),
  })

  async function handleShare() {
    const url = typeof window !== 'undefined' ? window.location.href : `/app/cases/${id}`
    try {
      if (navigator.share) {
        await navigator.share({
          title: `MediSync case ${id}`,
          text: caseData?.patientName
            ? `Clinical case for ${caseData.patientName}`
            : 'MediSync clinical case',
          url,
        })
        return
      }
      await navigator.clipboard.writeText(url)
      toast.success('Case link copied to clipboard')
    } catch {
      toast.error('Could not share case link')
    }
  }

  function handleRefer() {
    const patientId = caseData?.patientId
    router.push(
      patientId
        ? `/app/telemedicine?patientId=${encodeURIComponent(patientId)}&caseId=${encodeURIComponent(id)}`
        : '/app/telemedicine'
    )
  }

  async function handleExportFhir() {
    try {
      const blob = await exportCaseFhir(id)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `medisync-case-${id}-fhir.json`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('FHIR bundle downloaded')
    } catch {
      toast.error('Failed to export FHIR')
    }
  }

  const agentStatuses = useMemo(() => {
    if (!caseData) return undefined
    const map: Partial<Record<AgentId, AgentStatus>> = {}
    ;(caseData.agentOutputs ?? []).forEach((o) => {
      map[o.agentId] = o.status
    })
    return map
  }, [caseData])

  const timeline = useMemo(
    () => (caseData ? buildTimeline(caseData) : []),
    [caseData]
  )

  const evidenceItems = useMemo(
    () => (caseData ? collectEvidence(caseData.differential ?? []) : []),
    [caseData]
  )

  const latest = caseData ? latestVitals(caseData.vitals ?? []) : undefined
  const agreementPct = caseData
    ? Math.round(
        caseData.interAgentAgreementScore <= 1
          ? caseData.interAgentAgreementScore * 100
          : caseData.interAgentAgreementScore
      )
    : 0

  const labRows = useMemo(
    () =>
      (caseData?.labResults ?? []).map((lab) => {
        const raw = lab as Partial<LabResult> & {
          testName?: string
          refLow?: number
          refHigh?: number
        }
        const refMin = raw.referenceMin ?? raw.refLow
        const refMax = raw.referenceMax ?? raw.refHigh
        return {
          name: raw.name ?? raw.testName ?? 'Unknown test',
          value: raw.value ?? '—',
          unit: raw.unit ?? '',
          reference:
            refMin != null && refMax != null && !(refMin === 0 && refMax === 0)
              ? `${refMin}–${refMax}`
              : '—',
          recordedAt: raw.recordedAt,
        }
      }),
    [caseData]
  )

  const allDrugWarnings = useMemo(
    () => caseData?.differential?.flatMap((d) => d.drugWarnings ?? []) ?? [],
    [caseData]
  )
  const criticalWarnings = useMemo(
    () => allDrugWarnings.filter((w) => w.severity === 'critical'),
    [allDrugWarnings]
  )
  const showCriticalModal =
    !criticalAcknowledged &&
    criticalWarnings.length > 0 &&
    caseData?.pipelineStatus === 'complete'

  if (isLoading) {
    return <LoadingSkeleton variant="page" />
  }

  if (isError || !caseData) {
    return (
      <EmptyState
        title="Case not found"
        description={`No case exists with ID ${id}.`}
        action={{
          label: 'Back to cases',
          onClick: () => {
            window.location.href = '/app/cases'
          },
        }}
      />
    )
  }

  const nlpSummary =
    (caseData.agentOutputs ?? []).find((o) => o.agentId === 'nlp')?.summary ?? caseData.clinicalNotes

  return (
    <>
      <ForcedAckModal
        open={showCriticalModal}
        warnings={criticalWarnings}
        onAcknowledge={() => setCriticalAcknowledged(true)}
      />

      <div className="fullbleed-workspace flex flex-col bg-background animate-fade-in">
        {/* Patient context bar */}
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border-secondary bg-background px-6">
          <div className="flex min-w-0 items-center gap-3">
            <TriageBadge level={caseData.triageLevel} />
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-semibold leading-tight text-foreground">
                {caseData.patientName ?? 'Unknown Patient'}
              </h1>
              <div className="mt-0.5 flex items-center gap-2.5">
                <MonoValue size="xs" color="muted">{caseData.id}</MonoValue>
                <span className="text-tertiary">·</span>
                <span className="text-xs text-tertiary">{caseData.department}</span>
                <span className="text-tertiary">·</span>
                <span className="inline-flex items-center gap-1 text-xs text-tertiary">
                  <User className="h-3 w-3" aria-hidden />
                  {caseData.assignedDoctorName}
                </span>
              </div>
            </div>
            <StatusBadge
              label={pipelineLabel(caseData.pipelineStatus)}
              variant={pipelineVariant(caseData.pipelineStatus)}
              size="sm"
              dot
            />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden text-xs text-tertiary sm:block">
              <Clock className="mr-1 inline h-3 w-3" aria-hidden />
              Opened {formatDate(caseData.createdAt)}
            </span>
            {canAssignDoctor && (
              <AssignDoctorControl
                caseId={caseData.id}
                currentDoctorId={caseData.assignedDoctorId}
                currentDoctorName={caseData.assignedDoctorName}
              />
            )}
            <Link
              href={`/app/cases/${caseData.id}/print`}
              className="btn-secondary btn-sm inline-flex items-center gap-1.5"
              aria-label="Print case"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden />
              Print
            </Link>
            <button
              type="button"
              className="btn-secondary btn-sm inline-flex items-center gap-1.5"
              aria-label="Share case"
              onClick={() => void handleShare()}
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden />
              Share
            </button>
            <button
              type="button"
              className="btn-secondary btn-sm inline-flex items-center gap-1.5"
              aria-label="Refer case"
              onClick={handleRefer}
            >
              <UserPlus className="h-3.5 w-3.5" aria-hidden />
              Refer
            </button>
            <button
              type="button"
              className="btn-secondary btn-sm inline-flex items-center gap-1.5"
              aria-label="Call doctor line"
              onClick={() => setShowDoctorLine(true)}
            >
              <Phone className="h-3.5 w-3.5" aria-hidden />
              Call Doctor Line
            </button>
          </div>
        </header>

        {/* Split workspace */}
        <div className="flex flex-1 flex-col overflow-hidden lg:flex-row">
          {/* Left panel — clinical content */}
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden border-b border-border-secondary lg:border-b-0 lg:border-r">
            <nav
              className="app-tabs mx-6 mt-4 shrink-0 overflow-x-auto"
              aria-label="Case workspace tabs"
            >
              {TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={cn('app-tab whitespace-nowrap', activeTab === tab && 'app-tab-active')}
                  aria-selected={activeTab === tab}
                  role="tab"
                >
                  {tab}
                </button>
              ))}
            </nav>

            <div className="flex-1 overflow-y-auto p-6" role="tabpanel">
              {activeTab === 'Overview' && (
                <div className="space-y-6">
                  <div className="panel rounded-xl border border-border-primary border-l-[3px] border-l-warning bg-background p-6">
                    <p className="mb-2 text-xs font-medium uppercase tracking-widest text-tertiary">
                      Chief Complaint
                    </p>
                    <p className="text-sm font-medium leading-relaxed text-foreground">{caseData.chiefComplaint}</p>
                  </div>

                  {/* Diagnostic Uncertainty Index — paper's core contribution, always first after complaint */}
                  <DiagnosticUncertaintyIndex
                    agreementScore={agreementPct}
                    conflicts={caseData.conflicts}
                    pipelineComplete={caseData.pipelineStatus === 'complete'}
                  />

                  <div className="card p-6">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p className="text-xs font-medium uppercase tracking-widest text-tertiary">
                        Latest Vitals
                      </p>
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        onClick={() => setVitalsDialogOpen(true)}
                      >
                        Update Vitals
                      </button>
                    </div>
                    {latest ? (
                      <VitalsGrid vitals={vitalsToGrid(latest)} compact />
                    ) : (
                      <p className="text-sm text-tertiary">No vitals recorded yet.</p>
                    )}
                  </div>

                  <div>
                    <p className="text-xs font-medium uppercase tracking-widest text-tertiary mb-3">
                      Risk Scores
                    </p>
                    <RiskScorePanel scores={caseData.riskScores} />
                  </div>

                  <div className="card p-6">
                    <p className="text-xs font-medium uppercase tracking-widest text-tertiary mb-2">
                      Clinical Summary (NLP)
                    </p>
                    <p className="text-sm text-secondary leading-relaxed">{nlpSummary}</p>
                  </div>
                </div>
              )}

              {activeTab === 'Differential' && (
                <div className="space-y-4">
                  {(caseData.conflicts ?? []).length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-medium uppercase tracking-widest text-tertiary px-1">
                        Agent Debates
                      </p>
                      {(caseData.conflicts ?? []).map((conflict) => (
                        <AgentDebatePanel key={conflict.id} conflict={conflict} />
                      ))}
                    </div>
                  )}
                  {(caseData.differential ?? []).map((dx) => (
                    <DiagnosisCard
                      key={dx.id}
                      diagnosis={dx}
                      onAccept={() =>
                        diagnosisDecision.mutate({
                          dxId: dx.id,
                          payload: { decision: 'accepted' },
                        })
                      }
                      onModify={({ reason, modifiedDiagnosis, doctorNote }) =>
                        diagnosisDecision.mutate({
                          dxId: dx.id,
                          payload: {
                            decision: 'modified',
                            modifiedDiagnosis,
                            doctorNote,
                            overrideReasonCode: reason?.code,
                            overrideReasonNote: reason?.note,
                          },
                        })
                      }
                      onReject={(reason) =>
                        diagnosisDecision.mutate({
                          dxId: dx.id,
                          payload: {
                            decision: 'rejected',
                            overrideReasonCode: reason?.code,
                            overrideReasonNote: reason?.note,
                          },
                        })
                      }
                    />
                  ))}
                </div>
              )}

              {activeTab === 'Evidence' && <EvidenceTrail items={evidenceItems} />}

              {activeTab === 'Timeline' && (
                <div className="relative space-y-6 pl-6">
                  <div className="absolute left-2 top-0 bottom-0 w-px bg-border-secondary" aria-hidden />
                  {timeline.map((event, i) => (
                    <div key={i} className="relative">
                      <span
                        className="absolute -left-4 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-background bg-foreground"
                        aria-hidden
                      />
                      <div className="flex flex-wrap items-center gap-2 mb-0.5">
                        <MonoValue size="xs" color="muted">
                          {event.time}
                        </MonoValue>
                        <span className="text-xs font-medium text-secondary">{event.actor}</span>
                      </div>
                      <p className="text-sm text-foreground">{event.description}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'Medications' && (
                <div className="space-y-6">
                  {allDrugWarnings.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-xs font-medium uppercase tracking-widest text-tertiary">
                        Drug Warnings
                      </p>
                      {allDrugWarnings.map((w) => (
                        <div
                          key={w.id}
                          className={cn(
                            'rounded-lg border border-l-[3px] bg-background p-3 text-sm text-secondary',
                            w.severity === 'critical'
                              ? 'border-border-primary border-l-danger'
                              : w.severity === 'moderate'
                                ? 'border-border-primary border-l-warning'
                                : 'border-border-secondary border-l-border-secondary'
                          )}
                        >
                          <div className="mb-1 flex items-center gap-2">
                            <StatusBadge
                              label={w.severity}
                              variant={
                                w.severity === 'critical'
                                  ? 'danger'
                                  : w.severity === 'moderate'
                                    ? 'warning'
                                    : 'muted'
                              }
                              size="sm"
                              dot
                            />
                            <span className="font-medium text-foreground">
                              {w.drug1} + {w.drug2}
                            </span>
                          </div>
                          {w.description}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-tertiary">No medication warnings flagged by agents.</p>
                  )}

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-medium uppercase tracking-widest text-tertiary">
                        Lab Results
                      </p>
                      <button
                        type="button"
                        className="btn-secondary btn-sm inline-flex items-center gap-1.5"
                        onClick={() => setLabsDialogOpen(true)}
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden />
                        Add Lab Results
                      </button>
                    </div>
                    {labRows.length === 0 ? (
                      <p className="text-sm text-tertiary py-4 text-center">
                        No lab results recorded for this case yet.
                      </p>
                    ) : (
                      <div className="overflow-x-auto rounded-xl border border-border-primary">
                        <table className="w-full text-sm" aria-label="Case lab results">
                          <thead>
                            <tr className="border-b border-border-primary bg-background text-left text-xs text-tertiary">
                              <th className="px-3 py-2 font-medium">Test</th>
                              <th className="px-3 py-2 font-medium">Value</th>
                              <th className="px-3 py-2 font-medium">Unit</th>
                              <th className="px-3 py-2 font-medium">Reference</th>
                              <th className="px-3 py-2 font-medium">Recorded</th>
                            </tr>
                          </thead>
                          <tbody>
                            {labRows.map((row, i) => (
                              <tr key={i} className="border-b border-border-secondary last:border-b-0">
                                <td className="px-3 py-2 text-foreground">{row.name}</td>
                                <td className="px-3 py-2">
                                  <MonoValue size="xs">{String(row.value)}</MonoValue>
                                </td>
                                <td className="px-3 py-2 text-tertiary">{row.unit}</td>
                                <td className="px-3 py-2">
                                  <MonoValue size="xs" className="text-tertiary">
                                    {row.reference}
                                  </MonoValue>
                                </td>
                                <td className="px-3 py-2 text-xs text-tertiary">
                                  {row.recordedAt ? formatRelativeTime(row.recordedAt) : '—'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'Documents' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-secondary">
                      Upload PDFs or images (JPG/PNG). Files attach to this case and can be indexed into the patient vault.
                    </p>
                    <div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.md,.txt,application/pdf,image/jpeg,image/png,text/plain,text/markdown"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) uploadMutation.mutate(file)
                          e.target.value = ''
                        }}
                      />
                      <button
                        type="button"
                        className="btn-primary btn-sm"
                        disabled={uploadMutation.isPending}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload className="h-3.5 w-3.5" aria-hidden />
                        {uploadMutation.isPending ? 'Uploading…' : 'Upload document'}
                      </button>
                    </div>
                  </div>

                  {(caseData.uploadedDocuments ?? []).length === 0 ? (
                    <p className="text-sm text-tertiary py-4 text-center">
                      No documents uploaded yet. Use Upload document to add the first file.
                    </p>
                  ) : (
                    (caseData.uploadedDocuments ?? []).map((doc) => (
                      <div key={doc.id} className="card flex items-start gap-4 p-6">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border-secondary bg-surface-secondary">
                          {doc.fileType === 'pdf' ? (
                            <FileText className="h-5 w-5 text-tertiary" aria-hidden />
                          ) : (
                            <ImageIcon className="h-5 w-5 text-tertiary" aria-hidden />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-foreground">
                            {doc.fileName}
                          </p>
                          <p className="text-xs text-tertiary mt-1">
                            {doc.uploadedBy} · {formatRelativeTime(doc.uploadedAt)}
                          </p>
                          {doc.ocrText && (
                            <p className="text-xs text-secondary mt-2 line-clamp-2">{doc.ocrText}</p>
                          )}
                          <p className="text-[11px] text-tertiary mt-1">
                            {doc.ocrStatus === 'complete'
                              ? 'Parsed · searchable in patient vault'
                              : doc.ocrStatus === 'failed'
                                ? 'Parse incomplete — try re-upload'
                                : null}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="btn-secondary btn-sm shrink-0 inline-flex items-center gap-1.5"
                          onClick={() => setPreviewDoc(doc)}
                          aria-label={`Preview ${doc.fileName}`}
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden />
                          Preview
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              <DocumentPreviewModal
                caseId={id}
                document={previewDoc}
                open={previewDoc !== null}
                onClose={() => setPreviewDoc(null)}
              />
              <AddLabResultsDialog
                open={labsDialogOpen}
                onClose={() => setLabsDialogOpen(false)}
                caseId={id}
              />
              <UpdateVitalsDialog
                open={vitalsDialogOpen}
                onClose={() => setVitalsDialogOpen(false)}
                caseId={id}
                latestVitals={latest}
              />
              {activeTab === 'Notes' && (
                <div className="space-y-4">
                  <form
                    className="card space-y-3 p-6"
                    onSubmit={(e) => {
                      e.preventDefault()
                      const content = noteDraft.trim()
                      if (!content) return
                      noteMutation.mutate(content)
                    }}
                  >
                    <label className="app-label" htmlFor="case-note">
                      Add clinical note
                    </label>
                    <textarea
                      id="case-note"
                      className="app-textarea min-h-[100px]"
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Document assessment, plan, or handover notes…"
                      required
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="btn-primary btn-sm"
                        disabled={noteMutation.isPending || !noteDraft.trim()}
                      >
                        {noteMutation.isPending ? 'Saving…' : 'Save note'}
                      </button>
                    </div>
                  </form>

                  {(caseData.notes ?? []).length === 0 ? (
                    <p className="text-sm text-tertiary py-4 text-center">No clinical notes yet.</p>
                  ) : (
                    (caseData.notes ?? []).map((note) => (
                      <article key={note.id} className="card p-6">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full border border-border-secondary bg-surface-secondary text-xs font-bold text-foreground">
                            {note.authorName
                              .split(' ')
                              .map((n) => n[0])
                              .join('')
                              .slice(0, 2)}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-foreground">{note.authorName}</p>
                            <p className="text-xs text-tertiary">{formatDate(note.createdAt, 'dd MMM yyyy, HH:mm')}</p>
                          </div>
                        </div>
                        <p className="text-sm text-secondary leading-relaxed whitespace-pre-wrap">{note.content}</p>
                      </article>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right panel — agent pipeline */}
          <aside
            className="w-full shrink-0 overflow-y-auto border-t border-border-secondary bg-background lg:w-[400px] lg:border-t-0 lg:border-l"
            aria-label="Agent pipeline panel"
          >
            <div className="p-6 space-y-4">
              {/* Agent status — static dots, no idle looping animation */}
              <div className="flex flex-col items-center py-4 gap-3">
                <AgentStatusDots agentStatuses={agentStatuses} />
                <div className="text-center">
                  <p className="text-xs font-medium text-secondary">
                    {caseData.pipelineStatus === 'running'
                      ? 'Analysis in progress'
                      : caseData.pipelineStatus === 'complete'
                        ? 'Analysis complete'
                        : 'Pipeline idle'}
                  </p>
                  {(() => {
                    const totalDuration = (caseData.agentOutputs ?? []).reduce(
                      (sum, o) => sum + (o.durationMs ?? 0),
                      0
                    )
                    return totalDuration > 0 ? (
                      <p className="mt-0.5 text-[11px] text-tertiary">
                        Total duration:{' '}
                        <MonoValue size="xs" color="muted">
                          {totalDuration >= 1000
                            ? `${(totalDuration / 1000).toFixed(2)}s`
                            : `${totalDuration}ms`}
                        </MonoValue>
                      </p>
                    ) : null
                  })()}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-widest text-tertiary px-1">
                  Agent Outputs
                </p>
                {(caseData.agentOutputs ?? []).map((output) => (
                  <AgentCard key={output.agentId} output={output} />
                ))}
              </div>

              {/* Consensus — horizontal bar, no circular gauge */}
              <div className="card p-6">
                <InterAgentConsensus
                  agreement={agreementPct}
                  agentCount={(caseData.agentOutputs ?? []).length || 8}
                />
              </div>

              {(caseData.conflicts ?? []).length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium uppercase tracking-widest text-tertiary px-1">
                    Agent Debates
                  </p>
                  {(caseData.conflicts ?? []).map((conflict) => (
                    <AgentDebatePanel key={conflict.id} conflict={conflict} />
                  ))}
                </div>
              )}

              <div className="border-t border-border-secondary pt-4">
                <p className="text-xs font-medium uppercase tracking-widest text-tertiary mb-3">
                  Quick Actions
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    className="btn-secondary btn-sm justify-start gap-2"
                    onClick={() => void handleShare()}
                  >
                    <Share2 className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    <span className="truncate">Share Case</span>
                  </button>
                  <button
                    type="button"
                    className="btn-secondary btn-sm justify-start gap-2"
                    onClick={handleRefer}
                  >
                    <UserPlus className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    <span className="truncate">Request Specialist</span>
                  </button>
                  <Link
                    href={`/app/cases/${id}/print`}
                    className="btn-secondary btn-sm justify-start gap-2"
                  >
                    <Printer className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    <span className="truncate">Print Summary</span>
                  </Link>
                  <button
                    type="button"
                    className="btn-secondary btn-sm justify-start gap-2"
                    onClick={() => void handleExportFhir()}
                  >
                    <Download className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    <span className="truncate">Export FHIR</span>
                  </button>
                  <button
                    type="button"
                    className="btn-secondary btn-sm justify-start gap-2 col-span-2"
                    disabled={reanalyzeMutation.isPending || caseData.pipelineStatus === 'running'}
                    onClick={() => reanalyzeMutation.mutate()}
                  >
                    <RefreshCw
                      className={cn(
                        'h-3.5 w-3.5 shrink-0',
                        reanalyzeMutation.isPending && 'animate-spin'
                      )}
                      aria-hidden
                    />
                    <span className="truncate">
                      {reanalyzeMutation.isPending || caseData.pipelineStatus === 'running'
                        ? 'Re-analyzing…'
                        : 'Re-analyze'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <DoctorDictationControl
        caseId={id}
        authorName={caseData.assignedDoctorName}
        onNoteConfirmed={() => void refetch()}
      />

      {showDoctorLine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-6">
          <div className="h-[600px] w-full max-w-3xl">
            <VoiceCallPanel
              agentPersona="doctor_line"
              caseId={id}
              onEnd={() => setShowDoctorLine(false)}
            />
          </div>
        </div>
      )}
    </>
  )
}
