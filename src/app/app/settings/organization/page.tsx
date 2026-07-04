'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Building2, Plus, Settings2, Trash2, UserPlus, Users } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { MonoValue } from '@/components/ui/MonoValue'

interface Department {
  id: string
  name: string
  head: string
  beds: number
  activeCases: number
}

interface OrgUser {
  name: string
  email: string
  role: 'admin' | 'doctor' | 'nurse' | 'asha_worker' | 'specialist'
  department: string
  status: 'Active' | 'Inactive'
  joinedAt: string
}

const AGENTS = ['NLP', 'Hypothesis', 'Lab', 'Drug', 'Temporal', 'Evidence', 'Imaging', 'Epi']

const INITIAL_DEPARTMENTS: Department[] = [
  { id: '1', name: 'Medicine', head: 'Dr. Suresh Reddy', beds: 24, activeCases: 18 },
  { id: '2', name: 'Surgery', head: 'Dr. Priya Shah', beds: 18, activeCases: 12 },
  { id: '3', name: 'Pediatrics', head: 'Dr. Kavita Nair', beds: 16, activeCases: 9 },
  { id: '4', name: 'Emergency', head: 'Dr. Rajesh Kumar', beds: 8, activeCases: 22 },
]

const USERS: OrgUser[] = [
  { name: 'Dr. Vikram Anand', email: 'vikram@apollopali.in', role: 'admin', department: 'Internal Medicine', status: 'Active', joinedAt: '2024-01-15' },
  { name: 'Dr. Priya Shah', email: 'priya@apollopali.in', role: 'doctor', department: 'Surgery', status: 'Active', joinedAt: '2024-02-01' },
  { name: 'Nurse Sita Kumari', email: 'sita@apollopali.in', role: 'nurse', department: '—', status: 'Active', joinedAt: '2024-04-01' },
  { name: 'ASHA Kamla Devi', email: 'kamla@pali.asha', role: 'asha_worker', department: 'Community', status: 'Active', joinedAt: '2024-06-01' },
  { name: 'Dr. Kavita Nair', email: 'kavita@apollopali.in', role: 'doctor', department: 'Pediatrics', status: 'Inactive', joinedAt: '2023-12-01' },
]

const ROLE_VARIANT = {
  doctor: 'info',
  admin: 'danger',
  nurse: 'default',
  asha_worker: 'success',
  specialist: 'warning',
} as const

const ROLE_LABEL = {
  doctor: 'Doctor',
  admin: 'Admin',
  nurse: 'Nurse',
  asha_worker: 'ASHA Worker',
  specialist: 'Specialist',
} as const

const cardClass = 'rounded-xl border border-border bg-bg-surface p-6'
const inputClass =
  'w-full rounded-md border border-border bg-bg-elevated px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-border-focus'
const labelClass = 'mb-1 block text-xs font-medium text-text-secondary'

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

      {/* Org profile */}
      <form
        onSubmit={profileForm.handleSubmit(() => toast.success('Organization profile saved'))}
        className={cardClass}
      >
        <div className="mb-4 flex items-center gap-2">
          <Building2 className="h-4 w-4 text-primary" />
          <h2 className="text-base font-semibold text-text-primary">Organization Profile</h2>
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
          <h2 className="text-base font-semibold text-text-primary">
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
              <tr className="border-b border-border text-left text-xs font-medium text-text-muted">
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
                  <td className="py-3 pr-4 font-medium text-text-primary">{dept.name}</td>
                  <td className="py-3 pr-4 text-text-secondary">{dept.head}</td>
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
                      className="text-text-muted hover:text-danger transition-colors"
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

      {/* User management */}
      <section className={cardClass}>
        <div className="mb-4 flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" />
          <h2 className="text-base font-semibold text-text-primary">User Management</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs font-medium text-text-muted">
                {['Name', 'Email', 'Role', 'Department', 'Status', 'Joined'].map((h) => (
                  <th key={h} className="pb-2 pr-4 last:pr-0">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {USERS.map((user) => (
                <tr key={user.email}>
                  <td className="whitespace-nowrap py-3 pr-4 font-medium text-text-primary">
                    {user.name}
                  </td>
                  <td className="whitespace-nowrap py-3 pr-4 text-text-secondary">
                    {user.email}
                  </td>
                  <td className="whitespace-nowrap py-3 pr-4">
                    <StatusBadge
                      label={ROLE_LABEL[user.role]}
                      variant={ROLE_VARIANT[user.role]}
                    />
                  </td>
                  <td className="py-3 pr-4 text-text-secondary">{user.department}</td>
                  <td className="whitespace-nowrap py-3 pr-4">
                    <StatusBadge
                      label={user.status}
                      variant={user.status === 'Active' ? 'success' : 'muted'}
                      dot
                    />
                  </td>
                  <td className="whitespace-nowrap py-3 text-text-muted">
                    <MonoValue size="xs">{user.joinedAt}</MonoValue>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          type="button"
          onClick={() => toast.success('Invite sent')}
          className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-sm text-text-secondary hover:border-primary hover:text-primary transition-colors"
        >
          <UserPlus className="h-3.5 w-3.5" />
          Invite User
        </button>
      </section>

      {/* Agent config */}
      <section className={cardClass}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Settings2 className="h-4 w-4 text-primary" />
            <h2 className="text-base font-semibold text-text-primary">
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
              <tr className="border-b border-border">
                <th className="pb-2 pr-4 text-left text-xs font-medium text-text-muted">
                  Department
                </th>
                {AGENTS.map((agent) => (
                  <th
                    key={agent}
                    className="px-1 pb-2 text-center text-xs font-medium text-text-muted"
                  >
                    {agent}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {departments.map((dept) => (
                <tr key={dept.id}>
                  <td className="whitespace-nowrap py-2.5 pr-4 text-text-secondary">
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
  )
}
