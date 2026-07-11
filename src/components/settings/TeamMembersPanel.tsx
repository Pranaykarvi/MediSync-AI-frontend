'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { toast } from 'sonner'
import { UserPlus } from 'lucide-react'
import { inviteOrgMember, listOrgMembers, resendOrgMemberInvite, updateOrgMember } from '@/lib/api/org'
import { StatusBadge } from '@/components/ui/StatusBadge'
import type { OrgRole } from '@/types/user'

function apiErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { error?: string; message?: string } | undefined
    return data?.error || data?.message || fallback
  }
  return fallback
}

const INVITE_ROLES: { value: Exclude<OrgRole, 'hospital_admin'>; label: string }[] = [
  { value: 'doctor', label: 'Doctor' },
  { value: 'nurse', label: 'Nurse' },
  { value: 'front_desk', label: 'Front Desk' },
  { value: 'community_health_worker', label: 'Community Health Worker' },
]

const ROLE_LABEL: Record<OrgRole, string> = {
  hospital_admin: 'Hospital Admin',
  doctor: 'Doctor',
  nurse: 'Nurse',
  front_desk: 'Front Desk',
  community_health_worker: 'CHW',
}

export function TeamMembersPanel() {
  const queryClient = useQueryClient()
  const { data: members = [], isLoading } = useQuery({
    queryKey: ['org', 'members'],
    queryFn: listOrgMembers,
  })

  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Exclude<OrgRole, 'hospital_admin'>>('doctor')
  const [name, setName] = useState('')

  const inviteMutation = useMutation({
    mutationFn: () => inviteOrgMember({ email, role, name: name || undefined }),
    onSuccess: () => {
      toast.success('Invite sent')
      setEmail('')
      setName('')
      queryClient.invalidateQueries({ queryKey: ['org', 'members'] })
    },
    onError: (err) => toast.error(apiErrorMessage(err, 'Failed to send invite')),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: { role?: OrgRole; status?: 'active' | 'disabled' } }) =>
      updateOrgMember(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['org', 'members'] })
      toast.success('Member updated')
    },
    onError: (err) => toast.error(apiErrorMessage(err, 'Failed to update member')),
  })

  const resendMutation = useMutation({
    mutationFn: resendOrgMemberInvite,
    onSuccess: () => toast.success('Invite resent'),
    onError: (err) => toast.error(apiErrorMessage(err, 'Failed to resend invite')),
  })

  return (
    <div className="rounded-xl border border-border-primary bg-background p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-sm font-semibold text-foreground">Team Members</h2>
          <p className="mt-1 text-xs text-tertiary">Invite doctors, nurses, and front desk staff to your hospital.</p>
        </div>
      </div>

      <form
        className="mb-6 grid gap-3 sm:grid-cols-4"
        onSubmit={(e) => {
          e.preventDefault()
          inviteMutation.mutate()
        }}
      >
        <input
          type="email"
          placeholder="Email"
          className="app-input sm:col-span-1"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Name (optional)"
          className="app-input sm:col-span-1"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <select
          className="app-input sm:col-span-1"
          value={role}
          onChange={(e) => setRole(e.target.value as Exclude<OrgRole, 'hospital_admin'>)}
        >
          {INVITE_ROLES.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
        <button type="submit" className="btn-primary sm:col-span-1" disabled={inviteMutation.isPending}>
          <UserPlus className="h-4 w-4" aria-hidden />
          Invite
        </button>
      </form>

      {isLoading ? (
        <p className="text-sm text-tertiary">Loading members…</p>
      ) : members.length === 0 ? (
        <p className="text-sm text-tertiary">No team members yet. Send your first invite above.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.id}>
                  <td className="text-sm text-foreground">{member.name ?? '—'}</td>
                  <td className="text-sm text-secondary">{member.email}</td>
                  <td>
                    <select
                      className="rounded-md border border-border-primary bg-background px-2 py-1 text-xs"
                      value={member.role}
                      disabled={member.role === 'hospital_admin'}
                      onChange={(e) =>
                        updateMutation.mutate({
                          id: member.id,
                          updates: { role: e.target.value as OrgRole },
                        })
                      }
                    >
                      {(['hospital_admin', ...INVITE_ROLES.map((r) => r.value)] as OrgRole[]).map((r) => (
                        <option key={r} value={r}>{ROLE_LABEL[r]}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <StatusBadge
                      label={member.status}
                      variant={
                        member.status === 'active'
                          ? 'success'
                          : member.status === 'invited'
                            ? 'warning'
                            : 'danger'
                      }
                    />
                  </td>
                  <td>
                    <div className="flex gap-2">
                      {member.status === 'invited' && (
                        <button
                          type="button"
                          className="btn-secondary btn-sm"
                          onClick={() => resendMutation.mutate(member.id)}
                        >
                          Resend
                        </button>
                      )}
                      {member.status !== 'disabled' && member.role !== 'hospital_admin' && (
                        <button
                          type="button"
                          className="btn-secondary btn-sm"
                          onClick={() =>
                            updateMutation.mutate({ id: member.id, updates: { status: 'disabled' } })
                          }
                        >
                          Disable
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
