import { create } from 'zustand'
import type { Patient } from '@/types/patient'

interface PatientState {
  activePatientId: string | null
  setActivePatientId: (id: string | null) => void
  activePatient: Patient | null
  setActivePatient: (patient: Patient | null) => void
}

export const usePatientStore = create<PatientState>((set) => ({
  activePatientId: null,
  setActivePatientId: (id) => set({ activePatientId: id }),
  activePatient: null,
  setActivePatient: (patient) =>
    set({ activePatient: patient, activePatientId: patient?.id ?? null }),
}))
