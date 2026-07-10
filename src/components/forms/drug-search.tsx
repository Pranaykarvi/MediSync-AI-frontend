'use client'

import { useMemo, useState } from 'react'
import { AlertTriangle, Search } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

export interface DrugOption {
  name: string
  genericName: string
  isNlem: boolean
  interactions?: string[]
}

const DEFAULT_DRUGS: DrugOption[] = [
  { name: 'Paracetamol 500mg', genericName: 'Paracetamol', isNlem: true },
  { name: 'Amoxicillin 500mg', genericName: 'Amoxicillin', isNlem: true },
  { name: 'Metformin 500mg', genericName: 'Metformin', isNlem: true },
  { name: 'Amlodipine 5mg', genericName: 'Amlodipine', isNlem: true },
  { name: 'Atorvastatin 10mg', genericName: 'Atorvastatin', isNlem: true },
  { name: 'Aspirin 75mg', genericName: 'Acetylsalicylic acid', isNlem: true, interactions: ['Warfarin'] },
  { name: 'Warfarin 5mg', genericName: 'Warfarin', isNlem: true, interactions: ['Aspirin', 'Ibuprofen'] },
  { name: 'Ibuprofen 400mg', genericName: 'Ibuprofen', isNlem: true, interactions: ['Warfarin', 'Aspirin'] },
  { name: 'Artemether-Lumefantrine', genericName: 'Artemether + Lumefantrine', isNlem: true },
  { name: 'Isoniazid 300mg', genericName: 'Isoniazid', isNlem: true },
  { name: 'Rifampicin 600mg', genericName: 'Rifampicin', isNlem: true },
  { name: 'Ceftriaxone 1g', genericName: 'Ceftriaxone', isNlem: true },
]

interface DrugSearchProps {
  onSelect: (drug: DrugOption) => void
  selectedDrugs?: string[]
  drugs?: DrugOption[]
  className?: string
}

export function DrugSearch({
  onSelect,
  selectedDrugs = [],
  drugs = DEFAULT_DRUGS,
  className,
}: DrugSearchProps) {
  const [query, setQuery] = useState('')
  const [warning, setWarning] = useState<string | null>(null)

  const results = useMemo(() => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    return drugs
      .filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.genericName.toLowerCase().includes(q)
      )
      .slice(0, 8)
  }, [query, drugs])

  function handleSelect(drug: DrugOption) {
    const conflicts = (drug.interactions ?? []).filter((i) =>
      selectedDrugs.some((s) => s.toLowerCase().includes(i.toLowerCase()))
    )
    if (conflicts.length > 0) {
      setWarning(`Potential interaction with: ${conflicts.join(', ')}`)
    } else {
      setWarning(null)
    }
    onSelect(drug)
    setQuery('')
  }

  return (
    <div className={cn('relative', className)}>
      <label htmlFor="drug-search" className="text-xs text-tertiary mb-1.5 block">
        Drug search
      </label>
      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-tertiary"
          aria-hidden
        />
        <input
          id="drug-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search NLEM drugs…"
          aria-label="Search drugs"
          aria-autocomplete="list"
          aria-controls="drug-search-results"
          className="h-10 w-full rounded-compact border border-border-primary bg-surface-secondary pl-9 pr-3 text-sm text-foreground placeholder:text-tertiary focus:outline-none focus:border-foreground"
        />
      </div>

      {results.length > 0 && (
        <ul
          id="drug-search-results"
          role="listbox"
          aria-label="Drug search results"
          className="absolute z-20 mt-1 w-full rounded-card border border-border-primary bg-surface-secondary shadow-sm overflow-hidden"
        >
          {results.map((drug) => (
            <li key={drug.name} role="option" aria-selected={false}>
              <button
                type="button"
                onClick={() => handleSelect(drug)}
                className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm hover:bg-background transition-colors"
              >
                <span>
                  <span className="text-foreground">{drug.name}</span>
                  <span className="block text-xs text-tertiary">{drug.genericName}</span>
                </span>
                {drug.isNlem && (
                  <span className="text-xs text-accent shrink-0">NLEM</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {warning && (
        <div
          role="alert"
          className="mt-2 flex items-start gap-2 rounded-xl border border-warning/40 border-l-[3px] border-l-warning bg-background p-3 text-sm text-warning"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden />
          <span>{warning}</span>
        </div>
      )}
    </div>
  )
}
