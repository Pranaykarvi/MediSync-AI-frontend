'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Building2, Users, Settings2, Shield, Plus, Trash2, Edit, UserPlus } from 'lucide-react'
import { PageHeader } from '@/components/layout/page-header'
import { StatusBadge } from '@/components/ui/status-badge'

// ─── Types ───────────────────────────────────────────────────────────────────

type Tab = 'profile' | 'departments' | 'users' | 'agent-config' | 'compliance'

interface Department {
  id: string
  name: string
  head: string
  beds: number
  activeCases: number
  caseLabel?: string
}

interface OrgUser {
  name: string
  email: string
  role: 'admin' | 'doctor' | 'nurse' | 'asha_worker' | 'specialist'
  department: string
  status: 'Active' | 'Inactive'
  joinedAt: string
}

// ─── Constants ────────────────────────────────────────────────────────────────

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'profile', label: 'Profile', icon: <Building2 className="w-4 h-4" /> },
  { id: 'departments', label: 'Departments', icon: <Building2 className="w-4 h-4" /> },
  { id: 'users', label: 'Users', icon: <Users className="w-4 h-4" /> },
  { id: 'agent-config', label: 'Agent Config', icon: <Settings2 className="w-4 h-4" /> },
  { id: 'compliance', label: 'Compliance', icon: <Shield className="w-4 h-4" /> },
]

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
]

const AGENTS = ['NLP', 'Hypothesis', 'Lab', 'Drug', 'Temporal', 'Evidence', 'Imaging', 'Epi']

const INITIAL_DEPARTMENTS: Department[] = [
  { id: '1', name: 'Medicine', head: 'Dr. Suresh Reddy', beds: 24, activeCases: 18 },
  { id: '2', name: 'Surgery', head: 'Dr. Priya Shah', beds: 18, activeCases: 12 },
  { id: '3', name: 'Pediatrics', head: 'Dr. Kavita Nair', beds: 16, activeCases: 9 },
  { id: '4', name: 'OB/GYN', head: 'Dr. Meena Iyer', beds: 20, activeCases: 14 },
  { id: '5', name: 'Cardiology', head: 'Dr. Arjun Mehta', beds: 12, activeCases: 8 },
  { id: '6', name: 'Neurology', head: 'Dr. Rohan Gupta', beds: 10, activeCases: 6 },
  { id: '7', name: 'Orthopedics', head: 'Dr. Deepak Patel', beds: 14, activeCases: 7 },
  { id: '8', name: 'Emergency', head: 'Dr. Rajesh Kumar', beds: 8, activeCases: 22 },
  { id: '9', name: 'Radiology', head: 'Dr. Ananya K', beds: 4, activeCases: 31, caseLabel: 'scans' },
]

const USERS: OrgUser[] = [
  { name: 'Dr. Vikram Anand', email: 'vikram@apollopali.in', role: 'admin', department: 'Internal Medicine', status: 'Active', joinedAt: '2024-01-15' },
  { name: 'Dr. Priya Shah', email: 'priya@apollopali.in', role: 'doctor', department: 'Surgery', status: 'Active', joinedAt: '2024-02-01' },
  { name: 'Dr. Arjun Mehta', email: 'arjun@apollopali.in', role: 'doctor', department: 'Cardiology', status: 'Active', joinedAt: '2024-03-10' },
  { name: 'Nurse Sita Kumari', email: 'sita@apollopali.in', role: 'nurse', department: '—', status: 'Active', joinedAt: '2024-04-01' },
  { name: 'Nurse Ramesh Babu', email: 'ramesh@apollopali.in', role: 'nurse', department: '—', status: 'Active', joinedAt: '2024-05-15' },
  { name: 'ASHA Kamla Devi', email: 'kamla@pali.asha', role: 'asha_worker', department: 'Community', status: 'Active', joinedAt: '2024-06-01' },
  { name: 'Dr. Rohan Gupta', email: 'rohan@apollopali.in', role: 'specialist', department: 'Neurology', status: 'Active', joinedAt: '2024-06-15' },
  { name: 'Dr. Kavita Nair', email: 'kavita@apollopali.in', role: 'doctor', department: 'Pediatrics', status: 'Inactive', joinedAt: '2023-12-01' },
]

const ROLE_VARIANT: Record<OrgUser['role'], 'info' | 'danger' | 'default' | 'success' | 'warning'> = {
  doctor: 'info',
  admin: 'danger',
  nurse: 'default',
  asha_worker: 'success',
  specialist: 'warning',
}

const ROLE_LABEL: Record<OrgUser['role'], string> = {
  doctor: 'Doctor',
  admin: 'Admin',
  nurse: 'Nurse',
  asha_worker: 'ASHA Worker',
  specialist: 'Specialist',
}

// ─── Helper: build default agent matrix ──────────────────────────────────────

function buildDefaultMatrix(depts: Department[]): Record<string, Record<string, boolean>> {
  const matrix: Record<string, Record<string, boolean>> = {}
  for (const dept of depts) {
    matrix[dept.id] = {}
    for (const agent of AGENTS) {
      matrix[dept.id][agent] = false
    }
  }
  return matrix
}

// ─── Shared style helpers ─────────────────────────────────────────────────────

const cardClass = 'rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-6'
const inputClass =
  'w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)]'
const labelClass = 'block text-xs font-medium text-[var(--color-text-secondary)] mb-1'
const btnPrimary =
  'rounded-md bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity'
const btnOutline =
  'rounded-md border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--color-text-primary)] hover:border-[var(--color-primary)] transition-colors'

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] mb-3">
      {children}
    </p>
  )
}

// ─── Profile Tab ──────────────────────────────────────────────────────────────

function ProfileTab() {
  const [facilityType, setFacilityType] = useState('District Hospital')
  const [state, setState] = useState('Rajasthan')
  const [tier, setTier] = useState('District Hospital')

  const tiers = ['Rural PHC', 'District Hospital', 'Urban Clinic', 'Multi-specialty']

  return (
    <div className="space-y-6">
      {/* Basic Info */}
      <div className={cardClass}>
        <SectionLabel>Facility Information</SectionLabel>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Hospital / Clinic Name</label>
            <input className={inputClass} defaultValue="Apollo District Hospital" />
          </div>
          <div>
            <label className={labelClass}>Facility Type</label>
            <select
              className={inputClass}
              value={facilityType}
              onChange={(e) => setFacilityType(e.target.value)}
            >
              {['Government PHC', 'Government CHC', 'District Hospital', 'Urban Clinic', 'Multi-specialty Hospital', 'Nursing Home'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>NABL Accreditation Number</label>
            <input className={inputClass} defaultValue="NABL-2023-HOS-04821" />
          </div>
        </div>
      </div>

      {/* Address */}
      <div className={cardClass}>
        <SectionLabel>Address</SectionLabel>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelClass}>Street Address</label>
            <input className={inputClass} defaultValue="NH-62, Near Bus Stand, Pali" />
          </div>
          <div>
            <label className={labelClass}>District</label>
            <input className={inputClass} defaultValue="Pali" />
          </div>
          <div>
            <label className={labelClass}>State</label>
            <select
              className={inputClass}
              value={state}
              onChange={(e) => setState(e.target.value)}
            >
              {INDIAN_STATES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Pincode</label>
            <input className={inputClass} defaultValue="306401" />
          </div>
        </div>
      </div>

      {/* Tier */}
      <div className={cardClass}>
        <SectionLabel>Facility Tier</SectionLabel>
        <div className="flex flex-wrap gap-4">
          {tiers.map((t) => (
            <label key={t} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="tier"
                value={t}
                checked={tier === t}
                onChange={() => setTier(t)}
                className="accent-[var(--color-primary)]"
              />
              <span className="text-sm text-[var(--color-text-primary)]">{t}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Contact */}
      <div className={cardClass}>
        <SectionLabel>Contact Information</SectionLabel>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Contact Person</label>
            <input className={inputClass} defaultValue="Dr. Vikram Anand" />
          </div>
          <div>
            <label className={labelClass}>Phone</label>
            <input className={inputClass} defaultValue="+91-294-2412xxx" />
          </div>
          <div>
            <label className={labelClass}>Official Email</label>
            <input className={inputClass} defaultValue="admin@apollopali.in" />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button className={btnPrimary}>Save Changes</button>
      </div>
    </div>
  )
}

// ─── Departments Tab ──────────────────────────────────────────────────────────

function DepartmentsTab() {
  const [departments, setDepartments] = useState<Department[]>(INITIAL_DEPARTMENTS)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newDeptName, setNewDeptName] = useState('')
  const [newDeptHead, setNewDeptHead] = useState('')
  const [newDeptBeds, setNewDeptBeds] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)

  function handleAdd() {
    if (!newDeptName.trim()) return
    const dept: Department = {
      id: String(Date.now()),
      name: newDeptName,
      head: newDeptHead,
      beds: parseInt(newDeptBeds, 10) || 0,
      activeCases: 0,
    }
    setDepartments((prev) => [...prev, dept])
    setNewDeptName('')
    setNewDeptHead('')
    setNewDeptBeds('')
    setShowAddForm(false)
  }

  function handleDelete(id: string) {
    setDepartments((prev) => prev.filter((d) => d.id !== id))
  }

  return (
    <div className="space-y-4">
      <div className={cardClass}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">
            Departments ({departments.length})
          </h2>
          <button
            className={`${btnPrimary} flex items-center gap-1.5`}
            onClick={() => setShowAddForm((v) => !v)}
          >
            <Plus className="w-3.5 h-3.5" />
            Add Department
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                {['Department', 'Head', 'Beds', 'Active Cases', 'Actions'].map((h) => (
                  <th
                    key={h}
                    className="pb-2 text-left text-xs font-medium text-[var(--color-text-muted)] pr-4 last:pr-0"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {departments.map((dept) => (
                <tr key={dept.id} className="group">
                  <td className="py-3 pr-4 text-[var(--color-text-primary)] font-medium">
                    {dept.name}
                  </td>
                  <td className="py-3 pr-4 text-[var(--color-text-secondary)]">{dept.head}</td>
                  <td className="py-3 pr-4 text-[var(--color-text-secondary)]">{dept.beds}</td>
                  <td className="py-3 pr-4 text-[var(--color-text-secondary)]">
                    {dept.activeCases}
                    {dept.caseLabel ? ` ${dept.caseLabel}` : ' cases'}
                  </td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditingId(editingId === dept.id ? null : dept.id)}
                        className="p-1 rounded text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors"
                        title="Edit"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(dept.id)}
                        className="p-1 rounded text-[var(--color-text-muted)] hover:text-red-400 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showAddForm && (
          <div className="mt-4 pt-4 border-t border-[var(--color-border)]">
            <p className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3">
              New Department
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className={labelClass}>Department Name</label>
                <input
                  className={inputClass}
                  placeholder="e.g. Dermatology"
                  value={newDeptName}
                  onChange={(e) => setNewDeptName(e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>Head of Department</label>
                <input
                  className={inputClass}
                  placeholder="e.g. Dr. Name"
                  value={newDeptHead}
                  onChange={(e) => setNewDeptHead(e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>Bed Count</label>
                <input
                  className={inputClass}
                  type="number"
                  placeholder="e.g. 10"
                  value={newDeptBeds}
                  onChange={(e) => setNewDeptBeds(e.target.value)}
                />
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <button className={btnPrimary} onClick={handleAdd}>
                Add Department
              </button>
              <button className={btnOutline} onClick={() => setShowAddForm(false)}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Users Tab ────────────────────────────────────────────────────────────────

function UsersTab() {
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<OrgUser['role']>('doctor')

  return (
    <div className="space-y-6">
      <div className={cardClass}>
        <h2 className="text-sm font-semibold text-[var(--color-text-primary)] mb-4">
          Team Members ({USERS.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                {['Name', 'Email', 'Role', 'Department', 'Status', 'Joined'].map((h) => (
                  <th
                    key={h}
                    className="pb-2 text-left text-xs font-medium text-[var(--color-text-muted)] pr-4 last:pr-0"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {USERS.map((user) => (
                <tr key={user.email}>
                  <td className="py-3 pr-4 text-[var(--color-text-primary)] font-medium whitespace-nowrap">
                    {user.name}
                  </td>
                  <td className="py-3 pr-4 text-[var(--color-text-secondary)] whitespace-nowrap">
                    {user.email}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    <StatusBadge label={ROLE_LABEL[user.role]} variant={ROLE_VARIANT[user.role]} />
                  </td>
                  <td className="py-3 pr-4 text-[var(--color-text-secondary)]">
                    {user.department}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    <StatusBadge
                      label={user.status}
                      variant={user.status === 'Active' ? 'success' : 'muted'}
                      dot
                    />
                  </td>
                  <td className="py-3 text-[var(--color-text-muted)] whitespace-nowrap">
                    {user.joinedAt}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite form */}
      <div className={cardClass}>
        <div className="flex items-center gap-2 mb-4">
          <UserPlus className="w-4 h-4 text-[var(--color-primary)]" />
          <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">Invite User</h2>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className={labelClass}>Email Address</label>
            <input
              className={inputClass}
              type="email"
              placeholder="colleague@hospital.in"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Role</label>
            <select
              className={inputClass}
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as OrgUser['role'])}
            >
              <option value="admin">Admin</option>
              <option value="doctor">Doctor</option>
              <option value="specialist">Specialist</option>
              <option value="nurse">Nurse</option>
              <option value="asha_worker">ASHA Worker</option>
            </select>
          </div>
        </div>
        <div className="mt-3">
          <button
            className={`${btnPrimary} flex items-center gap-1.5`}
            onClick={() => {
              setInviteEmail('')
              setInviteRole('doctor')
            }}
          >
            <UserPlus className="w-3.5 h-3.5" />
            Send Invite
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Agent Config Tab ─────────────────────────────────────────────────────────

function AgentConfigTab({ departments }: { departments: Department[] }) {
  const [matrix, setMatrix] = useState<Record<string, Record<string, boolean>>>(
    buildDefaultMatrix(departments)
  )

  function toggle(deptId: string, agent: string) {
    setMatrix((prev) => ({
      ...prev,
      [deptId]: {
        ...prev[deptId],
        [agent]: !prev[deptId][agent],
      },
    }))
  }

  function applyRuralPHC() {
    const ruralAgents = new Set(['NLP', 'Lab', 'Drug'])
    setMatrix((prev) => {
      const next: Record<string, Record<string, boolean>> = {}
      for (const deptId of Object.keys(prev)) {
        next[deptId] = {}
        for (const agent of AGENTS) {
          next[deptId][agent] = ruralAgents.has(agent)
        }
      }
      return next
    })
  }

  function applyFullHospital() {
    setMatrix((prev) => {
      const next: Record<string, Record<string, boolean>> = {}
      for (const deptId of Object.keys(prev)) {
        next[deptId] = {}
        for (const agent of AGENTS) {
          next[deptId][agent] = true
        }
      }
      return next
    })
  }

  return (
    <div className={cardClass}>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">
          Agent Enablement Matrix
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--color-text-muted)] mr-1">Presets:</span>
          <button className={btnOutline} onClick={applyRuralPHC}>
            Rural PHC
          </button>
          <button className={btnOutline} onClick={applyFullHospital}>
            Full Hospital
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)]">
              <th className="pb-2 text-left text-xs font-medium text-[var(--color-text-muted)] pr-4 min-w-[140px]">
                Department
              </th>
              {AGENTS.map((agent) => (
                <th
                  key={agent}
                  className="pb-2 text-center text-xs font-medium text-[var(--color-text-muted)] px-2"
                >
                  {agent}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {departments.map((dept) => (
              <tr key={dept.id}>
                <td className="py-2.5 pr-4 text-[var(--color-text-secondary)] whitespace-nowrap">
                  {dept.name}
                </td>
                {AGENTS.map((agent) => (
                  <td key={agent} className="py-2.5 px-2 text-center">
                    <input
                      type="checkbox"
                      checked={matrix[dept.id]?.[agent] ?? false}
                      onChange={() => toggle(dept.id, agent)}
                      className="accent-[var(--color-primary)] w-4 h-4 cursor-pointer"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── Compliance Tab ───────────────────────────────────────────────────────────

function ComplianceTab() {
  const [retention, setRetention] = useState('7 years')

  return (
    <div className="space-y-6">
      {/* Audit Log */}
      <div className={cardClass}>
        <SectionLabel>Audit Log</SectionLabel>
        <p className="text-sm text-[var(--color-text-secondary)] mb-3">
          View the immutable audit trail of all actions performed in this organization.
        </p>
        <Link
          href="/app/audit-log"
          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--color-text-primary)] hover:border-[var(--color-primary)] transition-colors"
        >
          View Audit Log
        </Link>
      </div>

      {/* Data Retention */}
      <div className={cardClass}>
        <SectionLabel>Data Retention Policy</SectionLabel>
        <div className="max-w-xs">
          <label className={labelClass}>Retention Period</label>
          <select
            className={inputClass}
            value={retention}
            onChange={(e) => setRetention(e.target.value)}
          >
            <option>1 year</option>
            <option>3 years</option>
            <option>7 years</option>
          </select>
        </div>
      </div>

      {/* DPDP Compliance */}
      <div className={cardClass}>
        <SectionLabel>Regulatory Compliance</SectionLabel>
        <div className="flex items-start gap-3">
          <StatusBadge label="Compliant" variant="success" dot />
          <div>
            <p className="text-sm font-medium text-[var(--color-text-primary)]">
              DPDP Act 2023 Compliance
            </p>
            <p className="text-sm text-[var(--color-text-secondary)] mt-0.5">
              This organization is configured in accordance with the Digital Personal Data
              Protection Act 2023. Patient consent records are maintained and data is processed
              only for lawful medical purposes.
            </p>
          </div>
        </div>
      </div>

      {/* Export */}
      <div className={cardClass}>
        <SectionLabel>Data Export</SectionLabel>
        <div className="flex flex-wrap gap-3">
          <button className={btnOutline}>Export Consent Logs (CSV)</button>
          <button className={btnOutline}>Export Audit Trail</button>
        </div>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function OrganizationSettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('profile')
  const [departments] = useState<Department[]>(INITIAL_DEPARTMENTS)

  return (
    <div className="min-h-screen bg-[var(--color-bg-surface)] px-4 py-6 sm:px-6">
      <PageHeader
        title="Organization Settings"
        subtitle="Manage your facility profile, departments, users, and compliance settings"
      />

      {/* Tab bar */}
      <div className="flex gap-1 mb-6 border-b border-[var(--color-border)] overflow-x-auto">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors -mb-px ${
                isActive
                  ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                  : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Tab panels */}
      {activeTab === 'profile' && <ProfileTab />}
      {activeTab === 'departments' && <DepartmentsTab />}
      {activeTab === 'users' && <UsersTab />}
      {activeTab === 'agent-config' && <AgentConfigTab departments={departments} />}
      {activeTab === 'compliance' && <ComplianceTab />}
    </div>
  )
}
