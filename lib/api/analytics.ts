import apiClient from './client'
import type {
  DiagnosticAccuracyPoint,
  AgentDisagreementData,
  CalibrationPoint,
  CaseVolumePoint,
  TopCondition,
} from '@/types/analytics'
import {
  mockDiagnosticAccuracy,
  mockAgentDisagreement,
  mockCalibrationData,
  mockCaseVolume,
  mockTopConditions,
} from '@/lib/mock'

export async function getDiagnosticAccuracy(
  days?: number
): Promise<DiagnosticAccuracyPoint[]> {
  try {
    const { data } = await apiClient.get<DiagnosticAccuracyPoint[]>(
      '/analytics/diagnostic-accuracy',
      { params: days ? { days } : undefined }
    )
    return data
  } catch {
    if (!days) return mockDiagnosticAccuracy
    return mockDiagnosticAccuracy.slice(-days)
  }
}

export async function getAgentDisagreement(): Promise<AgentDisagreementData[]> {
  try {
    const { data } = await apiClient.get<AgentDisagreementData[]>(
      '/analytics/agent-disagreement'
    )
    return data
  } catch {
    return mockAgentDisagreement
  }
}

export async function getCalibrationData(): Promise<CalibrationPoint[]> {
  try {
    const { data } = await apiClient.get<CalibrationPoint[]>('/analytics/calibration')
    return data
  } catch {
    return mockCalibrationData
  }
}

export async function getCaseVolume(days?: number): Promise<CaseVolumePoint[]> {
  try {
    const { data } = await apiClient.get<CaseVolumePoint[]>('/analytics/case-volume', {
      params: days ? { days } : undefined,
    })
    return data
  } catch {
    return mockCaseVolume
  }
}

export async function getTopConditions(month?: string): Promise<TopCondition[]> {
  try {
    const { data } = await apiClient.get<TopCondition[]>('/analytics/top-conditions', {
      params: month ? { month } : undefined,
    })
    return data
  } catch {
    return mockTopConditions
  }
}
