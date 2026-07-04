import apiClient from './client'
import {
  mockAccuracyData,
  mockCalibrationData,
  mockAgentDisagreementData,
  mockCaseVolumeData,
  mockConditionPrevalence,
  mockAnalyticsSummary,
} from '@/lib/mock/analytics'
import type {
  AccuracyDataPoint,
  CalibrationDataPoint,
  AgentDisagreementDataPoint,
  CaseVolumeDataPoint,
  ConditionPrevalenceDataPoint,
  AnalyticsSummary,
} from '@/types/analytics'

export async function getDiagnosticAccuracy(): Promise<AccuracyDataPoint[]> {
  try {
    const { data } = await apiClient.get<AccuracyDataPoint[]>('/analytics/accuracy')
    return data
  } catch {
    return mockAccuracyData
  }
}

export async function getCalibrationData(): Promise<CalibrationDataPoint[]> {
  try {
    const { data } = await apiClient.get<CalibrationDataPoint[]>('/analytics/calibration')
    return data
  } catch {
    return mockCalibrationData
  }
}

export async function getAgentDisagreement(): Promise<AgentDisagreementDataPoint[]> {
  try {
    const { data } = await apiClient.get<AgentDisagreementDataPoint[]>(
      '/analytics/agent-disagreement'
    )
    return data
  } catch {
    return mockAgentDisagreementData
  }
}

export async function getCaseVolume(): Promise<CaseVolumeDataPoint[]> {
  try {
    const { data } = await apiClient.get<CaseVolumeDataPoint[]>('/analytics/case-volume')
    return data
  } catch {
    return mockCaseVolumeData
  }
}

export async function getConditionPrevalence(): Promise<ConditionPrevalenceDataPoint[]> {
  try {
    const { data } = await apiClient.get<ConditionPrevalenceDataPoint[]>(
      '/analytics/conditions'
    )
    return data
  } catch {
    return mockConditionPrevalence
  }
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  try {
    const { data } = await apiClient.get<AnalyticsSummary>('/analytics/summary')
    return data
  } catch {
    return mockAnalyticsSummary
  }
}
