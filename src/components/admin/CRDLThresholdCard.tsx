'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { toast } from 'sonner'
import { getCrdlThreshold, updateCrdlTargetFlagRate } from '@/lib/api/org'
import { StatCard } from '@/components/ui/StatCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { MonoValue } from '@/components/ui/MonoValue'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'

const CALIBRATION_TARGET = 50

function apiErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { error?: string; message?: string } | undefined
    return data?.error || data?.message || fallback
  }
  return fallback
}

export function CRDLThresholdCard() {
  const queryClient = useQueryClient()
  const [targetInput, setTargetInput] = useState('')

  const {
    data: config,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['org', 'crdl-threshold'],
    queryFn: getCrdlThreshold,
    refetchInterval: 60_000,
  })

  const saveMutation = useMutation({
    mutationFn: (targetFlagRate: number) => updateCrdlTargetFlagRate(targetFlagRate),
    onSuccess: (updated) => {
      queryClient.setQueryData(['org', 'crdl-threshold'], updated)
      setTargetInput('')
      toast.success('Target debate rate updated')
    },
    onError: (err) => toast.error(apiErrorMessage(err, 'Failed to update target rate')),
  })

  function handleSave() {
    const val = parseFloat(targetInput)
    if (Number.isNaN(val) || val < 1 || val > 50) {
      toast.error('Enter a value between 1 and 50')
      return
    }
    saveMutation.mutate(val / 100)
  }

  if (isLoading) return <LoadingSkeleton variant="card" />

  if (isError) {
    return (
      <div className="card p-6">
        <p className="text-sm text-danger">
          {apiErrorMessage(error, 'Failed to load CRDL threshold')}
        </p>
      </div>
    )
  }

  if (!config) return null

  const calibrated = config.isCalibrated
  const casesNeeded = Math.max(0, CALIBRATION_TARGET - config.nCases)
  const progress = Math.min((config.nCases / CALIBRATION_TARGET) * 100, 100)

  return (
    <div className="card space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-base font-semibold text-foreground">
            CRDL Debate Threshold
          </h2>
          <p className="mt-0.5 text-xs text-tertiary">
            Adaptive per-organisation RDS gate (conformal calibration)
          </p>
        </div>
        <StatusBadge
          label={calibrated ? 'Auto-calibrated' : 'Default (not yet calibrated)'}
          variant={calibrated ? 'success' : 'muted'}
        />
      </div>

      {/* Current threshold */}
      <div className="flex items-end gap-3">
        <MonoValue size="2xl" className="text-4xl font-semibold leading-none">
          τ = {config.threshold.toFixed(2)}
        </MonoValue>
        {!calibrated && <span className="pb-1 text-xs text-tertiary">DDXPlus default</span>}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Cases used"
          value={config.nCases}
          hint={!calibrated ? `${casesNeeded} more to calibrate` : undefined}
          variant={!calibrated ? 'warning' : 'default'}
        />
        <StatCard
          label="Debate rate"
          value={
            config.currentDebateRate !== null
              ? `${(config.currentDebateRate * 100).toFixed(1)}%`
              : '—'
          }
          hint={`Target ${(config.targetFlagRate * 100).toFixed(0)}%`}
        />
        <StatCard
          label="Mean RDS"
          value={config.meanRds !== null ? config.meanRds.toFixed(3) : '—'}
        />
        <StatCard
          label="Last calibrated"
          value={config.calibratedAt ? new Date(config.calibratedAt).toLocaleDateString() : 'Never'}
        />
      </div>

      {/* Progress toward first calibration */}
      {!calibrated && (
        <div>
          <div className="mb-1 flex justify-between text-xs text-tertiary">
            <span>Calibration progress</span>
            <span>
              {config.nCases} / {CALIBRATION_TARGET} cases
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-surface-secondary">
            <div
              className="h-2 rounded-full bg-info transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Enterprise: custom target debate rate */}
      <div className="border-t border-border-secondary pt-4">
        <p className="mb-2 text-xs font-medium text-secondary">
          Target debate rate (Enterprise)
        </p>
        <div className="flex gap-2">
          <input
            type="number"
            min={1}
            max={50}
            placeholder={`${(config.targetFlagRate * 100).toFixed(0)}%`}
            value={targetInput}
            onChange={(e) => setTargetInput(e.target.value)}
            className="app-input flex-1"
          />
          <button
            type="button"
            className="btn-primary"
            onClick={handleSave}
            disabled={saveMutation.isPending || !targetInput}
          >
            {saveMutation.isPending ? 'Saving…' : 'Save'}
          </button>
        </div>
        <p className="mt-1 text-xs text-tertiary">
          Enter 1–50. Current {(config.targetFlagRate * 100).toFixed(0)}%. Recalibration fires
          immediately.
        </p>
      </div>
    </div>
  )
}
