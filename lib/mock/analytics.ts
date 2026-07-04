import type {
  DiagnosticAccuracyPoint,
  AgentDisagreementData,
  CalibrationPoint,
  CaseVolumePoint,
  TopCondition,
} from '@/types/analytics'

// ─── 90-day diagnostic accuracy (April 5 → July 3, 2026) ────────────────────
// Trending upward from ~70% to ~92%, realistic day-to-day variance

export const mockDiagnosticAccuracy: DiagnosticAccuracyPoint[] = [
  { date: '2026-04-05', accuracy: 0.70, totalCases: 34, correctDiagnoses: 24 },
  { date: '2026-04-06', accuracy: 0.72, totalCases: 41, correctDiagnoses: 30 },
  { date: '2026-04-07', accuracy: 0.71, totalCases: 28, correctDiagnoses: 20 },
  { date: '2026-04-08', accuracy: 0.74, totalCases: 46, correctDiagnoses: 34 },
  { date: '2026-04-09', accuracy: 0.73, totalCases: 52, correctDiagnoses: 38 },
  { date: '2026-04-10', accuracy: 0.69, totalCases: 19, correctDiagnoses: 13 },
  { date: '2026-04-11', accuracy: 0.71, totalCases: 22, correctDiagnoses: 16 },
  { date: '2026-04-12', accuracy: 0.75, totalCases: 48, correctDiagnoses: 36 },
  { date: '2026-04-13', accuracy: 0.73, totalCases: 55, correctDiagnoses: 40 },
  { date: '2026-04-14', accuracy: 0.76, totalCases: 59, correctDiagnoses: 45 },
  { date: '2026-04-15', accuracy: 0.74, totalCases: 44, correctDiagnoses: 33 },
  { date: '2026-04-16', accuracy: 0.78, totalCases: 63, correctDiagnoses: 49 },
  { date: '2026-04-17', accuracy: 0.76, totalCases: 38, correctDiagnoses: 29 },
  { date: '2026-04-18', accuracy: 0.72, totalCases: 17, correctDiagnoses: 12 },
  { date: '2026-04-19', accuracy: 0.75, totalCases: 20, correctDiagnoses: 15 },
  { date: '2026-04-20', accuracy: 0.79, totalCases: 66, correctDiagnoses: 52 },
  { date: '2026-04-21', accuracy: 0.77, totalCases: 61, correctDiagnoses: 47 },
  { date: '2026-04-22', accuracy: 0.80, totalCases: 70, correctDiagnoses: 56 },
  { date: '2026-04-23', accuracy: 0.78, totalCases: 54, correctDiagnoses: 42 },
  { date: '2026-04-24', accuracy: 0.81, totalCases: 74, correctDiagnoses: 60 },
  { date: '2026-04-25', accuracy: 0.79, totalCases: 43, correctDiagnoses: 34 },
  { date: '2026-04-26', accuracy: 0.76, totalCases: 16, correctDiagnoses: 12 },
  { date: '2026-04-27', accuracy: 0.78, totalCases: 21, correctDiagnoses: 16 },
  { date: '2026-04-28', accuracy: 0.82, totalCases: 77, correctDiagnoses: 63 },
  { date: '2026-04-29', accuracy: 0.80, totalCases: 68, correctDiagnoses: 54 },
  { date: '2026-04-30', accuracy: 0.83, totalCases: 79, correctDiagnoses: 66 },
  { date: '2026-05-01', accuracy: 0.81, totalCases: 72, correctDiagnoses: 58 },
  { date: '2026-05-02', accuracy: 0.84, totalCases: 81, correctDiagnoses: 68 },
  { date: '2026-05-03', accuracy: 0.82, totalCases: 56, correctDiagnoses: 46 },
  { date: '2026-05-04', accuracy: 0.79, totalCases: 24, correctDiagnoses: 19 },
  { date: '2026-05-05', accuracy: 0.81, totalCases: 27, correctDiagnoses: 22 },
  { date: '2026-05-06', accuracy: 0.85, totalCases: 83, correctDiagnoses: 71 },
  { date: '2026-05-07', accuracy: 0.83, totalCases: 76, correctDiagnoses: 63 },
  { date: '2026-05-08', accuracy: 0.86, totalCases: 88, correctDiagnoses: 76 },
  { date: '2026-05-09', accuracy: 0.84, totalCases: 80, correctDiagnoses: 67 },
  { date: '2026-05-10', accuracy: 0.87, totalCases: 91, correctDiagnoses: 79 },
  { date: '2026-05-11', accuracy: 0.85, totalCases: 62, correctDiagnoses: 53 },
  { date: '2026-05-12', accuracy: 0.82, totalCases: 28, correctDiagnoses: 23 },
  { date: '2026-05-13', accuracy: 0.84, totalCases: 31, correctDiagnoses: 26 },
  { date: '2026-05-14', accuracy: 0.88, totalCases: 94, correctDiagnoses: 83 },
  { date: '2026-05-15', accuracy: 0.86, totalCases: 87, correctDiagnoses: 75 },
  { date: '2026-05-16', accuracy: 0.87, totalCases: 90, correctDiagnoses: 78 },
  { date: '2026-05-17', accuracy: 0.85, totalCases: 82, correctDiagnoses: 70 },
  { date: '2026-05-18', accuracy: 0.88, totalCases: 96, correctDiagnoses: 85 },
  { date: '2026-05-19', accuracy: 0.86, totalCases: 71, correctDiagnoses: 61 },
  { date: '2026-05-20', accuracy: 0.83, totalCases: 29, correctDiagnoses: 24 },
  { date: '2026-05-21', accuracy: 0.85, totalCases: 33, correctDiagnoses: 28 },
  { date: '2026-05-22', accuracy: 0.89, totalCases: 98, correctDiagnoses: 87 },
  { date: '2026-05-23', accuracy: 0.87, totalCases: 92, correctDiagnoses: 80 },
  { date: '2026-05-24', accuracy: 0.90, totalCases: 102, correctDiagnoses: 92 },
  { date: '2026-05-25', accuracy: 0.88, totalCases: 89, correctDiagnoses: 78 },
  { date: '2026-05-26', accuracy: 0.91, totalCases: 107, correctDiagnoses: 97 },
  { date: '2026-05-27', accuracy: 0.89, totalCases: 74, correctDiagnoses: 66 },
  { date: '2026-05-28', accuracy: 0.86, totalCases: 31, correctDiagnoses: 27 },
  { date: '2026-05-29', accuracy: 0.88, totalCases: 35, correctDiagnoses: 31 },
  { date: '2026-05-30', accuracy: 0.90, totalCases: 103, correctDiagnoses: 93 },
  { date: '2026-05-31', accuracy: 0.89, totalCases: 96, correctDiagnoses: 85 },
  { date: '2026-06-01', accuracy: 0.91, totalCases: 110, correctDiagnoses: 100 },
  { date: '2026-06-02', accuracy: 0.89, totalCases: 97, correctDiagnoses: 86 },
  { date: '2026-06-03', accuracy: 0.92, totalCases: 114, correctDiagnoses: 105 },
  { date: '2026-06-04', accuracy: 0.90, totalCases: 81, correctDiagnoses: 73 },
  { date: '2026-06-05', accuracy: 0.87, totalCases: 34, correctDiagnoses: 30 },
  { date: '2026-06-06', accuracy: 0.89, totalCases: 38, correctDiagnoses: 34 },
  { date: '2026-06-07', accuracy: 0.91, totalCases: 108, correctDiagnoses: 98 },
  { date: '2026-06-08', accuracy: 0.90, totalCases: 101, correctDiagnoses: 91 },
  { date: '2026-06-09', accuracy: 0.92, totalCases: 115, correctDiagnoses: 106 },
  { date: '2026-06-10', accuracy: 0.91, totalCases: 104, correctDiagnoses: 95 },
  { date: '2026-06-11', accuracy: 0.90, totalCases: 93, correctDiagnoses: 84 },
  { date: '2026-06-12', accuracy: 0.88, totalCases: 36, correctDiagnoses: 32 },
  { date: '2026-06-13', accuracy: 0.90, totalCases: 41, correctDiagnoses: 37 },
  { date: '2026-06-14', accuracy: 0.91, totalCases: 109, correctDiagnoses: 99 },
  { date: '2026-06-15', accuracy: 0.89, totalCases: 99, correctDiagnoses: 88 },
  { date: '2026-06-16', accuracy: 0.92, totalCases: 118, correctDiagnoses: 109 },
  { date: '2026-06-17', accuracy: 0.90, totalCases: 106, correctDiagnoses: 95 },
  { date: '2026-06-18', accuracy: 0.91, totalCases: 111, correctDiagnoses: 101 },
  { date: '2026-06-19', accuracy: 0.89, totalCases: 84, correctDiagnoses: 75 },
  { date: '2026-06-20', accuracy: 0.87, totalCases: 37, correctDiagnoses: 32 },
  { date: '2026-06-21', accuracy: 0.89, totalCases: 43, correctDiagnoses: 38 },
  { date: '2026-06-22', accuracy: 0.91, totalCases: 113, correctDiagnoses: 103 },
  { date: '2026-06-23', accuracy: 0.90, totalCases: 105, correctDiagnoses: 95 },
  { date: '2026-06-24', accuracy: 0.92, totalCases: 119, correctDiagnoses: 110 },
  { date: '2026-06-25', accuracy: 0.91, totalCases: 108, correctDiagnoses: 98 },
  { date: '2026-06-26', accuracy: 0.92, totalCases: 122, correctDiagnoses: 112 },
  { date: '2026-06-27', accuracy: 0.90, totalCases: 87, correctDiagnoses: 78 },
  { date: '2026-06-28', accuracy: 0.88, totalCases: 39, correctDiagnoses: 34 },
  { date: '2026-06-29', accuracy: 0.90, totalCases: 45, correctDiagnoses: 41 },
  { date: '2026-06-30', accuracy: 0.91, totalCases: 116, correctDiagnoses: 106 },
  { date: '2026-07-01', accuracy: 0.92, totalCases: 121, correctDiagnoses: 111 },
  { date: '2026-07-02', accuracy: 0.91, totalCases: 112, correctDiagnoses: 102 },
  { date: '2026-07-03', accuracy: 0.92, totalCases: 118, correctDiagnoses: 109 },
]

// ─── Agent disagreement by department (8 departments) ───────────────────────

export const mockAgentDisagreement: AgentDisagreementData[] = [
  { department: 'Cardiology', disagreementRate: 0.09, totalCases: 312 },
  { department: 'Internal Medicine', disagreementRate: 0.17, totalCases: 687 },
  { department: 'Pulmonology', disagreementRate: 0.13, totalCases: 241 },
  { department: 'Neurology', disagreementRate: 0.22, totalCases: 189 },
  { department: 'Emergency', disagreementRate: 0.20, totalCases: 534 },
  { department: 'Endocrinology', disagreementRate: 0.08, totalCases: 218 },
  { department: 'Nephrology', disagreementRate: 0.11, totalCases: 147 },
  { department: 'Infectious Disease', disagreementRate: 0.16, totalCases: 293 },
]

// ─── Calibration curve (20 points) ───────────────────────────────────────────
// Well-calibrated model: predicted ≈ actual with slight overconfidence at high end

export const mockCalibrationData: CalibrationPoint[] = [
  { predictedConfidence: 0.05, actualAccuracy: 0.06, count: 23 },
  { predictedConfidence: 0.10, actualAccuracy: 0.11, count: 48 },
  { predictedConfidence: 0.15, actualAccuracy: 0.14, count: 67 },
  { predictedConfidence: 0.20, actualAccuracy: 0.19, count: 89 },
  { predictedConfidence: 0.25, actualAccuracy: 0.24, count: 112 },
  { predictedConfidence: 0.30, actualAccuracy: 0.30, count: 134 },
  { predictedConfidence: 0.35, actualAccuracy: 0.33, count: 156 },
  { predictedConfidence: 0.40, actualAccuracy: 0.39, count: 178 },
  { predictedConfidence: 0.45, actualAccuracy: 0.44, count: 201 },
  { predictedConfidence: 0.50, actualAccuracy: 0.50, count: 234 },
  { predictedConfidence: 0.55, actualAccuracy: 0.54, count: 219 },
  { predictedConfidence: 0.60, actualAccuracy: 0.59, count: 267 },
  { predictedConfidence: 0.65, actualAccuracy: 0.63, count: 243 },
  { predictedConfidence: 0.70, actualAccuracy: 0.69, count: 289 },
  { predictedConfidence: 0.75, actualAccuracy: 0.74, count: 312 },
  { predictedConfidence: 0.80, actualAccuracy: 0.78, count: 278 },
  { predictedConfidence: 0.85, actualAccuracy: 0.83, count: 234 },
  { predictedConfidence: 0.90, actualAccuracy: 0.88, count: 187 },
  { predictedConfidence: 0.95, actualAccuracy: 0.92, count: 143 },
  { predictedConfidence: 1.00, actualAccuracy: 0.96, count: 67 },
]

// ─── Case volume heatmap (7 days × 24 hours) ─────────────────────────────────
// Realistic patterns: peak 9–11 AM and 4–6 PM, low overnight, lower weekends

const heatmapBase: Record<number, number> = {
  0: 2, 1: 1, 2: 1, 3: 1, 4: 2, 5: 4, 6: 8,
  7: 14, 8: 22, 9: 28, 10: 31, 11: 29, 12: 24,
  13: 26, 14: 27, 15: 25, 16: 30, 17: 28, 18: 20,
  19: 15, 20: 11, 21: 8, 22: 5, 23: 3,
}
const weekendMultiplier = 0.55
const dates = ['2026-06-28', '2026-06-29', '2026-06-30', '2026-07-01', '2026-07-02', '2026-07-03', '2026-07-04']
const isWeekend = [false, true, false, false, false, false, true] // Sat, Sun pattern offset

export const mockCaseVolume: CaseVolumePoint[] = dates.flatMap((date, dayIdx) =>
  Array.from({ length: 24 }, (_, hour) => ({
    date,
    hour,
    count: Math.round(
      (heatmapBase[hour] ?? 2) * (isWeekend[dayIdx] ? weekendMultiplier : 1) +
        Math.random() * 4 - 2
    ),
  }))
)

// ─── Top 10 conditions this month (Indian disease burden, July 2026) ─────────

export const mockTopConditions: TopCondition[] = [
  { conditionName: 'Dengue fever', icdCode: '1D2Z', count: 287, percentage: 19.4 },
  { conditionName: 'Type 2 Diabetes Mellitus (poor control)', icdCode: '5A11', count: 224, percentage: 15.1 },
  { conditionName: 'Essential hypertension', icdCode: 'BA00', count: 181, percentage: 12.2 },
  { conditionName: 'Acute lower respiratory infection', icdCode: 'CA40.00', count: 148, percentage: 10.0 },
  { conditionName: 'Plasmodium falciparum malaria', icdCode: '1F40.0', count: 112, percentage: 7.6 },
  { conditionName: 'Pulmonary tuberculosis', icdCode: 'CA22.0', count: 98, percentage: 6.6 },
  { conditionName: 'Acute gastroenteritis', icdCode: 'DA91.1', count: 87, percentage: 5.9 },
  { conditionName: 'ST-elevation myocardial infarction', icdCode: 'BA80', count: 63, percentage: 4.3 },
  { conditionName: 'Anaemia — iron deficiency', icdCode: '3A00.0', count: 58, percentage: 3.9 },
  { conditionName: 'Chronic kidney disease (diabetic)', icdCode: '5A11.3', count: 44, percentage: 3.0 },
]
