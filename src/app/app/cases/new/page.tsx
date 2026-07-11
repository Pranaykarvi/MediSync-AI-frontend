'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import {
  Check,
  ChevronRight,
  ChevronLeft,
  User,
  ClipboardList,
  Activity,
  FlaskConical,
  Pill,
  Paperclip,
  ArrowRight,
  Loader2,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { createCase, triggerPipeline } from '@/lib/api/cases'
import { MonoValue } from '@/components/ui/MonoValue'
import {
  LanguageSelector,
  VoiceInputButton,
  LabPanelForm,
  FileUploadZone,
} from '@/components/forms'
import type { LabResultRow } from '@/components/forms/lab-panel-form'
import type { UploadedFile } from '@/components/forms/file-upload-zone'
import { cn } from '@/lib/utils'

const STEPS = [
  { id: 1, label: 'Patient', icon: User },
  { id: 2, label: 'Symptoms', icon: ClipboardList },
  { id: 3, label: 'Vitals', icon: Activity },
  { id: 4, label: 'Labs', icon: FlaskConical },
  { id: 5, label: 'Medications', icon: Pill },
  { id: 6, label: 'Documents', icon: Paperclip },
] as const

const ABHA_MOCK = {
  abhaId: '91-1234-5678-9012',
  name: 'Rajesh Kumar',
  age: '54',
  gender: 'male',
  contact: '+91 98765 43210',
  district: 'Jaipur Rural',
  state: 'Rajasthan',
  language: 'hi',
}

interface PatientData {
  abhaId: string
  name: string
  age: string
  gender: string
  contact: string
  district: string
  state: string
  language: string
}

interface VitalsData {
  bpSystolic: string
  bpDiastolic: string
  heartRate: string
  respiratoryRate: string
  temperature: string
  spo2: string
  weight: string
  height: string
}

interface Medication {
  id: string
  drugName: string
  dosage: string
  frequency: string
  duration: string
  route: string
}

interface FormData {
  patient: PatientData
  chiefComplaint: string
  symptoms: string[]
  vitals: VitalsData
  labResults: LabResultRow[]
  medications: Medication[]
  files: UploadedFile[]
}

const INITIAL_FORM: FormData = {
  patient: {
    abhaId: '',
    name: '',
    age: '',
    gender: '',
    contact: '',
    district: '',
    state: '',
    language: 'en',
  },
  chiefComplaint: '',
  symptoms: [],
  vitals: {
    bpSystolic: '',
    bpDiastolic: '',
    heartRate: '',
    respiratoryRate: '',
    temperature: '',
    spo2: '',
    weight: '',
    height: '',
  },
  labResults: [],
  medications: [],
  files: [],
}

const SYMPTOM_OPTIONS = [
  'Fever',
  'Cough',
  'Dyspnea',
  'Chest pain',
  'Headache',
  'Nausea',
  'Fatigue',
  'Abdominal pain',
]

const INDIAN_STATES = [
  'Rajasthan',
  'Maharashtra',
  'Karnataka',
  'Tamil Nadu',
  'Delhi',
  'Gujarat',
  'Uttar Pradesh',
  'West Bengal',
]

const INPUT_CLASS =
  'w-full h-10 rounded-md border border-border-secondary bg-surface-secondary px-3 text-sm text-foreground placeholder:text-tertiary focus:outline-none focus:border-foreground transition-colors duration-fast'

const LABEL_CLASS = 'block text-xs font-medium text-secondary mb-1'

function computeBMI(weight: string, height: string): string {
  const w = parseFloat(weight)
  const h = parseFloat(height) / 100
  if (!w || !h) return '—'
  return (w / (h * h)).toFixed(1)
}

function StepIndicator({
  currentStep,
  completedSteps,
}: {
  currentStep: number
  completedSteps: Set<number>
}) {
  return (
    <nav
      className="relative mb-8 flex items-start justify-between overflow-x-auto pb-2"
      aria-label="Case wizard steps"
    >
      {STEPS.map((step, idx) => {
        const isCompleted = completedSteps.has(step.id)
        const isCurrent = currentStep === step.id
        const isPast = completedSteps.has(step.id) || step.id < currentStep
        const Icon = step.icon

        return (
          <div key={step.id} className="flex flex-1 items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-fast',
                  isCompleted
                    ? 'border-primary bg-foreground text-white '
                    : isCurrent
                      ? 'border-primary bg-surface-secondary text-primary'
                      : 'border-border-secondary bg-surface-secondary text-tertiary'
                )}
                aria-current={isCurrent ? 'step' : undefined}
              >
                {isCompleted ? (
                  <Check className="h-3.5 w-3.5" aria-hidden />
                ) : (
                  <Icon className="h-3.5 w-3.5" aria-hidden />
                )}
              </div>
              <span
                className={cn(
                  'text-[11px] font-medium whitespace-nowrap',
                  isCurrent
                    ? 'text-primary'
                    : isCompleted
                      ? 'text-secondary'
                      : 'text-tertiary'
                )}
              >
                {step.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div
                className={cn(
                  'mx-1.5 mb-5 h-0.5 flex-1 rounded-full transition-all duration-fast',
                  isPast ? 'bg-foreground/70' : 'bg-border-strong/60'
                )}
                aria-hidden
              />
            )}
          </div>
        )
      })}
    </nav>
  )
}

export default function NewCasePage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set())
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM)
  const [voiceRecording, setVoiceRecording] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [createdCaseId, setCreatedCaseId] = useState<string | null>(null)

  const markCompleted = (step: number) =>
    setCompletedSteps((prev) => new Set([...prev, step]))

  const goNext = () => {
    markCompleted(currentStep)
    setCurrentStep((s) => Math.min(s + 1, STEPS.length))
  }

  const goPrev = () => setCurrentStep((s) => Math.max(s - 1, 1))

  const handleAbhaLookup = () => {
    setFormData((d) => ({
      ...d,
      patient: { ...ABHA_MOCK },
    }))
  }

  const handleTriggerAnalysis = async () => {
    markCompleted(currentStep)
    setAnalyzing(true)
    try {
      const created = await createCase({
        patientId: formData.patient.abhaId || undefined,
        patientAbhaId: formData.patient.abhaId || undefined,
        patientName: formData.patient.name,
        patientAge: formData.patient.age,
        patientGender: formData.patient.gender,
        patientContact: formData.patient.contact,
        patientDistrict: formData.patient.district,
        patientState: formData.patient.state,
        patientLanguage: formData.patient.language,
        chiefComplaint: formData.chiefComplaint,
        triageLevel: 'yellow',
        clinicalNotes: formData.chiefComplaint,
        symptoms: formData.symptoms,
        vitals: formData.vitals,
        labResults: formData.labResults,
        medications: formData.medications,
        status: 'active',
      } as never)
      await triggerPipeline(created.id)
      setSubmitted(true)
      setCreatedCaseId(created.id)
    } catch (err) {
      console.error('Failed to create case', err)
      setAnalyzing(false)
      let message = 'Could not create case. Check the form and try again.'
      if (axios.isAxiosError(err)) {
        const data = err.response?.data as
          | { error?: string; message?: string; issues?: Array<{ field: string; message: string }> }
          | undefined
        if (data?.issues?.length) {
          message = data.issues.map((i) => `${i.field}: ${i.message}`).join('\n')
        } else if (data?.error || data?.message) {
          message = data.message || data.error || message
        }
      } else if (err instanceof Error) {
        message = err.message
      }
      alert(message)
      return
    } finally {
      setAnalyzing(false)
    }
  }

  const toggleSymptom = (symptom: string) => {
    setFormData((d) => ({
      ...d,
      symptoms: d.symptoms.includes(symptom)
        ? d.symptoms.filter((s) => s !== symptom)
        : [...d.symptoms, symptom],
    }))
  }

  const addMedication = () => {
    setFormData((d) => ({
      ...d,
      medications: [
        ...d.medications,
        {
          id: `med-${Date.now()}`,
          drugName: '',
          dosage: '',
          frequency: 'OD',
          duration: '',
          route: 'Oral',
        },
      ],
    }))
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-background border border-success/30">
          <Check className="h-8 w-8 text-success" aria-hidden />
        </div>
        <div>
          <h2 className="font-display text-xl font-semibold text-foreground mb-1">Analysis Triggered</h2>
          <p className="text-sm text-secondary">
            The multi-agent clinical intelligence pipeline is processing this case.
          </p>
        </div>
        <div className="flex gap-3">
          {createdCaseId && (
            <Link
              href={`/app/cases/${createdCaseId}`}
              className="inline-flex items-center gap-2 rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90 transition-colors duration-fast"
            >
              Open Case Workspace
            </Link>
          )}
          <Link
            href="/app/cases"
            className="inline-flex items-center gap-2 rounded-md border border-border-secondary bg-surface-secondary px-4 py-2 text-sm font-medium text-secondary hover:bg-surface-secondary hover:text-foreground transition-colors duration-fast"
          >
            View All Cases
          </Link>
        </div>
      </div>
    )
  }

  if (analyzing) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-8 text-center">
        <div className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-foreground">
            Triggering Multi-Agent Analysis
          </h2>
          <p className="flex items-center justify-center gap-2 text-sm text-secondary">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            NLP · Hypothesis · Lab · Drug Safety · Temporal · Evidence · Imaging · Epidemiology
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {['NLP', 'Hypothesis', 'Lab', 'Drug Safety', 'Temporal', 'Evidence', 'Imaging', 'Epi'].map((agent) => (
            <span
              key={agent}
              className="animate-pulse rounded-full border border-border-secondary bg-surface-secondary px-2.5 py-0.5 text-[11px] text-tertiary"
            >
              {agent}
            </span>
          ))}
        </div>
      </div>
    )
  }

  const bmi = computeBMI(formData.vitals.weight, formData.vitals.height)

  return (
    <div className="mx-auto max-w-[720px] space-y-6 animate-fade-in">
      <PageHeader
        title="New Case"
        subtitle="Create a clinical case for multi-agent AI analysis"
        actions={
          <Link
            href="/app/cases"
            className="inline-flex items-center gap-2 rounded-md border border-border-secondary bg-surface-secondary px-3 py-2 text-sm font-medium text-secondary hover:text-foreground transition-colors duration-fast"
            aria-label="Cancel and return to cases"
          >
            Cancel
          </Link>
        }
      />

      <StepIndicator currentStep={currentStep} completedSteps={completedSteps} />

      <div className="card p-6">
        <div className="mb-5 border-b border-border-secondary pb-4">
          <p className="text-[11px] font-semibold text-foreground uppercase tracking-[0.16em]">
            Step {currentStep} of {STEPS.length}
          </p>
          <h2 className="text-lg font-semibold text-foreground mt-1">
            {currentStep === 6 ? 'Review & Submit' : STEPS[currentStep - 1].label}
          </h2>
        </div>

        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="rounded-lg border border-border-secondary bg-surface-secondary p-4">
              <p className="text-sm font-medium text-foreground mb-3">ABHA Lookup</p>
              <div className="flex gap-2">
                <input
                  className={INPUT_CLASS}
                  placeholder="XX-XXXX-XXXX-XXXX"
                  value={formData.patient.abhaId}
                  onChange={(e) =>
                    setFormData((d) => ({
                      ...d,
                      patient: { ...d.patient, abhaId: e.target.value },
                    }))
                  }
                  aria-label="ABHA ID"
                />
                <button
                  type="button"
                  onClick={handleAbhaLookup}
                  className="shrink-0 rounded-md btn-primary transition-colors duration-fast"
                  aria-label="Lookup ABHA ID"
                >
                  Lookup
                </button>
              </div>
              <p className="mt-2 text-xs text-tertiary">
                Mock lookup populates Rajesh Kumar from ABDM registry.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={LABEL_CLASS} htmlFor="patient-name">
                  Full Name
                </label>
                <input
                  id="patient-name"
                  className={INPUT_CLASS}
                  value={formData.patient.name}
                  onChange={(e) =>
                    setFormData((d) => ({
                      ...d,
                      patient: { ...d.patient, name: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label className={LABEL_CLASS} htmlFor="patient-age">
                  Age
                </label>
                <input
                  id="patient-age"
                  type="number"
                  className={INPUT_CLASS}
                  value={formData.patient.age}
                  onChange={(e) =>
                    setFormData((d) => ({
                      ...d,
                      patient: { ...d.patient, age: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label className={LABEL_CLASS} htmlFor="patient-gender">
                  Gender
                </label>
                <select
                  id="patient-gender"
                  className={INPUT_CLASS}
                  value={formData.patient.gender}
                  onChange={(e) =>
                    setFormData((d) => ({
                      ...d,
                      patient: { ...d.patient, gender: e.target.value },
                    }))
                  }
                >
                  <option value="">Select</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS} htmlFor="patient-contact">
                  Contact
                </label>
                <input
                  id="patient-contact"
                  type="tel"
                  className={INPUT_CLASS}
                  value={formData.patient.contact}
                  onChange={(e) =>
                    setFormData((d) => ({
                      ...d,
                      patient: { ...d.patient, contact: e.target.value },
                    }))
                  }
                />
              </div>
              <LanguageSelector
                value={formData.patient.language}
                onChange={(language) =>
                  setFormData((d) => ({
                    ...d,
                    patient: { ...d.patient, language },
                  }))
                }
              />
              <div>
                <label className={LABEL_CLASS} htmlFor="patient-district">
                  District
                </label>
                <input
                  id="patient-district"
                  className={INPUT_CLASS}
                  value={formData.patient.district}
                  onChange={(e) =>
                    setFormData((d) => ({
                      ...d,
                      patient: { ...d.patient, district: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label className={LABEL_CLASS} htmlFor="patient-state">
                  State
                </label>
                <select
                  id="patient-state"
                  className={INPUT_CLASS}
                  value={formData.patient.state}
                  onChange={(e) =>
                    setFormData((d) => ({
                      ...d,
                      patient: { ...d.patient, state: e.target.value },
                    }))
                  }
                >
                  <option value="">Select state</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className={LABEL_CLASS} htmlFor="chief-complaint">
                  Chief Complaint & History
                </label>
                <VoiceInputButton
                  isRecording={voiceRecording}
                  onToggle={setVoiceRecording}
                />
              </div>
              <textarea
                id="chief-complaint"
                rows={5}
                className={cn(
                  INPUT_CLASS,
                  'h-auto py-2 resize-none',
                  voiceRecording && 'border-danger/40'
                )}
                placeholder="Describe chief complaint, history of present illness…"
                value={formData.chiefComplaint}
                onChange={(e) =>
                  setFormData((d) => ({ ...d, chiefComplaint: e.target.value }))
                }
                aria-label="Chief complaint"
              />
            </div>
            <div>
              <p className="text-sm font-medium text-secondary mb-3">Associated Symptoms</p>
              <div className="flex flex-wrap gap-2">
                {SYMPTOM_OPTIONS.map((symptom) => {
                  const selected = formData.symptoms.includes(symptom)
                  return (
                    <button
                      key={symptom}
                      type="button"
                      onClick={() => toggleSymptom(symptom)}
                      className={cn(
                        'rounded-md border px-3 py-1.5 text-sm transition-colors duration-fast',
                        selected
                          ? 'border-primary bg-surface-secondary text-primary'
                          : 'border-border-secondary bg-surface-secondary text-secondary hover:border-foreground/40'
                      )}
                      aria-pressed={selected}
                    >
                      {symptom}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(
                [
                  ['bpSystolic', 'BP Systolic', 'mmHg'],
                  ['bpDiastolic', 'BP Diastolic', 'mmHg'],
                  ['heartRate', 'Heart Rate', 'bpm'],
                  ['respiratoryRate', 'Respiratory Rate', '/min'],
                  ['temperature', 'Temperature', '°C'],
                  ['spo2', 'SpO₂', '%'],
                  ['weight', 'Weight', 'kg'],
                  ['height', 'Height', 'cm'],
                ] as const
              ).map(([key, label, unit]) => (
                <div key={key}>
                  <label className={LABEL_CLASS} htmlFor={`vital-${key}`}>
                    {label} ({unit})
                  </label>
                  <input
                    id={`vital-${key}`}
                    type="number"
                    className={INPUT_CLASS}
                    value={formData.vitals[key]}
                    onChange={(e) =>
                      setFormData((d) => ({
                        ...d,
                        vitals: { ...d.vitals, [key]: e.target.value },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
            <div className="rounded-lg border border-border-secondary bg-surface-secondary p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-tertiary uppercase tracking-widest">Calculated BMI</p>
                <MonoValue size="xl" className="font-semibold text-foreground mt-1">
                  {bmi}
                  {bmi !== '—' && <span className="text-sm text-tertiary ml-1">kg/m²</span>}
                </MonoValue>
              </div>
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <LabPanelForm
            value={formData.labResults}
            onChange={(labResults) => setFormData((d) => ({ ...d, labResults }))}
          />
        )}

        {currentStep === 5 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-secondary">Current Medications</p>
              <button
                type="button"
                onClick={addMedication}
                className="rounded-md border border-border-secondary bg-surface-secondary px-3 py-1.5 text-xs font-medium text-secondary hover:text-foreground hover:border-foreground/40 transition-colors duration-fast"
              >
                Add Medication
              </button>
            </div>
            {formData.medications.length === 0 ? (
              <p className="text-sm text-tertiary py-8 text-center">No medications added yet.</p>
            ) : (
              <div className="space-y-3">
                {formData.medications.map((med) => (
                  <div
                    key={med.id}
                    className="grid grid-cols-1 sm:grid-cols-5 gap-2 rounded-lg border border-border-secondary bg-surface-secondary p-3"
                  >
                    <input
                      className={INPUT_CLASS}
                      placeholder="Drug name"
                      value={med.drugName}
                      onChange={(e) =>
                        setFormData((d) => ({
                          ...d,
                          medications: d.medications.map((m) =>
                            m.id === med.id ? { ...m, drugName: e.target.value } : m
                          ),
                        }))
                      }
                      aria-label="Drug name"
                    />
                    <input
                      className={INPUT_CLASS}
                      placeholder="Dosage"
                      value={med.dosage}
                      onChange={(e) =>
                        setFormData((d) => ({
                          ...d,
                          medications: d.medications.map((m) =>
                            m.id === med.id ? { ...m, dosage: e.target.value } : m
                          ),
                        }))
                      }
                      aria-label="Dosage"
                    />
                    <input
                      className={INPUT_CLASS}
                      placeholder="Frequency"
                      value={med.frequency}
                      onChange={(e) =>
                        setFormData((d) => ({
                          ...d,
                          medications: d.medications.map((m) =>
                            m.id === med.id ? { ...m, frequency: e.target.value } : m
                          ),
                        }))
                      }
                      aria-label="Frequency"
                    />
                    <input
                      className={INPUT_CLASS}
                      placeholder="Duration"
                      value={med.duration}
                      onChange={(e) =>
                        setFormData((d) => ({
                          ...d,
                          medications: d.medications.map((m) =>
                            m.id === med.id ? { ...m, duration: e.target.value } : m
                          ),
                        }))
                      }
                      aria-label="Duration"
                    />
                    <input
                      className={INPUT_CLASS}
                      placeholder="Route"
                      value={med.route}
                      onChange={(e) =>
                        setFormData((d) => ({
                          ...d,
                          medications: d.medications.map((m) =>
                            m.id === med.id ? { ...m, route: e.target.value } : m
                          ),
                        }))
                      }
                      aria-label="Route"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {currentStep === 6 && (
          <div className="space-y-6">
            <FileUploadZone
              files={formData.files}
              onChange={(files) => setFormData((d) => ({ ...d, files }))}
            />

            <div className="rounded-lg border border-border-secondary bg-surface-secondary p-4 space-y-3">
              <p className="text-sm font-semibold text-foreground">Review Summary</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                <div>
                  <p className="text-xs text-tertiary">Patient</p>
                  <p className="text-foreground font-medium">{formData.patient.name || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-tertiary">Complaint</p>
                  <p className="text-foreground truncate">{formData.chiefComplaint || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-tertiary">Labs / Meds / Docs</p>
                  <MonoValue size="sm">
                    {formData.labResults.length} / {formData.medications.length} / {formData.files.length}
                  </MonoValue>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTriggerAnalysis}
              className="w-full btn-primary justify-center py-3"
              aria-label="Trigger multi-agent analysis"
            >
              <ArrowRight className="h-4 w-4" aria-hidden />
              Trigger Analysis
            </button>
          </div>
        )}

        {currentStep < 6 && (
          <div className="flex items-center justify-between mt-6 pt-5 border-t border-border-secondary">
            <button
              type="button"
              onClick={goPrev}
              disabled={currentStep === 1}
              className="inline-flex items-center gap-2 rounded-md border border-border-secondary bg-surface-secondary px-4 py-2 text-sm font-medium text-secondary hover:text-foreground transition-colors duration-fast disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Previous step"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden />
              Previous
            </button>
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-2 rounded-md btn-primary transition-colors duration-fast"
              aria-label="Next step"
            >
              Next
              <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
