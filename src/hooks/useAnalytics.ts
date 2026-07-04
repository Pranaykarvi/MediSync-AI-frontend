'use client'

import { useQuery } from '@tanstack/react-query'
import {
  getDiagnosticAccuracy,
  getCalibrationData,
  getAgentDisagreement,
  getCaseVolume,
  getConditionPrevalence,
  getAnalyticsSummary,
} from '@/lib/api/analytics'

export function useAnalyticsSummary() {
  return useQuery({ queryKey: ['analytics', 'summary'], queryFn: getAnalyticsSummary })
}

export function useDiagnosticAccuracy() {
  return useQuery({ queryKey: ['analytics', 'accuracy'], queryFn: getDiagnosticAccuracy })
}

export function useCalibrationData() {
  return useQuery({ queryKey: ['analytics', 'calibration'], queryFn: getCalibrationData })
}

export function useAgentDisagreement() {
  return useQuery({ queryKey: ['analytics', 'disagreement'], queryFn: getAgentDisagreement })
}

export function useCaseVolume() {
  return useQuery({ queryKey: ['analytics', 'volume'], queryFn: getCaseVolume })
}

export function useConditionPrevalence() {
  return useQuery({ queryKey: ['analytics', 'conditions'], queryFn: getConditionPrevalence })
}
