'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Building2, Plus, Settings2, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { TeamMembersPanel } from '@/components/settings/TeamMembersPanel'
import { SettingsSubnav } from '@/components/settings/SettingsSubnav'
import { MonoValue } from '@/components/ui/MonoValue'

interface Department {
  id: string
  name: string
  head: string
  beds: number
  activeCases: number
}

const AGENTS = ['NLP', 'Hypothesis', 'Lab', 'Drug', 'Temporal', 'Evidence', 'Imaging', 'Epi']

const INITIAL_DEPARTMENTS: Department[] = [
  { id: '1', name: 'Medicine', head: 'Dr. Suresh Reddy', beds: 24, activeCases: 18 },
  { id: '2', name: 'Surgery', head: 'Dr. Priya Shah', beds: 18, activeCases: 12 },
  { id: '3', name: 'Pediatrics', head: 'Dr. Kavita Nair', beds: 16, activeCases: 9 },
  { id: '4', name: 'Emergency', head: 'Dr. Rajesh Kumar', beds: 8, activeCases: 22 },
]

const cardClass = 'rounded-xl border border-border-primary bg-background p-6'
const inputClass =
  'w-full rounded-md border border-border-primary bg-surface-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:border-foreground'
const labelClass = 'mb-1 block text-xs font-medium text-secondary'

function buildAgentMatrix(depts: Department[]) {
  const matrix: Record<string, Record<string, boolean>> = {}
  for (const dept of depts) {
    matrix[dept.id] = {}
    for (const agent of AGENTS) {
      matrix[dept.id][agent] = agent === 'NLP' || agent === 'Lab' || agent === 'Drug'
    }
  }
  return matrix
}

export default function OrganizationSettingsPage() {
  const [departments, setDepartments] = useState<Department[]>(INITIAL_DEPARTMENTS)
  const [agentMatrix, setAgentMatrix] = useState(() => buildAgentMatrix(INITIAL_DEPARTMENTS))

  const profileForm = useForm({
    defaultValues: {
      facilityName: 'Apollo District Hospital',
      facilityType: 'District Hospital',
      district: 'Pali',
      state: 'Rajasthan',
      pincode: '306401',
      contactEmail: 'admin@apollopali.in',
    },
  })

  function toggleAgent(deptId: string, agent: string) {
    setAgentMatrix((prev) => ({
      ...prev,
      [deptId]: { ...prev[deptId], [agent]: !prev[deptId][agent] },
    }))
  }

  function handleDeleteDepartment(id: string) {
    setDepartments((prev) => prev.filter((d) => d.id !== id))
    setAgentMatrix((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
    toast.success('Department removed')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organization Settings"
        subtitle="Facility profile, departments, users, and agent configuration"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_1fr]">
        <SettingsSubnav organizationActive />

        <div className="space-y-6">
      {/* Org profile */}
      <form
        onSubmit={profileForm.handleSubmit(() => toast.success('Organization profile saved'))}
        className={cardClass}
      >
        <div className="mb-4 flex items-center gap-2">
          <Building2 className="h-4 w-4 text-primary" />
          <h2 className="font-display text-base font-semibold text-foreground">Organization Profile</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelClass}>Hospital / Clinic name</label>
            <input className={inputClass} {...profileForm.register('facilityName')} />
          </div>
          <div>
            <label className={labelClass}>Facility type</label>
            <select className={inputClass} {...profileForm.register('facilityType')}>
              <option>Government PHC</option>
              <option>District Hospital</option>
              <option>Multi-specialty Hospital</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Official email</label>
            <input className={inputClass} {...profileForm.register('contactEmail')} />
          </div>
          <div>
            <label className={labelClass}>District</label>
            <input className={inputClass} {...profileForm.register('district')} />
          </div>
          <div>
            <label className={labelClass}>State</label>
            <input className={inputClass} {...profileForm.register('state')} />
          </div>
          <div>
            <label className={labelClass}>Pincode</label>
            <input className={inputClass} {...profileForm.register('pincode')} />
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            className="rounded-md btn-primary transition-colors"
          >
            Save Profile
          </button>
        </div>
      </form>

      {/* Departments */}
      <section className={cardClass}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-foreground">
            Departments ({departments.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              toast.info('Add department form — connect to org API when available')
            }
            className="inline-flex items-center gap-1.5 rounded-md btn-primary"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-primary text-left text-xs font-medium text-tertiary">
                {['Department', 'Head', 'Beds', 'Active Cases', ''].map((h) => (
                  <th key={h || 'actions'} className="pb-2 pr-4 last:pr-0">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {departments.map((dept) => (
                <tr key={dept.id}>
                  <td className="py-3 pr-4 font-medium text-foreground">{dept.name}</td>
                  <td className="py-3 pr-4 text-secondary">{dept.head}</td>
                  <td className="py-3 pr-4">
                    <MonoValue>{dept.beds}</MonoValue>
                  </td>
                  <td className="py-3 pr-4">
                    <MonoValue>{dept.activeCases}</MonoValue>
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => handleDeleteDepartment(dept.id)}
                      className="text-tertiary hover:text-danger transition-colors"
                      aria-label={`Delete ${dept.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <TeamMembersPanel />

      {/* Agent config */}
      <section className={cardClass}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Settings2 className="h-4 w-4 text-primary" />
            <h2 className="font-display text-base font-semibold text-foreground">
              Agent Config by Department
            </h2>
          </div>
          <button
            type="button"
            onClick={() => toast.success('Agent configuration saved')}
            className="rounded-md btn-primary"
          >
            Save Config
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-primary">
                <th className="pb-2 pr-4 text-left text-xs font-medium text-tertiary">
                  Department
                </th>
                {AGENTS.map((agent) => (
                  <th
                    key={agent}
                    className="px-1 pb-2 text-center text-xs font-medium text-tertiary"
                  >
                    {agent}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {departments.map((dept) => (
                <tr key={dept.id}>
                  <td className="whitespace-nowrap py-2.5 pr-4 text-secondary">
                    {dept.name}
                  </td>
                  {AGENTS.map((agent) => (
                    <td key={agent} className="px-1 py-2.5 text-center">
                      <input
                        type="checkbox"
                        checked={agentMatrix[dept.id]?.[agent] ?? false}
                        onChange={() => toggleAgent(dept.id, agent)}
                        className="accent-primary"
                        aria-label={`${agent} for ${dept.name}`}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
        </div>
      </div>
    </div>
  )
}
