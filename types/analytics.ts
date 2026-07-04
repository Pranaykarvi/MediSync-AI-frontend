export interface DiagnosticAccuracyPoint {
  date: string
  accuracy: number
  totalCases: number
  correctDiagnoses: number
}

export interface AgentDisagreementData {
  department: string
  disagreementRate: number
  totalCases: number
}

export interface CalibrationPoint {
  predictedConfidence: number
  actualAccuracy: number
  count: number
}

export interface CaseVolumePoint {
  date: string
  hour: number
  count: number
}

export interface TopCondition {
  conditionName: string
  icdCode: string
  count: number
  percentage: number
}
