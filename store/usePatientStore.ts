import { create } from 'zustand'
import type { Patient } from '@/types/patient'

interface PatientStore {
  activePatient: Patient | null
  setActivePatient: (p: Patient | null) => void
  clearPatient: () => void
}

export const usePatientStore = create<PatientStore>((set) => ({
  activePatient: null,
  setActivePatient: (p) => set({ activePatient: p }),
  clearPatient: () => set({ activePatient: null }),
}))
