'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import * as Dialog from '@radix-ui/react-dialog'
import { Search, User, FileText, LayoutGrid } from 'lucide-react'
import { usePatients } from '@/hooks/usePatients'
import { useCases } from '@/hooks/useCases'

/** Event other components (e.g. the sidebar search box) dispatch to open the palette. */
export const OPEN_COMMAND_PALETTE_EVENT = 'medisync:open-command-palette'

interface CommandItem {
  id: string
  label: string
  sublabel?: string
  href: string
  icon: 'patient' | 'case' | 'nav'
}

const NAV_ITEMS: CommandItem[] = [
  { id: 'nav-dashboard', label: 'Dashboard', href: '/app/dashboard', icon: 'nav' },
  { id: 'nav-cases', label: 'Cases', href: '/app/cases', icon: 'nav' },
  { id: 'nav-new-case', label: 'New Case', href: '/app/cases/new', icon: 'nav' },
  { id: 'nav-patients', label: 'Patients', href: '/app/patients', icon: 'nav' },
  { id: 'nav-alerts', label: 'Alerts', href: '/app/alerts', icon: 'nav' },
  { id: 'nav-prescriptions', label: 'Prescriptions', href: '/app/prescriptions', icon: 'nav' },
  { id: 'nav-telemedicine', label: 'Telemedicine', href: '/app/telemedicine', icon: 'nav' },
  { id: 'nav-reception', label: 'Reception', href: '/app/reception', icon: 'nav' },
  { id: 'nav-operations', label: 'Operations', href: '/app/operations', icon: 'nav' },
  { id: 'nav-community', label: 'Community Health', href: '/app/community-health', icon: 'nav' },
  { id: 'nav-analytics', label: 'Analytics', href: '/app/analytics', icon: 'nav' },
  { id: 'nav-audit', label: 'Audit Log', href: '/app/audit-log', icon: 'nav' },
  { id: 'nav-research', label: 'Research', href: '/app/research', icon: 'nav' },
  { id: 'nav-settings', label: 'Settings', href: '/app/settings', icon: 'nav' },
]

function IconFor({ icon }: { icon: CommandItem['icon'] }) {
  if (icon === 'patient') return <User className="h-4 w-4 text-tertiary" aria-hidden />
  if (icon === 'case') return <FileText className="h-4 w-4 text-tertiary" aria-hidden />
  return <LayoutGrid className="h-4 w-4 text-tertiary" aria-hidden />
}

function PaletteResults({
  query,
  onSelect,
}: {
  query: string
  onSelect: (href: string) => void
}) {
  const trimmed = query.trim()
  const { data: patients } = usePatients(trimmed.length >= 2 ? trimmed : undefined)
  const { data: cases } = useCases()

  const items = useMemo<CommandItem[]>(() => {
    const q = trimmed.toLowerCase()

    const nav = NAV_ITEMS.filter((n) => !q || n.label.toLowerCase().includes(q)).slice(0, 6)

    const patientItems: CommandItem[] = (patients ?? [])
      .slice(0, 6)
      .map((p) => ({
        id: `patient-${p.id}`,
        label: p.name,
        sublabel: p.abhaId ? `ABHA ${p.abhaId}` : 'Patient',
        href: `/app/patients/${p.id}`,
        icon: 'patient' as const,
      }))

    const caseItems: CommandItem[] = (cases ?? [])
      .filter((c) => {
        if (!q) return false
        return (
          c.patientName?.toLowerCase().includes(q) ||
          c.chiefComplaint?.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q)
        )
      })
      .slice(0, 6)
      .map((c) => ({
        id: `case-${c.id}`,
        label: c.patientName || c.id,
        sublabel: c.chiefComplaint,
        href: `/app/cases/${c.id}`,
        icon: 'case' as const,
      }))

    return [...nav, ...patientItems, ...caseItems]
  }, [trimmed, patients, cases])

  if (items.length === 0) {
    return (
      <p className="px-3 py-6 text-center text-sm text-tertiary">
        {trimmed ? 'No matches found.' : 'Type to search patients, cases, or pages…'}
      </p>
    )
  }

  return (
    <ul className="max-h-80 overflow-y-auto py-1">
      {items.map((item) => (
        <li key={item.id}>
          <button
            type="button"
            onClick={() => onSelect(item.href)}
            className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-surface-secondary"
          >
            <IconFor icon={item.icon} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm text-foreground">{item.label}</span>
              {item.sublabel && (
                <span className="block truncate text-xs text-tertiary">{item.sublabel}</span>
              )}
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const router = useRouter()

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((v) => !v)
      }
    }
    function onOpenEvent() {
      setOpen(true)
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener(OPEN_COMMAND_PALETTE_EVENT, onOpenEvent)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener(OPEN_COMMAND_PALETTE_EVENT, onOpenEvent)
    }
  }, [])

  function handleSelect(href: string) {
    setOpen(false)
    setQuery('')
    router.push(href)
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Content
          className="fixed left-1/2 top-24 z-50 w-[min(560px,92vw)] -translate-x-1/2 overflow-hidden rounded-xl border border-border-primary bg-background shadow-2xl"
          aria-label="Command palette"
        >
          <Dialog.Title className="sr-only">Search or jump to</Dialog.Title>
          <div className="flex items-center gap-2 border-b border-border-primary px-3 py-2.5">
            <Search className="h-4 w-4 shrink-0 text-tertiary" aria-hidden />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search patients, cases, or pages…"
              className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-tertiary"
            />
          </div>
          {open && <PaletteResults query={query} onSelect={handleSelect} />}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
