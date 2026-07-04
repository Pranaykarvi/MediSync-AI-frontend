'use client'

import { useState } from 'react'
import { PageHeader } from '@/components/layout/page-header'
import { MonoValue } from '@/components/ui/mono-value'
import { StatusBadge } from '@/components/ui/status-badge'
import { cn } from '@/lib/utils/cn'
import { Plus, Trash2, Search, AlertTriangle, CheckCircle } from 'lucide-react'

interface DrugRow {
  id: string
  name: string
  genericName: string
  dosage: string
  frequency: string
  duration: string
  durationUnit: string
  route: string
  isNlem: boolean
  estimatedCost: number
}

const NLEM_DRUGS = [
  { name: 'Amlodipine', generic: 'Amlodipine Besylate', isNlem: true, cost: 42 },
  { name: 'Atorvastatin', generic: 'Atorvastatin Calcium', isNlem: true, cost: 85 },
  { name: 'Metformin', generic: 'Metformin Hydrochloride', isNlem: true, cost: 38 },
  { name: 'Paracetamol', generic: 'Paracetamol (Acetaminophen)', isNlem: true, cost: 18 },
  { name: 'Amoxicillin', generic: 'Amoxicillin Trihydrate', isNlem: true, cost: 65 },
  { name: 'Aspirin', generic: 'Acetylsalicylic Acid', isNlem: true, cost: 22 },
  { name: 'Omeprazole', generic: 'Omeprazole', isNlem: true, cost: 55 },
  { name: 'Losartan', generic: 'Losartan Potassium', isNlem: true, cost: 78 },
  { name: 'Chloroquine', generic: 'Chloroquine Phosphate', isNlem: true, cost: 32 },
  { name: 'Artemether + Lumefantrine', generic: 'Artemether/Lumefantrine', isNlem: true, cost: 290 },
]

const INTERACTIONS: Record<string, string[]> = {
  'Aspirin': ['Warfarin', 'NSAIDs', 'Methotrexate'],
  'Metformin': ['Contrast dye (hold before imaging)', 'Alcohol'],
  'Chloroquine': ['Digoxin', 'Amiodarone', 'QT-prolonging drugs'],
}

function checkInteractions(drugs: DrugRow[]): Array<{ drug1: string; drug2: string; severity: string }> {
  const interactions: Array<{ drug1: string; drug2: string; severity: string }> = []
  for (let i = 0; i < drugs.length; i++) {
    for (let j = i + 1; j < drugs.length; j++) {
      const d1 = drugs[i].name
      const d2 = drugs[j].name
      if (INTERACTIONS[d1]?.includes(d2) || INTERACTIONS[d2]?.includes(d1)) {
        interactions.push({ drug1: d1, drug2: d2, severity: 'moderate' })
      }
    }
  }
  return interactions
}

let drugIdCounter = 1
function makeEmptyDrug(): DrugRow {
  return {
    id: `drug-${drugIdCounter++}`,
    name: '',
    genericName: '',
    dosage: '',
    frequency: 'OD',
    duration: '7',
    durationUnit: 'days',
    route: 'Oral',
    isNlem: false,
    estimatedCost: 0,
  }
}

export default function NewPrescriptionPage() {
  const [patientSearch, setPatientSearch] = useState('')
  const [selectedPatient, setSelectedPatient] = useState<{ name: string; id: string; abhaId: string } | null>(null)
  const [diagnosis, setDiagnosis] = useState('')
  const [drugs, setDrugs] = useState<DrugRow[]>([makeEmptyDrug()])
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [activeSuggestionDrugId, setActiveSuggestionDrugId] = useState<string | null>(null)
  const [issued, setIssued] = useState(false)

  const PATIENTS_LOOKUP = [
    { name: 'Prasad Raghunathan', id: 'PAT-001', abhaId: '1234 5678 9012' },
    { name: 'Meena Krishnamurthy', id: 'PAT-002', abhaId: '5678 9012 3456' },
    { name: 'Arjun Singh', id: 'PAT-003', abhaId: '9012 3456 7890' },
  ]

  const handlePatientLookup = () => {
    const found = PATIENTS_LOOKUP.find((p) =>
      p.name.toLowerCase().includes(patientSearch.toLowerCase()) ||
      p.abhaId.includes(patientSearch)
    )
    if (found) setSelectedPatient(found)
  }

  const updateDrug = (id: string, field: keyof DrugRow, value: string | number | boolean) => {
    setDrugs((prev) => prev.map((d) => (d.id === id ? { ...d, [field]: value } : d)))
  }

  const selectDrugSuggestion = (drugId: string, drugName: string) => {
    const drug = NLEM_DRUGS.find((d) => d.name === drugName)
    if (drug) {
      setDrugs((prev) =>
        prev.map((d) =>
          d.id === drugId
            ? { ...d, name: drug.name, genericName: drug.generic, isNlem: drug.isNlem, estimatedCost: drug.cost }
            : d
        )
      )
    }
    setSuggestions([])
    setActiveSuggestionDrugId(null)
  }

  const handleDrugNameChange = (id: string, value: string) => {
    updateDrug(id, 'name', value)
    if (value.length >= 2) {
      const matches = NLEM_DRUGS.filter((d) => d.name.toLowerCase().includes(value.toLowerCase())).map((d) => d.name)
      setSuggestions(matches)
      setActiveSuggestionDrugId(id)
    } else {
      setSuggestions([])
      setActiveSuggestionDrugId(null)
    }
  }

  const interactions = checkInteractions(drugs.filter((d) => d.name))
  const totalCost = drugs.reduce((sum, d) => sum + (d.estimatedCost || 0), 0)

  if (issued) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-4">
          <CheckCircle className="h-8 w-8 text-emerald-400" aria-hidden />
        </div>
        <h2 className="text-xl font-semibold text-[#F1F5F9] mb-2">Prescription Issued</h2>
        <p className="text-[#94A3B8] mb-2">
          {selectedPatient?.name ? `For ${selectedPatient.name}` : 'Prescription created successfully'}
        </p>
        <MonoValue size="xs" className="text-[#475569] mb-6">Rx ID: RX-{Date.now().toString().slice(-6)}</MonoValue>
        <div className="flex gap-3">
          <button
            onClick={() => { setIssued(false); setDrugs([makeEmptyDrug()]); setSelectedPatient(null); setDiagnosis('') }}
            className="rounded-md border border-[#1E2D45] px-4 py-2 text-sm font-medium text-[#94A3B8] hover:text-[#F1F5F9] transition-colors"
          >
            New Prescription
          </button>
          <button className="rounded-md bg-[#3B82F6] px-4 py-2 text-sm font-medium text-white hover:bg-[#2563EB] transition-colors">
            Print / Download PDF
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader title="New Prescription" subtitle="Issue a new prescription for a patient" />

      {/* Patient lookup */}
      <div className="rounded-xl border border-[#1E2D45] bg-[#111827] p-5">
        <h2 className="text-sm font-semibold text-[#94A3B8] mb-3 uppercase tracking-wide">Patient</h2>
        {selectedPatient ? (
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-[#F1F5F9]">{selectedPatient.name}</p>
              <p className="text-xs text-[#475569]">{selectedPatient.id} · ABHA: <MonoValue size="xs">{selectedPatient.abhaId}</MonoValue></p>
            </div>
            <button onClick={() => setSelectedPatient(null)} className="text-xs text-[#475569] hover:text-[#94A3B8]">Change</button>
          </div>
        ) : (
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#475569]" aria-hidden />
              <input
                type="text"
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handlePatientLookup()}
                placeholder="Search patient by name or ABHA ID…"
                className="w-full rounded-md border border-[#1E2D45] bg-[#1A2235] pl-8 pr-3 py-2 text-sm text-[#F1F5F9] placeholder-[#475569] focus:outline-none focus:border-[#3B82F6]"
                aria-label="Search patient"
              />
            </div>
            <button
              onClick={handlePatientLookup}
              className="rounded-md bg-[#3B82F6] px-4 py-2 text-sm font-medium text-white hover:bg-[#2563EB] transition-colors"
            >
              Lookup
            </button>
          </div>
        )}
      </div>

      {/* Diagnosis */}
      <div className="rounded-xl border border-[#1E2D45] bg-[#111827] p-5">
        <h2 className="text-sm font-semibold text-[#94A3B8] mb-3 uppercase tracking-wide">Diagnosis</h2>
        <input
          type="text"
          value={diagnosis}
          onChange={(e) => setDiagnosis(e.target.value)}
          placeholder="e.g., Plasmodium falciparum Malaria (1F40.0)"
          className="w-full rounded-md border border-[#1E2D45] bg-[#1A2235] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#475569] focus:outline-none focus:border-[#3B82F6]"
          aria-label="Diagnosis"
        />
      </div>

      {/* Drugs */}
      <div className="rounded-xl border border-[#1E2D45] bg-[#111827] p-5">
        <h2 className="text-sm font-semibold text-[#94A3B8] mb-3 uppercase tracking-wide">Drugs</h2>
        <div className="space-y-3">
          {drugs.map((drug, idx) => (
            <div key={drug.id} className="rounded-lg border border-[#1E2D45] bg-[#1A2235] p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#475569]">Drug {idx + 1}</span>
                {drugs.length > 1 && (
                  <button
                    onClick={() => setDrugs((prev) => prev.filter((d) => d.id !== drug.id))}
                    className="text-[#475569] hover:text-[#EF4444] transition-colors"
                    aria-label={`Remove drug ${idx + 1}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {/* Drug name with autocomplete */}
                <div className="relative col-span-2 md:col-span-1">
                  <label className="mb-1 block text-xs text-[#475569]">Drug Name *</label>
                  <input
                    type="text"
                    value={drug.name}
                    onChange={(e) => handleDrugNameChange(drug.id, e.target.value)}
                    onBlur={() => setTimeout(() => { setSuggestions([]); setActiveSuggestionDrugId(null) }, 200)}
                    placeholder="Search NLEM drugs…"
                    className="w-full rounded-md border border-[#1E2D45] bg-[#111827] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#475569] focus:outline-none focus:border-[#3B82F6]"
                    aria-label="Drug name"
                    aria-autocomplete="list"
                    aria-expanded={activeSuggestionDrugId === drug.id && suggestions.length > 0}
                  />
                  {activeSuggestionDrugId === drug.id && suggestions.length > 0 && (
                    <div className="absolute z-10 left-0 right-0 top-full mt-1 rounded-md border border-[#1E2D45] bg-[#0A0F1E] shadow-lg" role="listbox">
                      {suggestions.map((s) => (
                        <button
                          key={s}
                          role="option"
                          aria-selected={false}
                          onMouseDown={() => selectDrugSuggestion(drug.id, s)}
                          className="w-full px-3 py-2 text-left text-sm text-[#F1F5F9] hover:bg-[#1A2235] transition-colors"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                  {drug.isNlem && (
                    <div className="mt-1 flex items-center gap-1">
                      <CheckCircle className="h-3 w-3 text-emerald-400" aria-hidden />
                      <span className="text-xs text-emerald-400">NLEM listed</span>
                      {drug.estimatedCost > 0 && (
                        <span className="ml-2 text-xs text-[#475569]">~₹{drug.estimatedCost}/course</span>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[#475569]">Generic Name</label>
                  <input
                    type="text"
                    value={drug.genericName}
                    readOnly
                    className="w-full rounded-md border border-[#1E2D45] bg-[#111827] px-3 py-2 text-sm text-[#475569] cursor-not-allowed"
                    aria-label="Generic name (auto-filled)"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[#475569]">Dosage *</label>
                  <input
                    type="text"
                    value={drug.dosage}
                    onChange={(e) => updateDrug(drug.id, 'dosage', e.target.value)}
                    placeholder="e.g., 500mg"
                    className="w-full rounded-md border border-[#1E2D45] bg-[#111827] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#475569] focus:outline-none focus:border-[#3B82F6]"
                    aria-label="Dosage"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[#475569]">Frequency</label>
                  <select
                    value={drug.frequency}
                    onChange={(e) => updateDrug(drug.id, 'frequency', e.target.value)}
                    className="w-full rounded-md border border-[#1E2D45] bg-[#111827] px-3 py-2 text-sm text-[#F1F5F9] focus:outline-none focus:border-[#3B82F6]"
                    aria-label="Frequency"
                  >
                    {['OD', 'BD', 'TDS', 'QDS', 'PRN', 'SOS', 'STAT', 'OD (HS)'].map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="mb-1 block text-xs text-[#475569]">Duration</label>
                    <input
                      type="number"
                      value={drug.duration}
                      onChange={(e) => updateDrug(drug.id, 'duration', e.target.value)}
                      min="1"
                      className="w-full rounded-md border border-[#1E2D45] bg-[#111827] px-3 py-2 text-sm text-[#F1F5F9] focus:outline-none focus:border-[#3B82F6]"
                      aria-label="Duration"
                    />
                  </div>
                  <div className="w-24">
                    <label className="mb-1 block text-xs text-[#475569]">Unit</label>
                    <select
                      value={drug.durationUnit}
                      onChange={(e) => updateDrug(drug.id, 'durationUnit', e.target.value)}
                      className="w-full rounded-md border border-[#1E2D45] bg-[#111827] px-3 py-2 text-sm text-[#F1F5F9] focus:outline-none focus:border-[#3B82F6]"
                      aria-label="Duration unit"
                    >
                      <option>days</option>
                      <option>weeks</option>
                      <option>months</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[#475569]">Route</label>
                  <select
                    value={drug.route}
                    onChange={(e) => updateDrug(drug.id, 'route', e.target.value)}
                    className="w-full rounded-md border border-[#1E2D45] bg-[#111827] px-3 py-2 text-sm text-[#F1F5F9] focus:outline-none focus:border-[#3B82F6]"
                    aria-label="Route of administration"
                  >
                    {['Oral', 'IV', 'IM', 'SC', 'Inhaled', 'Topical', 'Sublingual', 'Rectal'].map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}

          {drugs.length < 10 ? (
            <button
              onClick={() => setDrugs((prev) => [...prev, makeEmptyDrug()])}
              className="flex items-center gap-2 rounded-md border border-dashed border-[#1E2D45] px-4 py-3 text-sm text-[#475569] hover:border-[#3B82F6]/40 hover:text-[#94A3B8] transition-colors w-full justify-center"
            >
              <Plus className="h-4 w-4" aria-hidden />
              Add Drug
            </button>
          ) : (
            <p className="text-xs text-[#F59E0B] text-center">Maximum 10 drugs per prescription.</p>
          )}
        </div>
      </div>

      {/* Interaction checker */}
      {interactions.length > 0 && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-4 w-4 text-amber-400" aria-hidden />
            <h3 className="text-sm font-semibold text-amber-400">Drug Interaction Warning</h3>
          </div>
          {interactions.map((i, idx) => (
            <div key={idx} className="flex items-start gap-2 text-sm text-amber-300 mb-1">
              <span className="mt-0.5 text-amber-500">⚠</span>
              <span><strong>{i.drug1}</strong> + <strong>{i.drug2}</strong>: Moderate interaction — monitor closely</span>
            </div>
          ))}
        </div>
      )}

      {/* Summary & cost */}
      {drugs.some((d) => d.name && d.estimatedCost > 0) && (
        <div className="rounded-xl border border-[#1E2D45] bg-[#111827] p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#94A3B8]">Estimated total cost</span>
            <MonoValue size="lg" className="text-[#F1F5F9] font-bold">₹{totalCost}</MonoValue>
          </div>
          <p className="text-xs text-[#475569] mt-1">Based on NLEM MRP. Actual cost may vary by pharmacy.</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3 pb-8">
        <button className="rounded-md border border-[#1E2D45] px-4 py-2 text-sm font-medium text-[#94A3B8] hover:text-[#F1F5F9] transition-colors">
          Save Draft
        </button>
        <button
          onClick={() => setIssued(true)}
          disabled={!selectedPatient || !diagnosis || !drugs.some((d) => d.name)}
          className="rounded-md bg-[#3B82F6] px-6 py-2 text-sm font-medium text-white hover:bg-[#2563EB] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Sign &amp; Issue Prescription
        </button>
      </div>
    </div>
  )
}
