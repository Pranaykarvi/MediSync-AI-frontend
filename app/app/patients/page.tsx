'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { ChevronUp, ChevronDown, Search } from 'lucide-react'

import { PageHeader } from '@/components/layout/page-header'
import { MonoValue } from '@/components/ui/mono-value'
import { cn } from '@/lib/utils/cn'

// ─── Types ────────────────────────────────────────────────────────────────────

type ChronicConditionKey = 'DM' | 'HTN' | 'CKD' | 'Cardiac' | 'Asthma' | 'Thyroid'
type LocationTier = 'Urban' | 'Semi-urban' | 'Rural'
type Gender = 'Male' | 'Female' | 'Other'
type SortField = 'name' | 'age'
type SortDir = 'asc' | 'desc'

interface Patient {
  id: string
  name: string
  age: number
  gender: Gender
  abhaId: string
  city: string
  state: string
  locationTier: LocationTier
  chronicConditions: ChronicConditionKey[]
  caseCount: number
  lastVisit: string
}

// ─── Chronic Condition Badge Styles ───────────────────────────────────────────

const conditionStyles: Record<ChronicConditionKey, string> = {
  DM: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
  HTN: 'bg-red-500/10 text-red-400 border border-red-500/20',
  CKD: 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
  Cardiac: 'bg-pink-500/10 text-pink-400 border border-pink-500/20',
  Asthma: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20',
  Thyroid: 'bg-green-500/10 text-green-400 border border-green-500/20',
}

const conditionLabels: Record<ChronicConditionKey, string> = {
  DM: 'DM',
  HTN: 'HTN',
  CKD: 'CKD',
  Cardiac: 'Cardiac',
  Asthma: 'Asthma',
  Thyroid: 'Thyroid',
}

// ─── Hardcoded Patient Data ────────────────────────────────────────────────────

const ALL_PATIENTS: Patient[] = [
  {
    id: 'patient-001',
    name: 'Meena Krishnamurthy',
    age: 45,
    gender: 'Female',
    abhaId: '56789123456',
    city: 'Chennai',
    state: 'Tamil Nadu',
    locationTier: 'Urban',
    chronicConditions: ['HTN', 'DM'],
    caseCount: 3,
    lastVisit: 'Jan 10, 2025',
  },
  {
    id: 'patient-002',
    name: 'Arjun Mehta',
    age: 62,
    gender: 'Male',
    abhaId: '12345678901',
    city: 'Mumbai',
    state: 'Maharashtra',
    locationTier: 'Urban',
    chronicConditions: ['HTN', 'Cardiac'],
    caseCount: 5,
    lastVisit: 'Jan 8, 2025',
  },
  {
    id: 'patient-003',
    name: 'Sunita Devi',
    age: 38,
    gender: 'Female',
    abhaId: '23456789012',
    city: 'Patna',
    state: 'Bihar',
    locationTier: 'Semi-urban',
    chronicConditions: ['DM'],
    caseCount: 1,
    lastVisit: 'Dec 30, 2024',
  },
  {
    id: 'patient-004',
    name: 'Ramesh Yadav',
    age: 55,
    gender: 'Male',
    abhaId: '34567890123',
    city: 'Jaipur',
    state: 'Rajasthan',
    locationTier: 'Urban',
    chronicConditions: ['HTN'],
    caseCount: 2,
    lastVisit: 'Jan 5, 2025',
  },
  {
    id: 'patient-005',
    name: 'Kavitha Subramanian',
    age: 49,
    gender: 'Female',
    abhaId: '45678901234',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    locationTier: 'Urban',
    chronicConditions: ['CKD', 'HTN', 'DM'],
    caseCount: 7,
    lastVisit: 'Jan 11, 2025',
  },
  {
    id: 'patient-006',
    name: 'Mohan Lal Sharma',
    age: 70,
    gender: 'Male',
    abhaId: '56789012345',
    city: 'Lucknow',
    state: 'Uttar Pradesh',
    locationTier: 'Urban',
    chronicConditions: ['Cardiac', 'HTN'],
    caseCount: 4,
    lastVisit: 'Dec 28, 2024',
  },
  {
    id: 'patient-007',
    name: 'Priya Bhat',
    age: 29,
    gender: 'Female',
    abhaId: '67890123456',
    city: 'Bengaluru',
    state: 'Karnataka',
    locationTier: 'Urban',
    chronicConditions: ['Asthma'],
    caseCount: 1,
    lastVisit: 'Jan 3, 2025',
  },
  {
    id: 'patient-008',
    name: 'Dinesh Kumar Patel',
    age: 44,
    gender: 'Male',
    abhaId: '78901234567',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    locationTier: 'Semi-urban',
    chronicConditions: ['DM'],
    caseCount: 2,
    lastVisit: 'Jan 7, 2025',
  },
  {
    id: 'patient-009',
    name: 'Fatima Begum',
    age: 58,
    gender: 'Female',
    abhaId: '89012345678',
    city: 'Hyderabad',
    state: 'Telangana',
    locationTier: 'Urban',
    chronicConditions: ['HTN', 'Thyroid'],
    caseCount: 3,
    lastVisit: 'Jan 9, 2025',
  },
  {
    id: 'patient-010',
    name: 'Balbir Singh',
    age: 66,
    gender: 'Male',
    abhaId: '90123456789',
    city: 'Amritsar',
    state: 'Punjab',
    locationTier: 'Urban',
    chronicConditions: ['Cardiac', 'DM'],
    caseCount: 6,
    lastVisit: 'Jan 2, 2025',
  },
]

// ─── Main Component ────────────────────────────────────────────────────────────

export default function PatientRegistryPage() {
  const [search, setSearch] = useState('')
  const [genderFilter, setGenderFilter] = useState<'All' | Gender>('All')
  const [conditionFilter, setConditionFilter] = useState<'All' | ChronicConditionKey>('All')
  const [locationFilter, setLocationFilter] = useState<'All' | LocationTier>('All')
  const [sortField, setSortField] = useState<SortField>('name')
  const [sortDir, setSortDir] = useState<SortDir>('asc')

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir('asc')
    }
  }

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()

    const result = ALL_PATIENTS.filter((p) => {
      if (q) {
        const matchName = p.name.toLowerCase().includes(q)
        const matchAbha = p.abhaId.includes(q)
        const matchState = p.state.toLowerCase().includes(q)
        const matchCity = p.city.toLowerCase().includes(q)
        if (!matchName && !matchAbha && !matchState && !matchCity) return false
      }
      if (genderFilter !== 'All' && p.gender !== genderFilter) return false
      if (conditionFilter !== 'All' && !p.chronicConditions.includes(conditionFilter)) return false
      if (locationFilter !== 'All' && p.locationTier !== locationFilter) return false
      return true
    })

    result.sort((a, b) => {
      let cmp = 0
      if (sortField === 'name') {
        cmp = a.name.localeCompare(b.name)
      } else if (sortField === 'age') {
        cmp = a.age - b.age
      }
      return sortDir === 'asc' ? cmp : -cmp
    })

    return result
  }, [search, genderFilter, conditionFilter, locationFilter, sortField, sortDir])

  function SortIcon({ field }: { field: SortField }) {
    if (sortField !== field) return null
    return sortDir === 'asc' ? (
      <ChevronUp className="h-3.5 w-3.5 ml-1 inline-block" />
    ) : (
      <ChevronDown className="h-3.5 w-3.5 ml-1 inline-block" />
    )
  }

  return (
    <div className="p-6">
      <PageHeader
        title="Patient Registry"
        subtitle="All registered patients"
      />

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]" aria-hidden />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, ABHA ID, or location..."
            className={cn(
              'w-80 pl-9 pr-3 py-2 rounded-md text-sm',
              'bg-[var(--color-bg-surface)] border border-[var(--color-border)]',
              'text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)]',
              'focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)]'
            )}
          />
        </div>

        {/* Gender */}
        <select
          value={genderFilter}
          onChange={(e) => setGenderFilter(e.target.value as 'All' | Gender)}
          className={cn(
            'px-3 py-2 rounded-md text-sm',
            'bg-[var(--color-bg-surface)] border border-[var(--color-border)]',
            'text-[var(--color-text-primary)]',
            'focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)]'
          )}
        >
          <option value="All">All Genders</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>

        {/* Chronic Condition */}
        <select
          value={conditionFilter}
          onChange={(e) => setConditionFilter(e.target.value as 'All' | ChronicConditionKey)}
          className={cn(
            'px-3 py-2 rounded-md text-sm',
            'bg-[var(--color-bg-surface)] border border-[var(--color-border)]',
            'text-[var(--color-text-primary)]',
            'focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)]'
          )}
        >
          <option value="All">All Conditions</option>
          <option value="DM">Diabetes</option>
          <option value="HTN">Hypertension</option>
          <option value="CKD">CKD</option>
          <option value="Cardiac">Cardiac</option>
        </select>

        {/* Location Tier */}
        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value as 'All' | LocationTier)}
          className={cn(
            'px-3 py-2 rounded-md text-sm',
            'bg-[var(--color-bg-surface)] border border-[var(--color-border)]',
            'text-[var(--color-text-primary)]',
            'focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)]'
          )}
        >
          <option value="All">All Tiers</option>
          <option value="Urban">Urban</option>
          <option value="Semi-urban">Semi-urban</option>
          <option value="Rural">Rural</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[var(--color-bg-elevated)]">
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                ABHA ID
              </th>
              <th
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] cursor-pointer select-none hover:text-[var(--color-text-secondary)]"
                onClick={() => handleSort('name')}
              >
                Name
                <SortIcon field="name" />
              </th>
              <th
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] cursor-pointer select-none hover:text-[var(--color-text-secondary)]"
                onClick={() => handleSort('age')}
              >
                Age / Gender
                <SortIcon field="age" />
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                State
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Chronic Conditions
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Cases
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Last Visit
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-sm text-[var(--color-text-muted)]">
                  No patients match the selected filters.
                </td>
              </tr>
            ) : (
              filtered.map((patient) => (
                <tr
                  key={patient.id}
                  className="border-b border-[var(--color-border)] hover:bg-[var(--color-bg-elevated)]/50 transition-colors"
                >
                  <td className="px-4 py-3">
                    <MonoValue size="xs" className="text-[var(--color-text-muted)]">
                      {patient.abhaId}
                    </MonoValue>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-medium text-[var(--color-text-primary)]">
                      {patient.name}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                    {patient.age}
                    <span className="text-[var(--color-text-muted)]">y</span>
                    {' / '}
                    {patient.gender.charAt(0)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-[var(--color-text-secondary)]">{patient.state}</div>
                    <div className="text-xs text-[var(--color-text-muted)]">{patient.locationTier}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {patient.chronicConditions.map((c) => (
                        <span
                          key={c}
                          className={cn(
                            'inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium',
                            conditionStyles[c]
                          )}
                        >
                          {conditionLabels[c]}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                    {patient.caseCount}
                  </td>
                  <td className="px-4 py-3 text-[var(--color-text-muted)] text-xs whitespace-nowrap">
                    {patient.lastVisit}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/app/patients/${patient.id}`}
                      className={cn(
                        'inline-flex items-center px-3 py-1.5 rounded-md text-xs font-medium',
                        'bg-[var(--color-bg-elevated)] border border-[var(--color-border)]',
                        'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]',
                        'hover:border-[var(--color-primary)] transition-colors'
                      )}
                    >
                      View Profile
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="mt-3 text-sm text-[var(--color-text-muted)]">
        Showing{' '}
        <span className="text-[var(--color-text-secondary)] font-medium">{filtered.length}</span>
        {' '}of{' '}
        <span className="text-[var(--color-text-secondary)] font-medium">{ALL_PATIENTS.length}</span>
        {' '}patients
      </div>
    </div>
  )
}
