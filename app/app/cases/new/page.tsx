'use client'

import { useState, useRef, useCallback } from 'react'
import Link from 'next/link'
import {
  Check,
  ChevronRight,
  ChevronLeft,
  Mic,
  MicOff,
  Plus,
  Trash2,
  Upload,
  X,
  FileText,
  Image,
  AlertTriangle,
  User,
  ClipboardList,
  Activity,
  FlaskConical,
  Pill,
  Paperclip,
  ArrowRight,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/page-header'

// ─── Types ────────────────────────────────────────────────────────────────────

type PatientEntryMode = 'abha' | 'manual'

interface PatientData {
  mode: PatientEntryMode
  abhaId: string
  name: string
  age: string
  gender: string
  contact: string
  district: string
  state: string
  language: string
}

interface SymptomGroups {
  constitutional: string[]
  respiratory: string[]
  gi: string[]
  cardiovascular: string[]
  neurological: string[]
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

interface LabTest {
  name: string
  value: string
  unit: string
  refRange: string
  refMin: number
  refMax: number
}

interface LabPanel {
  id: string
  name: string
  tests: LabTest[]
}

interface Medication {
  id: string
  drugName: string
  dosage: string
  frequency: string
  duration: string
  route: string
}

interface UploadedFile {
  id: string
  name: string
  size: number
  type: string
}

interface FormData {
  patient: PatientData
  chiefComplaint: string
  symptoms: SymptomGroups
  vitals: VitalsData
  labPanels: LabPanel[]
  medications: Medication[]
  files: UploadedFile[]
}

// ─── Constants ────────────────────────────────────────────────────────────────

const STEPS = [
  { id: 1, label: 'Patient', icon: User },
  { id: 2, label: 'Complaint', icon: ClipboardList },
  { id: 3, label: 'Vitals', icon: Activity },
  { id: 4, label: 'Lab Results', icon: FlaskConical },
  { id: 5, label: 'Medications', icon: Pill },
  { id: 6, label: 'Documents', icon: Paperclip },
]

const LANGUAGES = [
  'Hindi', 'English', 'Tamil', 'Telugu', 'Kannada',
  'Malayalam', 'Bengali', 'Marathi', 'Gujarati', 'Punjabi', 'Odia', 'Assamese',
]

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu & Kashmir', 'Ladakh',
]

const SYMPTOM_GROUPS: Record<keyof SymptomGroups, { label: string; options: string[] }> = {
  constitutional: { label: 'Constitutional', options: ['Fever', 'Fatigue', 'Weight loss'] },
  respiratory: { label: 'Respiratory', options: ['Cough', 'Dyspnea', 'Hemoptysis'] },
  gi: { label: 'Gastrointestinal', options: ['Nausea', 'Vomiting', 'Diarrhea', 'Abdominal pain'] },
  cardiovascular: { label: 'Cardiovascular', options: ['Chest pain', 'Palpitations', 'Edema'] },
  neurological: { label: 'Neurological', options: ['Headache', 'Dizziness', 'Confusion'] },
}

const VITALS_FIELDS: Array<{
  key: keyof VitalsData
  label: string
  unit: string
  refRange: string
  placeholder: string
}> = [
  { key: 'bpSystolic', label: 'BP Systolic', unit: 'mmHg', refRange: '90–120', placeholder: '120' },
  { key: 'bpDiastolic', label: 'BP Diastolic', unit: 'mmHg', refRange: '60–80', placeholder: '80' },
  { key: 'heartRate', label: 'Heart Rate', unit: 'bpm', refRange: '60–100', placeholder: '72' },
  { key: 'respiratoryRate', label: 'Respiratory Rate', unit: '/min', refRange: '12–20', placeholder: '16' },
  { key: 'temperature', label: 'Temperature', unit: '°C', refRange: '36.1–37.2', placeholder: '37.0' },
  { key: 'spo2', label: 'SpO₂', unit: '%', refRange: '95–100', placeholder: '98' },
  { key: 'weight', label: 'Weight', unit: 'kg', refRange: '—', placeholder: '70' },
  { key: 'height', label: 'Height', unit: 'cm', refRange: '—', placeholder: '170' },
]

const LAB_PANEL_TEMPLATES: LabPanel[] = [
  {
    id: 'cbc', name: 'CBC (Complete Blood Count)',
    tests: [
      { name: 'Haemoglobin', value: '', unit: 'g/dL', refRange: '13–17 (M), 12–16 (F)', refMin: 12, refMax: 17 },
      { name: 'WBC Count', value: '', unit: '×10³/µL', refRange: '4.5–11.0', refMin: 4.5, refMax: 11 },
      { name: 'Platelet Count', value: '', unit: '×10³/µL', refRange: '150–400', refMin: 150, refMax: 400 },
      { name: 'Haematocrit', value: '', unit: '%', refRange: '40–52 (M), 36–48 (F)', refMin: 36, refMax: 52 },
      { name: 'MCV', value: '', unit: 'fL', refRange: '80–100', refMin: 80, refMax: 100 },
    ],
  },
  {
    id: 'lft', name: 'LFT (Liver Function Test)',
    tests: [
      { name: 'Total Bilirubin', value: '', unit: 'mg/dL', refRange: '0.2–1.2', refMin: 0.2, refMax: 1.2 },
      { name: 'Direct Bilirubin', value: '', unit: 'mg/dL', refRange: '0–0.3', refMin: 0, refMax: 0.3 },
      { name: 'ALT (SGPT)', value: '', unit: 'U/L', refRange: '7–56', refMin: 7, refMax: 56 },
      { name: 'AST (SGOT)', value: '', unit: 'U/L', refRange: '10–40', refMin: 10, refMax: 40 },
      { name: 'Albumin', value: '', unit: 'g/dL', refRange: '3.5–5.0', refMin: 3.5, refMax: 5 },
      { name: 'ALP', value: '', unit: 'U/L', refRange: '44–147', refMin: 44, refMax: 147 },
    ],
  },
  {
    id: 'rft', name: 'RFT (Renal Function Test)',
    tests: [
      { name: 'Creatinine', value: '', unit: 'mg/dL', refRange: '0.7–1.3 (M), 0.6–1.1 (F)', refMin: 0.6, refMax: 1.3 },
      { name: 'BUN', value: '', unit: 'mg/dL', refRange: '7–20', refMin: 7, refMax: 20 },
      { name: 'Sodium', value: '', unit: 'mEq/L', refRange: '136–145', refMin: 136, refMax: 145 },
      { name: 'Potassium', value: '', unit: 'mEq/L', refRange: '3.5–5.0', refMin: 3.5, refMax: 5 },
      { name: 'Uric Acid', value: '', unit: 'mg/dL', refRange: '3.4–7.0 (M), 2.4–6.0 (F)', refMin: 2.4, refMax: 7 },
    ],
  },
  {
    id: 'blood_sugar', name: 'Blood Sugar',
    tests: [
      { name: 'Fasting Blood Sugar', value: '', unit: 'mg/dL', refRange: '70–100', refMin: 70, refMax: 100 },
      { name: 'Post-Prandial Blood Sugar', value: '', unit: 'mg/dL', refRange: '<140', refMin: 0, refMax: 140 },
      { name: 'HbA1c', value: '', unit: '%', refRange: '<5.7 (normal)', refMin: 0, refMax: 5.7 },
    ],
  },
  {
    id: 'lipid', name: 'Lipid Profile',
    tests: [
      { name: 'Total Cholesterol', value: '', unit: 'mg/dL', refRange: '<200', refMin: 0, refMax: 200 },
      { name: 'LDL Cholesterol', value: '', unit: 'mg/dL', refRange: '<100', refMin: 0, refMax: 100 },
      { name: 'HDL Cholesterol', value: '', unit: 'mg/dL', refRange: '>60 (optimal)', refMin: 60, refMax: 999 },
      { name: 'Triglycerides', value: '', unit: 'mg/dL', refRange: '<150', refMin: 0, refMax: 150 },
      { name: 'VLDL Cholesterol', value: '', unit: 'mg/dL', refRange: '5–40', refMin: 5, refMax: 40 },
    ],
  },
]

const FREQUENCIES = ['OD', 'BD', 'TDS', 'QDS', 'PRN']
const ROUTES = ['Oral', 'IV', 'IM', 'SC', 'Inhaled', 'Topical', 'SL']

// ─── Initial State ─────────────────────────────────────────────────────────────

const INITIAL_FORM: FormData = {
  patient: {
    mode: 'manual',
    abhaId: '',
    name: '',
    age: '',
    gender: '',
    contact: '',
    district: '',
    state: '',
    language: 'English',
  },
  chiefComplaint: '',
  symptoms: {
    constitutional: [],
    respiratory: [],
    gi: [],
    cardiovascular: [],
    neurological: [],
  },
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
  labPanels: [],
  medications: [],
  files: [],
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function computeBMI(weight: string, height: string): string {
  const w = parseFloat(weight)
  const h = parseFloat(height) / 100
  if (!w || !h) return '—'
  return (w / (h * h)).toFixed(1)
}

function isValueOutOfRange(value: string, refMin: number, refMax: number): boolean {
  const v = parseFloat(value)
  if (isNaN(v)) return false
  return v < refMin || v > refMax
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// ─── Shared Input Classes ─────────────────────────────────────────────────────

const inputCls =
  'w-full bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-md px-3 py-2 text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-primary)] transition-colors'

const labelCls = 'block text-xs font-medium text-[var(--color-text-secondary)] mb-1'

// ─── Step Components ──────────────────────────────────────────────────────────

function StepPatient({
  data,
  onChange,
}: {
  data: PatientData
  onChange: (d: PatientData) => void
}) {
  const set = (key: keyof PatientData, value: string) =>
    onChange({ ...data, [key]: value })

  return (
    <div className="space-y-6">
      {/* Mode selector */}
      <div className="flex gap-3">
        {(['abha', 'manual'] as PatientEntryMode[]).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => onChange({ ...data, mode })}
            className={[
              'flex-1 rounded-lg border px-4 py-3 text-sm font-medium transition-colors text-left',
              data.mode === mode
                ? 'border-[var(--color-primary)] bg-[var(--color-primary-glow)] text-[var(--color-primary)]'
                : 'border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-muted)]',
            ].join(' ')}
          >
            {mode === 'abha' ? 'Enter ABHA ID' : 'Manual Entry'}
          </button>
        ))}
      </div>

      {data.mode === 'abha' ? (
        <div>
          <label className={labelCls}>ABHA ID</label>
          <div className="flex gap-2">
            <input
              className={inputCls}
              placeholder="XX-XXXX-XXXX-XXXX"
              value={data.abhaId}
              onChange={(e) => set('abhaId', e.target.value)}
            />
            <button
              type="button"
              className="px-4 py-2 rounded-md bg-[var(--color-primary)] text-white text-sm font-medium hover:bg-[var(--color-primary-hover)] transition-colors whitespace-nowrap"
            >
              Lookup
            </button>
          </div>
          <p className="mt-2 text-xs text-[var(--color-text-muted)]">
            Enter the 14-digit ABHA number to auto-populate patient details.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className={labelCls}>Full Name</label>
            <input
              className={inputCls}
              placeholder="Patient full name"
              value={data.name}
              onChange={(e) => set('name', e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls}>Age (years)</label>
            <input
              className={inputCls}
              type="number"
              placeholder="e.g. 45"
              min="0"
              max="130"
              value={data.age}
              onChange={(e) => set('age', e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls}>Gender</label>
            <select
              className={inputCls}
              value={data.gender}
              onChange={(e) => set('gender', e.target.value)}
            >
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Contact Number</label>
            <input
              className={inputCls}
              type="tel"
              placeholder="+91 XXXXX XXXXX"
              value={data.contact}
              onChange={(e) => set('contact', e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls}>Language</label>
            <select
              className={inputCls}
              value={data.language}
              onChange={(e) => set('language', e.target.value)}
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>District</label>
            <input
              className={inputCls}
              placeholder="e.g. Pune"
              value={data.district}
              onChange={(e) => set('district', e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls}>State</label>
            <select
              className={inputCls}
              value={data.state}
              onChange={(e) => set('state', e.target.value)}
            >
              <option value="">Select state</option>
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  )
}

function StepComplaint({
  complaint,
  symptoms,
  onComplaintChange,
  onSymptomsChange,
}: {
  complaint: string
  symptoms: SymptomGroups
  onComplaintChange: (v: string) => void
  onSymptomsChange: (s: SymptomGroups) => void
}) {
  const [recording, setRecording] = useState(false)

  const toggleSymptom = useCallback(
    (group: keyof SymptomGroups, option: string) => {
      const current = symptoms[group]
      const updated = current.includes(option)
        ? current.filter((s) => s !== option)
        : [...current, option]
      onSymptomsChange({ ...symptoms, [group]: updated })
    },
    [symptoms, onSymptomsChange]
  )

  return (
    <div className="space-y-6">
      {/* Chief complaint */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className={labelCls}>Chief Complaint & History</label>
          <button
            type="button"
            onClick={() => setRecording((r) => !r)}
            className={[
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors',
              recording
                ? 'bg-red-500/15 border border-red-500/40 text-red-400'
                : 'bg-[var(--color-bg-elevated)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-muted)]',
            ].join(' ')}
            aria-label={recording ? 'Stop recording' : 'Start voice input'}
          >
            {recording ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            {recording ? 'Stop Recording' : 'Voice Input'}
          </button>
        </div>
        <textarea
          className={[
            inputCls,
            'resize-none h-36',
            recording ? 'border-red-500/60' : '',
          ].join(' ')}
          placeholder="Describe the patient's chief complaint, history of present illness, duration, associated symptoms..."
          value={complaint}
          onChange={(e) => onComplaintChange(e.target.value)}
        />
        <p className="mt-1 text-xs text-[var(--color-text-muted)] text-right">
          {complaint.length} characters
        </p>
      </div>

      {/* Symptom checkboxes */}
      <div>
        <p className="text-sm font-medium text-[var(--color-text-secondary)] mb-3">
          Associated Symptoms
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(Object.entries(SYMPTOM_GROUPS) as Array<[keyof SymptomGroups, { label: string; options: string[] }]>).map(
            ([groupKey, group]) => (
              <div
                key={groupKey}
                className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-3"
              >
                <p className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">
                  {group.label}
                </p>
                <div className="space-y-1.5">
                  {group.options.map((opt) => {
                    const checked = symptoms[groupKey].includes(opt)
                    return (
                      <label
                        key={opt}
                        className="flex items-center gap-2 cursor-pointer group"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSymptom(groupKey, opt)}
                          className="accent-[var(--color-primary)] w-3.5 h-3.5"
                        />
                        <span
                          className={[
                            'text-sm transition-colors',
                            checked
                              ? 'text-[var(--color-text-primary)]'
                              : 'text-[var(--color-text-secondary)] group-hover:text-[var(--color-text-primary)]',
                          ].join(' ')}
                        >
                          {opt}
                        </span>
                      </label>
                    )
                  })}
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  )
}

function StepVitals({
  vitals,
  onChange,
}: {
  vitals: VitalsData
  onChange: (v: VitalsData) => void
}) {
  const bmi = computeBMI(vitals.weight, vitals.height)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {VITALS_FIELDS.map((field) => (
          <div key={field.key}>
            <label className={labelCls}>
              {field.label}{' '}
              <span className="text-[var(--color-text-muted)] font-normal">({field.unit})</span>
            </label>
            <input
              className={inputCls}
              type="number"
              placeholder={field.placeholder}
              value={vitals[field.key]}
              onChange={(e) =>
                onChange({ ...vitals, [field.key]: e.target.value })
              }
              step="any"
            />
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Ref: {field.refRange}
            </p>
          </div>
        ))}
      </div>

      {/* BMI display */}
      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">
            Calculated BMI
          </p>
          <p className="text-2xl font-bold text-[var(--color-text-primary)] font-mono mt-1">
            {bmi}
            {bmi !== '—' && (
              <span className="text-sm font-normal text-[var(--color-text-muted)] ml-1">
                kg/m²
              </span>
            )}
          </p>
        </div>
        {bmi !== '—' && (
          <div className="text-right">
            <p className="text-xs text-[var(--color-text-muted)]">Category</p>
            <p
              className={[
                'text-sm font-medium mt-0.5',
                parseFloat(bmi) < 18.5
                  ? 'text-amber-400'
                  : parseFloat(bmi) < 25
                  ? 'text-emerald-400'
                  : parseFloat(bmi) < 30
                  ? 'text-amber-400'
                  : 'text-red-400',
              ].join(' ')}
            >
              {parseFloat(bmi) < 18.5
                ? 'Underweight'
                : parseFloat(bmi) < 25
                ? 'Normal'
                : parseFloat(bmi) < 30
                ? 'Overweight'
                : 'Obese'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

function StepLab({
  panels,
  onChange,
}: {
  panels: LabPanel[]
  onChange: (p: LabPanel[]) => void
}) {
  const addedIds = panels.map((p) => p.id)

  const addPanel = (template: LabPanel) => {
    if (addedIds.includes(template.id)) return
    onChange([...panels, { ...template, tests: template.tests.map((t) => ({ ...t })) }])
  }

  const removePanel = (id: string) => onChange(panels.filter((p) => p.id !== id))

  const updateTestValue = (panelId: string, testName: string, value: string) => {
    onChange(
      panels.map((p) =>
        p.id === panelId
          ? {
              ...p,
              tests: p.tests.map((t) =>
                t.name === testName ? { ...t, value } : t
              ),
            }
          : p
      )
    )
  }

  return (
    <div className="space-y-5">
      {/* Panel selector */}
      <div>
        <p className="text-sm font-medium text-[var(--color-text-secondary)] mb-2">
          Add Lab Panels
        </p>
        <div className="flex flex-wrap gap-2">
          {LAB_PANEL_TEMPLATES.map((t) => {
            const added = addedIds.includes(t.id)
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => addPanel(t)}
                disabled={added}
                className={[
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors',
                  added
                    ? 'border-[var(--color-border-muted)] bg-[var(--color-bg-elevated)] text-[var(--color-text-muted)] cursor-default'
                    : 'border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]',
                ].join(' ')}
              >
                {added ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                {t.name.split(' ')[0]}
              </button>
            )
          })}
        </div>
      </div>

      {panels.length === 0 && (
        <div className="rounded-lg border border-[var(--color-border-muted)] bg-[var(--color-bg-elevated)] p-8 text-center">
          <FlaskConical className="h-8 w-8 text-[var(--color-text-muted)] mx-auto mb-2" />
          <p className="text-sm text-[var(--color-text-muted)]">
            Select a lab panel above to enter test results.
          </p>
        </div>
      )}

      {panels.map((panel) => (
        <div
          key={panel.id}
          className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] overflow-hidden"
        >
          <div className="flex items-center justify-between px-4 py-3 bg-[var(--color-bg-elevated)] border-b border-[var(--color-border)]">
            <p className="text-sm font-semibold text-[var(--color-text-primary)]">{panel.name}</p>
            <button
              type="button"
              onClick={() => removePanel(panel.id)}
              className="text-[var(--color-text-muted)] hover:text-red-400 transition-colors"
              aria-label="Remove panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="divide-y divide-[var(--color-border-muted)]">
            {panel.tests.map((test) => {
              const outOfRange = isValueOutOfRange(test.value, test.refMin, test.refMax)
              return (
                <div key={test.name} className="grid grid-cols-[1fr_160px_120px_160px] items-center gap-3 px-4 py-2.5">
                  <p className="text-sm text-[var(--color-text-primary)]">{test.name}</p>
                  <input
                    className={[
                      'w-full bg-[var(--color-bg-elevated)] border rounded-md px-3 py-1.5 text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none transition-colors',
                      outOfRange
                        ? 'border-amber-500/60 focus:border-amber-500'
                        : 'border-[var(--color-border)] focus:border-[var(--color-primary)]',
                    ].join(' ')}
                    placeholder="Value"
                    value={test.value}
                    onChange={(e) => updateTestValue(panel.id, test.name, e.target.value)}
                  />
                  <p className="text-xs text-[var(--color-text-muted)]">{test.unit}</p>
                  <p className={['text-xs', outOfRange ? 'text-amber-400' : 'text-[var(--color-text-muted)]'].join(' ')}>
                    {outOfRange ? '⚠ ' : ''}{test.refRange}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

function StepMedications({
  medications,
  onChange,
}: {
  medications: Medication[]
  onChange: (m: Medication[]) => void
}) {
  const addRow = () => {
    if (medications.length >= 10) return
    const newMed: Medication = {
      id: `med-${Date.now()}`,
      drugName: '',
      dosage: '',
      frequency: 'OD',
      duration: '',
      route: 'Oral',
    }
    onChange([...medications, newMed])
  }

  const removeRow = (id: string) => onChange(medications.filter((m) => m.id !== id))

  const updateRow = (id: string, key: keyof Medication, value: string) =>
    onChange(medications.map((m) => (m.id === id ? { ...m, [key]: value } : m)))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[var(--color-text-secondary)]">
          Current Medications
        </p>
        <button
          type="button"
          onClick={addRow}
          disabled={medications.length >= 10}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="h-3 w-3" />
          Add Medication
        </button>
      </div>

      {medications.length >= 10 && (
        <div className="flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-400">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          Maximum of 10 medications reached.
        </div>
      )}

      {medications.length === 0 && (
        <div className="rounded-lg border border-[var(--color-border-muted)] bg-[var(--color-bg-elevated)] p-8 text-center">
          <Pill className="h-8 w-8 text-[var(--color-text-muted)] mx-auto mb-2" />
          <p className="text-sm text-[var(--color-text-muted)]">
            No medications added. Click &quot;Add Medication&quot; to begin.
          </p>
        </div>
      )}

      {medications.length > 0 && (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] overflow-hidden">
          {/* Header row */}
          <div className="grid grid-cols-[1fr_100px_90px_100px_110px_40px] gap-2 px-4 py-2 bg-[var(--color-bg-elevated)] border-b border-[var(--color-border)]">
            {['Drug Name', 'Dosage', 'Frequency', 'Duration', 'Route', ''].map((h, i) => (
              <p key={i} className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">
                {h}
              </p>
            ))}
          </div>
          <div className="divide-y divide-[var(--color-border-muted)]">
            {medications.map((med, idx) => (
              <div
                key={med.id}
                className="grid grid-cols-[1fr_100px_90px_100px_110px_40px] gap-2 items-center px-4 py-2.5"
              >
                <input
                  className={inputCls}
                  placeholder={`Drug ${idx + 1}`}
                  value={med.drugName}
                  onChange={(e) => updateRow(med.id, 'drugName', e.target.value)}
                />
                <input
                  className={inputCls}
                  placeholder="e.g. 500mg"
                  value={med.dosage}
                  onChange={(e) => updateRow(med.id, 'dosage', e.target.value)}
                />
                <select
                  className={inputCls}
                  value={med.frequency}
                  onChange={(e) => updateRow(med.id, 'frequency', e.target.value)}
                >
                  {FREQUENCIES.map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
                <input
                  className={inputCls}
                  placeholder="e.g. 7 days"
                  value={med.duration}
                  onChange={(e) => updateRow(med.id, 'duration', e.target.value)}
                />
                <select
                  className={inputCls}
                  value={med.route}
                  onChange={(e) => updateRow(med.id, 'route', e.target.value)}
                >
                  {ROUTES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
                <button
                  type="button"
                  onClick={() => removeRow(med.id)}
                  className="flex items-center justify-center text-[var(--color-text-muted)] hover:text-red-400 transition-colors"
                  aria-label="Remove medication"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function StepDocuments({
  files,
  onChange,
}: {
  files: UploadedFile[]
  onChange: (f: UploadedFile[]) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return
    const allowed = ['application/pdf', 'image/jpeg', 'image/png']
    const maxSize = 25 * 1024 * 1024
    const newFiles: UploadedFile[] = []

    Array.from(fileList).forEach((f) => {
      if (files.length + newFiles.length >= 10) return
      if (!allowed.includes(f.type)) return
      if (f.size > maxSize) return
      newFiles.push({
        id: `file-${Date.now()}-${Math.random()}`,
        name: f.name,
        size: f.size,
        type: f.type,
      })
    })

    onChange([...files, ...newFiles])
  }

  const removeFile = (id: string) => onChange(files.filter((f) => f.id !== id))

  const fileTypeBadge = (type: string) => {
    if (type === 'application/pdf')
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20">
          <FileText className="h-3 w-3" />
          PDF
        </span>
      )
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
        <Image className="h-3 w-3" />
        IMG
      </span>
    )
  }

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        className={[
          'rounded-xl border-2 border-dashed p-8 text-center transition-colors cursor-pointer',
          dragging
            ? 'border-[var(--color-primary)] bg-[var(--color-primary-glow)]'
            : 'border-[var(--color-border)] bg-[var(--color-bg-elevated)] hover:border-[var(--color-border-muted)]',
        ].join(' ')}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          handleFiles(e.dataTransfer.files)
        }}
      >
        <Upload className="h-8 w-8 text-[var(--color-text-muted)] mx-auto mb-3" />
        <p className="text-sm font-medium text-[var(--color-text-primary)] mb-1">
          Drop files here or click to upload
        </p>
        <p className="text-xs text-[var(--color-text-muted)]">
          PDF, JPG, PNG accepted. Max 25 MB per file. Up to 10 files.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {files.length >= 10 && (
        <div className="flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-400">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          Maximum of 10 files reached.
        </div>
      )}

      {/* File list */}
      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-4 py-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                {fileTypeBadge(file.type)}
                <div className="min-w-0">
                  <p className="text-sm text-[var(--color-text-primary)] truncate">{file.name}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">{formatFileSize(file.size)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeFile(file.id)}
                className="text-[var(--color-text-muted)] hover:text-red-400 transition-colors shrink-0"
                aria-label="Remove file"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ReviewSummary({
  formData,
  onSubmit,
}: {
  formData: FormData
  onSubmit: () => void
}) {
  const { patient, chiefComplaint, symptoms, vitals, labPanels, medications, files } = formData
  const bmi = computeBMI(vitals.weight, vitals.height)

  const allSymptoms = (Object.values(symptoms) as string[][]).flat()

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] overflow-hidden">
        <div className="px-4 py-3 bg-[var(--color-bg-elevated)] border-b border-[var(--color-border)]">
          <p className="text-sm font-semibold text-[var(--color-text-primary)]">Patient</p>
        </div>
        <div className="px-4 py-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            ['Name', patient.name || '—'],
            ['Age / Gender', patient.age && patient.gender ? `${patient.age}y / ${patient.gender}` : '—'],
            ['Contact', patient.contact || '—'],
            ['District', patient.district || '—'],
            ['State', patient.state || '—'],
            ['Language', patient.language],
          ].map(([k, v]) => (
            <div key={k}>
              <p className="text-xs text-[var(--color-text-muted)]">{k}</p>
              <p className="text-sm text-[var(--color-text-primary)] font-medium">{v}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] overflow-hidden">
        <div className="px-4 py-3 bg-[var(--color-bg-elevated)] border-b border-[var(--color-border)]">
          <p className="text-sm font-semibold text-[var(--color-text-primary)]">Chief Complaint</p>
        </div>
        <div className="px-4 py-3 space-y-2">
          <p className="text-sm text-[var(--color-text-primary)]">{chiefComplaint || '—'}</p>
          {allSymptoms.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {allSymptoms.map((s) => (
                <span
                  key={s}
                  className="px-2 py-0.5 rounded text-xs bg-[var(--color-bg-elevated)] border border-[var(--color-border)] text-[var(--color-text-secondary)]"
                >
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] overflow-hidden">
        <div className="px-4 py-3 bg-[var(--color-bg-elevated)] border-b border-[var(--color-border)]">
          <p className="text-sm font-semibold text-[var(--color-text-primary)]">Vitals</p>
        </div>
        <div className="px-4 py-3 grid grid-cols-3 sm:grid-cols-4 gap-3">
          {[
            ['BP', vitals.bpSystolic && vitals.bpDiastolic ? `${vitals.bpSystolic}/${vitals.bpDiastolic} mmHg` : '—'],
            ['HR', vitals.heartRate ? `${vitals.heartRate} bpm` : '—'],
            ['RR', vitals.respiratoryRate ? `${vitals.respiratoryRate}/min` : '—'],
            ['Temp', vitals.temperature ? `${vitals.temperature}°C` : '—'],
            ['SpO₂', vitals.spo2 ? `${vitals.spo2}%` : '—'],
            ['Weight', vitals.weight ? `${vitals.weight} kg` : '—'],
            ['Height', vitals.height ? `${vitals.height} cm` : '—'],
            ['BMI', bmi],
          ].map(([k, v]) => (
            <div key={k}>
              <p className="text-xs text-[var(--color-text-muted)]">{k}</p>
              <p className="text-sm text-[var(--color-text-primary)] font-medium font-mono">{v}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4">
          <p className="text-xs text-[var(--color-text-muted)] mb-1">Lab Panels</p>
          <p className="text-2xl font-bold text-[var(--color-text-primary)]">{labPanels.length}</p>
          <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">panels added</p>
        </div>
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4">
          <p className="text-xs text-[var(--color-text-muted)] mb-1">Medications</p>
          <p className="text-2xl font-bold text-[var(--color-text-primary)]">{medications.length}</p>
          <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">medications entered</p>
        </div>
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4">
          <p className="text-xs text-[var(--color-text-muted)] mb-1">Documents</p>
          <p className="text-2xl font-bold text-[var(--color-text-primary)]">{files.length}</p>
          <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">files uploaded</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onSubmit}
        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[var(--color-primary)] text-white font-medium hover:bg-[var(--color-primary-hover)] transition-colors"
      >
        <ArrowRight className="h-4 w-4" />
        Trigger Analysis
      </button>
    </div>
  )
}

// ─── Step Progress Indicator ───────────────────────────────────────────────────

function StepIndicator({
  currentStep,
  completedSteps,
}: {
  currentStep: number
  completedSteps: Set<number>
}) {
  return (
    <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2">
      {STEPS.map((step, idx) => {
        const isCompleted = completedSteps.has(step.id)
        const isCurrent = currentStep === step.id
        const Icon = step.icon

        return (
          <div key={step.id} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={[
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                  isCompleted
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                    : isCurrent
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary-glow)] text-[var(--color-primary)]'
                    : 'border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text-muted)]',
                ].join(' ')}
              >
                {isCompleted ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Icon className="h-4 w-4" />
                )}
              </div>
              <span
                className={[
                  'text-xs font-medium whitespace-nowrap',
                  isCurrent
                    ? 'text-[var(--color-primary)]'
                    : isCompleted
                    ? 'text-[var(--color-text-secondary)]'
                    : 'text-[var(--color-text-muted)]',
                ].join(' ')}
              >
                {step.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div
                className={[
                  'h-px w-8 sm:w-14 mx-1 sm:mx-2 mt-[-12px] shrink-0 transition-colors',
                  isCompleted ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-border)]',
                ].join(' ')}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function NewCasePage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set())
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM)
  const [submitted, setSubmitted] = useState(false)

  const markCompleted = (step: number) =>
    setCompletedSteps((prev) => new Set([...prev, step]))

  const goNext = () => {
    markCompleted(currentStep)
    setCurrentStep((s) => Math.min(s + 1, STEPS.length))
  }

  const goPrev = () => setCurrentStep((s) => Math.max(s - 1, 1))

  const handleSubmit = () => {
    markCompleted(currentStep)
    setSubmitted(true)
  }

  const stepLabel = STEPS[currentStep - 1]?.label ?? ''

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 border border-emerald-500/30">
          <Check className="h-8 w-8 text-emerald-400" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-[var(--color-text-primary)] mb-1">
            Analysis Triggered
          </h2>
          <p className="text-sm text-[var(--color-text-secondary)]">
            The clinical intelligence pipeline is now processing this case.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/app/cases"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)] text-sm font-medium hover:border-[var(--color-border-muted)] transition-colors"
          >
            View All Cases
          </Link>
          <Link
            href="/app/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[var(--color-primary)] text-white text-sm font-medium hover:bg-[var(--color-primary-hover)] transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title="New Case"
        subtitle="Create a new clinical case for AI-powered analysis"
        actions={
          <Link
            href="/app/cases"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] text-sm font-medium hover:text-[var(--color-text-primary)] transition-colors"
          >
            Cancel
          </Link>
        }
      />

      {/* Step indicator */}
      <StepIndicator currentStep={currentStep} completedSteps={completedSteps} />

      {/* Step card */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">
              Step {currentStep} of {STEPS.length}
            </p>
            <h2 className="text-lg font-semibold text-[var(--color-text-primary)] mt-0.5">
              {currentStep === 6 ? 'Review & Submit' : stepLabel}
            </h2>
          </div>
        </div>

        {/* Step content */}
        {currentStep === 1 && (
          <StepPatient
            data={formData.patient}
            onChange={(patient) => setFormData((d) => ({ ...d, patient }))}
          />
        )}
        {currentStep === 2 && (
          <StepComplaint
            complaint={formData.chiefComplaint}
            symptoms={formData.symptoms}
            onComplaintChange={(chiefComplaint) =>
              setFormData((d) => ({ ...d, chiefComplaint }))
            }
            onSymptomsChange={(symptoms) =>
              setFormData((d) => ({ ...d, symptoms }))
            }
          />
        )}
        {currentStep === 3 && (
          <StepVitals
            vitals={formData.vitals}
            onChange={(vitals) => setFormData((d) => ({ ...d, vitals }))}
          />
        )}
        {currentStep === 4 && (
          <StepLab
            panels={formData.labPanels}
            onChange={(labPanels) => setFormData((d) => ({ ...d, labPanels }))}
          />
        )}
        {currentStep === 5 && (
          <StepMedications
            medications={formData.medications}
            onChange={(medications) => setFormData((d) => ({ ...d, medications }))}
          />
        )}
        {currentStep === 6 && (
          <ReviewSummary formData={formData} onSubmit={handleSubmit} />
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6 pt-5 border-t border-[var(--color-border-muted)]">
          <button
            type="button"
            onClick={goPrev}
            disabled={currentStep === 1}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] text-sm font-medium hover:text-[var(--color-text-primary)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </button>

          {currentStep < STEPS.length ? (
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[var(--color-primary)] text-white text-sm font-medium hover:bg-[var(--color-primary-hover)] transition-colors"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
