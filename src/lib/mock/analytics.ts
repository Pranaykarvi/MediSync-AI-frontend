import type {
  AccuracyDataPoint,
  AgentDisagreementDataPoint,
  AnalyticsSummary,
  CalibrationDataPoint,
  CaseVolumeDataPoint,
  ConditionPrevalenceDataPoint,
} from '@/types/analytics'

/** 30-day diagnostic accuracy trend (June 5 – July 4, 2026) */
export const mockAccuracyData: AccuracyDataPoint[] = [
  { date: '2026-06-05', top1Accuracy: 0.74, top3Accuracy: 0.89, caseCount: 42 },
  { date: '2026-06-06', top1Accuracy: 0.71, top3Accuracy: 0.87, caseCount: 38 },
  { date: '2026-06-07', top1Accuracy: 0.76, top3Accuracy: 0.90, caseCount: 51 },
  { date: '2026-06-08', top1Accuracy: 0.78, top3Accuracy: 0.91, caseCount: 58 },
  { date: '2026-06-09', top1Accuracy: 0.77, top3Accuracy: 0.90, caseCount: 55 },
  { date: '2026-06-10', top1Accuracy: 0.80, top3Accuracy: 0.92, caseCount: 63 },
  { date: '2026-06-11', top1Accuracy: 0.79, top3Accuracy: 0.91, caseCount: 49 },
  { date: '2026-06-12', top1Accuracy: 0.82, top3Accuracy: 0.93, caseCount: 67 },
  { date: '2026-06-13', top1Accuracy: 0.81, top3Accuracy: 0.92, caseCount: 44 },
  { date: '2026-06-14', top1Accuracy: 0.83, top3Accuracy: 0.94, caseCount: 72 },
  { date: '2026-06-15', top1Accuracy: 0.82, top3Accuracy: 0.93, caseCount: 61 },
  { date: '2026-06-16', top1Accuracy: 0.84, top3Accuracy: 0.94, caseCount: 69 },
  { date: '2026-06-17', top1Accuracy: 0.83, top3Accuracy: 0.93, caseCount: 57 },
  { date: '2026-06-18', top1Accuracy: 0.85, top3Accuracy: 0.95, caseCount: 74 },
  { date: '2026-06-19', top1Accuracy: 0.84, top3Accuracy: 0.94, caseCount: 66 },
  { date: '2026-06-20', top1Accuracy: 0.86, top3Accuracy: 0.95, caseCount: 78 },
  { date: '2026-06-21', top1Accuracy: 0.85, top3Accuracy: 0.94, caseCount: 52 },
  { date: '2026-06-22', top1Accuracy: 0.87, top3Accuracy: 0.96, caseCount: 81 },
  { date: '2026-06-23', top1Accuracy: 0.86, top3Accuracy: 0.95, caseCount: 73 },
  { date: '2026-06-24', top1Accuracy: 0.88, top3Accuracy: 0.96, caseCount: 85 },
  { date: '2026-06-25', top1Accuracy: 0.87, top3Accuracy: 0.95, caseCount: 70 },
  { date: '2026-06-26', top1Accuracy: 0.89, top3Accuracy: 0.97, caseCount: 88 },
  { date: '2026-06-27', top1Accuracy: 0.88, top3Accuracy: 0.96, caseCount: 76 },
  { date: '2026-06-28', top1Accuracy: 0.87, top3Accuracy: 0.95, caseCount: 48 },
  { date: '2026-06-29', top1Accuracy: 0.88, top3Accuracy: 0.96, caseCount: 54 },
  { date: '2026-06-30', top1Accuracy: 0.90, top3Accuracy: 0.97, caseCount: 91 },
  { date: '2026-07-01', top1Accuracy: 0.89, top3Accuracy: 0.96, caseCount: 83 },
  { date: '2026-07-02', top1Accuracy: 0.91, top3Accuracy: 0.97, caseCount: 94 },
  { date: '2026-07-03', top1Accuracy: 0.90, top3Accuracy: 0.97, caseCount: 87 },
  { date: '2026-07-04', top1Accuracy: 0.92, top3Accuracy: 0.98, caseCount: 96 },
]

/** 10-point confidence calibration curve */
export const mockCalibrationData: CalibrationDataPoint[] = [
  { predictedConfidence: 0.10, actualAccuracy: 0.11, sampleSize: 52 },
  { predictedConfidence: 0.20, actualAccuracy: 0.19, sampleSize: 78 },
  { predictedConfidence: 0.30, actualAccuracy: 0.31, sampleSize: 104 },
  { predictedConfidence: 0.40, actualAccuracy: 0.38, sampleSize: 131 },
  { predictedConfidence: 0.50, actualAccuracy: 0.49, sampleSize: 158 },
  { predictedConfidence: 0.60, actualAccuracy: 0.58, sampleSize: 142 },
  { predictedConfidence: 0.70, actualAccuracy: 0.68, sampleSize: 176 },
  { predictedConfidence: 0.80, actualAccuracy: 0.77, sampleSize: 189 },
  { predictedConfidence: 0.90, actualAccuracy: 0.86, sampleSize: 134 },
  { predictedConfidence: 1.00, actualAccuracy: 0.94, sampleSize: 71 },
]

/** Inter-agent disagreement across 6 departments */
export const mockAgentDisagreementData: AgentDisagreementDataPoint[] = [
  { department: 'Internal Medicine', disagreementRate: 0.16, totalCases: 412 },
  { department: 'Pulmonology', disagreementRate: 0.13, totalCases: 187 },
  { department: 'Obstetrics & Gynaecology', disagreementRate: 0.19, totalCases: 156 },
  { department: 'Emergency Medicine', disagreementRate: 0.22, totalCases: 298 },
  { department: 'Infectious Disease', disagreementRate: 0.14, totalCases: 224 },
  { department: 'Oncology', disagreementRate: 0.21, totalCases: 89 },
]

const heatmapBase: Record<number, number> = {
  0: 2, 1: 1, 2: 1, 3: 1, 4: 2, 5: 4, 6: 8,
  7: 14, 8: 22, 9: 28, 10: 31, 11: 29, 12: 24,
  13: 26, 14: 27, 15: 25, 16: 30, 17: 28, 18: 20,
  19: 15, 20: 11, 21: 8, 22: 5, 23: 3,
}

const volumeDates = [
  '2026-06-28', '2026-06-29', '2026-06-30', '2026-07-01', '2026-07-02', '2026-07-03', '2026-07-04',
]
const weekendFlags = [false, true, false, false, false, false, true]

/** 7-day × 24-hour case volume heatmap */
export const mockCaseVolumeData: CaseVolumeDataPoint[] = volumeDates.flatMap((date, dayIdx) =>
  Array.from({ length: 24 }, (_, hour) => {
    const base = heatmapBase[hour] ?? 2
    const weekendFactor = weekendFlags[dayIdx] ? 0.55 : 1
    const hourJitter = (hour + dayIdx) % 5
    return {
      date,
      hour,
      count: Math.max(0, Math.round(base * weekendFactor + hourJitter - 2)),
    }
  })
)

/** Top 10 conditions by prevalence (July 2026) */
export const mockConditionPrevalence: ConditionPrevalenceDataPoint[] = [
  { condition: 'Dengue fever', count: 287, percentage: 18.6 },
  { condition: 'Type 2 Diabetes Mellitus', count: 231, percentage: 15.0 },
  { condition: 'Essential hypertension', count: 198, percentage: 12.8 },
  { condition: 'Plasmodium falciparum malaria', count: 156, percentage: 10.1 },
  { condition: 'Chronic obstructive pulmonary disease', count: 124, percentage: 8.0 },
  { condition: 'Pulmonary tuberculosis', count: 112, percentage: 7.3 },
  { condition: 'Migraine without aura', count: 98, percentage: 6.4 },
  { condition: 'Pre-eclampsia', count: 76, percentage: 4.9 },
  { condition: 'Community-acquired pneumonia', count: 68, percentage: 4.4 },
  { condition: 'Hodgkin lymphoma (suspected)', count: 42, percentage: 2.7 },
]

export const mockAnalyticsSummary: AnalyticsSummary = {
  totalCasesThisMonth: 1542,
  avgConfidenceScore: 0.84,
  top1AccuracyThisMonth: 0.89,
  doctorOverrideRate: 0.12,
  criticalAlertsToday: 7,
  pipelineAvgDurationMs: 18420,
}

/** @deprecated Legacy API alias — use mockAccuracyData */
export const mockDiagnosticAccuracy = mockAccuracyData

/** @deprecated Legacy API alias — use mockAgentDisagreementData */
export const mockAgentDisagreement = mockAgentDisagreementData

/** @deprecated Legacy API alias — use mockCaseVolumeData */
export const mockCaseVolume = mockCaseVolumeData

/** @deprecated Legacy API alias — use mockConditionPrevalence */
export const mockTopConditions = mockConditionPrevalence.map((c) => ({
  conditionName: c.condition,
  icdCode: '',
  count: c.count,
  percentage: c.percentage,
}))
