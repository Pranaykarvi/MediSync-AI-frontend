'use client'

import { MonoValue } from '@/components/ui/mono-value'

export default function CasePrintPage() {
  return (
    <div className="bg-white text-black min-h-screen p-8 print:p-4">
      {/* Print button — hidden when printing */}
      <div className="mb-6 flex justify-end no-print">
        <button
          onClick={() => window.print()}
          className="rounded border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
        >
          Print / Save as PDF
        </button>
      </div>

      {/* Header */}
      <header className="mb-6 border-b-2 border-gray-800 pb-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-xl font-bold text-gray-900">MediSync AI — Clinical Case Summary</h1>
            <p className="text-sm text-gray-600 mt-1">Generated: July 4, 2026, 14:32 IST</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold">Case ID:</p>
            <p className="text-sm font-mono">CASE-2026-0047</p>
          </div>
        </div>
      </header>

      {/* Patient Info */}
      <section className="mb-6 grid grid-cols-2 gap-4">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wide text-gray-500 mb-2">Patient Information</h2>
          <table className="text-sm w-full">
            <tbody>
              {[
                ['Name', 'Prasad Raghunathan'],
                ['Age / Gender', '52 years / Male'],
                ['ABHA ID', '4123 5678 9012'],
                ['Location', 'Barmer, Rajasthan'],
                ['Contact', '+91 98765 43210'],
                ['Blood Group', 'B+'],
                ['Language', 'Hindi'],
              ].map(([k, v]) => (
                <tr key={k} className="border-b border-gray-100">
                  <td className="py-1.5 pr-4 font-medium text-gray-600 w-36">{k}</td>
                  <td className="py-1.5 text-gray-900">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wide text-gray-500 mb-2">Case Details</h2>
          <table className="text-sm w-full">
            <tbody>
              {[
                ['Department', 'Internal Medicine'],
                ['Triage Level', 'Urgent (Yellow)'],
                ['Status', 'Active'],
                ['Opened', 'July 4, 2026, 09:15 IST'],
                ['Physician', 'Dr. Vikram Anand, MD'],
                ['Pipeline', 'Complete'],
              ].map(([k, v]) => (
                <tr key={k} className="border-b border-gray-100">
                  <td className="py-1.5 pr-4 font-medium text-gray-600 w-36">{k}</td>
                  <td className="py-1.5 text-gray-900">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Chief Complaint */}
      <section className="mb-6">
        <h2 className="text-sm font-bold uppercase tracking-wide text-gray-500 mb-2">Chief Complaint</h2>
        <div className="rounded border border-gray-200 bg-gray-50 p-3 text-sm text-gray-900">
          Fever with rigors and severe headache for 5 days with thrombocytopenia. Travel history to Jaisalmer 2 weeks prior.
        </div>
      </section>

      {/* Vitals */}
      <section className="mb-6">
        <h2 className="text-sm font-bold uppercase tracking-wide text-gray-500 mb-2">Vitals</h2>
        <table className="w-full text-sm border border-gray-200">
          <thead className="bg-gray-100">
            <tr>
              {['Blood Pressure', 'Heart Rate', 'Respiratory Rate', 'Temperature', 'SpO₂', 'Weight'].map(h => (
                <th key={h} className="px-3 py-2 text-left font-semibold text-gray-600 text-xs">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="px-3 py-2 font-mono font-bold text-red-700">100/65 mmHg</td>
              <td className="px-3 py-2 font-mono font-bold text-red-700">110 bpm</td>
              <td className="px-3 py-2 font-mono font-bold text-amber-700">22 /min</td>
              <td className="px-3 py-2 font-mono font-bold text-red-700">39.2 °C</td>
              <td className="px-3 py-2 font-mono text-gray-900">97%</td>
              <td className="px-3 py-2 font-mono text-gray-900">68 kg</td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* Lab Results */}
      <section className="mb-6">
        <h2 className="text-sm font-bold uppercase tracking-wide text-gray-500 mb-2">Laboratory Results</h2>
        <table className="w-full text-sm border border-gray-200">
          <thead className="bg-gray-100">
            <tr>
              {['Test', 'Value', 'Unit', 'Reference', 'Status'].map(h => (
                <th key={h} className="px-3 py-2 text-left font-semibold text-gray-600 text-xs">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {[
              { test: 'Haemoglobin', value: '11.2', unit: 'g/dL', ref: '13.0–17.0', status: 'Low', abnormal: true },
              { test: 'WBC Count', value: '3,800', unit: '/μL', ref: '4,000–11,000', status: 'Low', abnormal: true },
              { test: 'Platelets', value: '65,000', unit: '/μL', ref: '1,50,000–4,50,000', status: 'Critical', abnormal: true },
              { test: 'PCV/Hematocrit', value: '34', unit: '%', ref: '40–52', status: 'Low', abnormal: true },
              { test: 'S. Creatinine', value: '1.1', unit: 'mg/dL', ref: '0.7–1.3', status: 'Normal', abnormal: false },
              { test: 'S. Bilirubin', value: '1.8', unit: 'mg/dL', ref: '0.2–1.2', status: 'High', abnormal: true },
            ].map(row => (
              <tr key={row.test} className={row.abnormal ? 'bg-amber-50' : ''}>
                <td className="px-3 py-2 text-gray-900">{row.test}</td>
                <td className={`px-3 py-2 font-mono font-bold ${row.status === 'Critical' ? 'text-red-700' : row.abnormal ? 'text-amber-700' : 'text-gray-900'}`}>{row.value}</td>
                <td className="px-3 py-2 text-gray-500">{row.unit}</td>
                <td className="px-3 py-2 font-mono text-gray-500 text-xs">{row.ref}</td>
                <td className="px-3 py-2">
                  <span className={`text-xs font-medium ${row.status === 'Critical' ? 'text-red-700' : row.status === 'Normal' ? 'text-green-700' : 'text-amber-700'}`}>{row.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* AI Differential */}
      <section className="mb-6">
        <h2 className="text-sm font-bold uppercase tracking-wide text-gray-500 mb-2">AI Differential Diagnosis</h2>
        <table className="w-full text-sm border border-gray-200">
          <thead className="bg-gray-100">
            <tr>
              {['Rank', 'Diagnosis', 'ICD-11 Code', 'AI Confidence', 'Doctor Decision'].map(h => (
                <th key={h} className="px-3 py-2 text-left font-semibold text-gray-600 text-xs">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {[
              { rank: 1, name: 'P. falciparum Malaria', icd: '1F40.0', confidence: '78.0%', decision: 'Pending' },
              { rank: 2, name: 'Dengue Hemorrhagic Fever', icd: '1D20.1', confidence: '65.0%', decision: 'Pending' },
              { rank: 3, name: 'Enteric Fever (Typhoid)', icd: '1A07.0', confidence: '42.0%', decision: 'Pending' },
              { rank: 4, name: 'Leptospirosis', icd: '1C10', confidence: '28.0%', decision: 'Pending' },
            ].map(row => (
              <tr key={row.rank}>
                <td className="px-3 py-2 font-bold text-gray-600">#{row.rank}</td>
                <td className="px-3 py-2 text-gray-900">{row.name}</td>
                <td className="px-3 py-2 font-mono text-gray-600 text-xs">{row.icd}</td>
                <td className="px-3 py-2 font-mono font-bold text-gray-900">{row.confidence}</td>
                <td className="px-3 py-2 text-gray-600">{row.decision}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-gray-400">AI Confidence: &gt;75% High, 50–75% Moderate, &lt;50% Low. Not a substitute for clinical judgment.</p>
      </section>

      {/* Current Medications */}
      <section className="mb-6">
        <h2 className="text-sm font-bold uppercase tracking-wide text-gray-500 mb-2">Current Medications</h2>
        <table className="w-full text-sm border border-gray-200">
          <thead className="bg-gray-100">
            <tr>
              {['Drug', 'Dosage', 'Frequency', 'Route', 'Duration'].map(h => (
                <th key={h} className="px-3 py-2 text-left font-semibold text-gray-600 text-xs">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {[
              { drug: 'Paracetamol', dose: '500mg', freq: 'TDS', route: 'Oral', dur: '5 days' },
              { drug: 'ORS', dose: '200mL', freq: 'PRN', route: 'Oral', dur: '3 days' },
            ].map(row => (
              <tr key={row.drug}>
                <td className="px-3 py-2 text-gray-900 font-medium">{row.drug}</td>
                <td className="px-3 py-2 font-mono text-gray-700">{row.dose}</td>
                <td className="px-3 py-2 text-gray-700">{row.freq}</td>
                <td className="px-3 py-2 text-gray-700">{row.route}</td>
                <td className="px-3 py-2 text-gray-700">{row.dur}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Footer */}
      <footer className="mt-8 border-t border-gray-300 pt-4 text-xs text-gray-400 flex justify-between">
        <div>
          <p>This report is AI-assisted and must be reviewed by a qualified clinician before clinical action.</p>
          <p>MediSync AI v2.1.0 · ABDM Compliant · FHIR R4 · Confidence scores are probabilistic estimates.</p>
        </div>
        <div className="text-right">
          <p>Printed: July 4, 2026</p>
          <p>Page 1 of 1</p>
        </div>
      </footer>

      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white; color: black; }
          @page { margin: 1cm; }
        }
      `}</style>
    </div>
  )
}
