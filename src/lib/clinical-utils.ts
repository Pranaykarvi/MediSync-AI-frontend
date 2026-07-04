import type { Vitals } from '@/types/case'

/** Normalize Vitals for legacy VitalsGrid component */
export function vitalsToGrid(v: Vitals) {
  return {
    bp_systolic: v.bpSystolic,
    bp_diastolic: v.bpDiastolic,
    heartRate: v.heartRate,
    respiratoryRate: v.respiratoryRate,
    temperature: v.temperatureCelsius,
    spo2: v.spo2,
    weight: v.weightKg,
    height: v.heightCm,
    bmi: v.bmi,
  }
}

export function latestVitals(vitals: Vitals[]): Vitals | undefined {
  if (!vitals.length) return undefined
  return [...vitals].sort(
    (a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
  )[0]
}
