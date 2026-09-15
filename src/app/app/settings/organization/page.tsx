'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Plus, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { TeamMembersPanel } from '@/components/settings/TeamMembersPanel'
import { CRDLThresholdCard } from '@/components/admin/CRDLThresholdCard'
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

const cardClass = 'card p-6'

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
      {/* Org profile — read-only display; org updates require admin action via support */}
      <div className={cardClass}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="font-display text-base font-semibold text-foreground">Organization Profile</h2>
          <span className="text-xs text-tertiary">Contact support to update</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="app-label">Hospital / Clinic name</label>
            <input className="app-input opacity-60 pointer-events-none" readOnly {...profileForm.register('facilityName')} />
          </div>
          <div>
            <label className="app-label">Facility type</label>
            <input className="app-input opacity-60 pointer-events-none" readOnly {...profileForm.register('facilityType')} />
          </div>
          <div>
            <label className="app-label">Official email</label>
            <input className="app-input opacity-60 pointer-events-none" readOnly {...profileForm.register('contactEmail')} />
          </div>
          <div>
            <label className="app-label">District</label>
            <input className="app-input opacity-60 pointer-events-none" readOnly {...profileForm.register('district')} />
          </div>
          <div>
            <label className="app-label">State</label>
            <input className="app-input opacity-60 pointer-events-none" readOnly {...profileForm.register('state')} />
          </div>
          <div>
            <label className="app-label">Pincode</label>
            <input className="app-input opacity-60 pointer-events-none" readOnly {...profileForm.register('pincode')} />
          </div>
        </div>
      </div>

      {/* Departments */}
      <section className={cardClass}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-foreground">
            Departments ({departments.length})
          </h2>
          <button
            type="button"
            disabled
            title="Department management coming soon"
            className="btn-primary btn-sm inline-flex items-center gap-1.5 opacity-40 cursor-not-allowed"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                {['Department', 'Head', 'Beds', 'Active Cases', ''].map((h) => (
                  <th key={h || 'actions'}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {departments.map((dept) => (
                <tr key={dept.id}>
                  <td className="font-medium text-foreground">{dept.name}</td>
                  <td className="text-secondary">{dept.head}</td>
                  <td>
                    <MonoValue>{dept.beds}</MonoValue>
                  </td>
                  <td>
                    <MonoValue>{dept.activeCases}</MonoValue>
                  </td>
                  <td>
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
        <div className="mb-4">
          <h2 className="font-display text-base font-semibold text-foreground">
            Agent Config by Department
          </h2>
          <p className="mt-1 text-xs text-tertiary">
            Toggling agents updates local display only — agent config changes take effect through the backend pipeline configuration.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Department</th>
                {AGENTS.map((agent) => (
                  <th key={agent} className="text-center">{agent}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {departments.map((dept) => (
                <tr key={dept.id}>
                  <td className="whitespace-nowrap text-secondary">
                    {dept.name}
                  </td>
                  {AGENTS.map((agent) => (
                    <td key={agent} className="text-center">
                      <input
                        type="checkbox"
                        checked={agentMatrix[dept.id]?.[agent] ?? false}
                        onChange={() => toggleAgent(dept.id, agent)}
                        className="accent-foreground"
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

      {/* MACS-Dx adaptive debate threshold (CRDL) */}
      <CRDLThresholdCard />
        </div>
      </div>
    </div>
  )
}
