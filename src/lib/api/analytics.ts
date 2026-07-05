import apiClient from './client'
import type {
  AccuracyDataPoint,
  CalibrationDataPoint,
  AgentDisagreementDataPoint,
  CaseVolumeDataPoint,
  ConditionPrevalenceDataPoint,
  AnalyticsSummary,
} from '@/types/analytics'

export async function getDiagnosticAccuracy(): Promise<AccuracyDataPoint[]> {
  const { data } = await apiClient.get<AccuracyDataPoint[]>('/analytics/accuracy')
  return data
}

export async function getCalibrationData(): Promise<CalibrationDataPoint[]> {
  const { data } = await apiClient.get<CalibrationDataPoint[]>('/analytics/calibration')
  return data
}

export async function getAgentDisagreement(): Promise<AgentDisagreementDataPoint[]> {
  const { data } = await apiClient.get<AgentDisagreementDataPoint[]>(
    '/analytics/agent-disagreement'
  )
  return data
}

export async function getCaseVolume(): Promise<CaseVolumeDataPoint[]> {
  const { data } = await apiClient.get<CaseVolumeDataPoint[]>('/analytics/case-volume')
  return data
}

export async function getConditionPrevalence(): Promise<ConditionPrevalenceDataPoint[]> {
  const { data } = await apiClient.get<ConditionPrevalenceDataPoint[]>(
    '/analytics/conditions'
  )
  return data
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const { data } = await apiClient.get<AnalyticsSummary>('/analytics/summary')
  return data
}
