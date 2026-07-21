import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'MediSync AI — A living diagnostic organism for Indian medicine',
  description:
    'Eight specialist AI agents work in parallel — reading notes, correlating labs, checking drug interactions, and surfacing a ranked differential in under 90 seconds. ABDM integrated. Works on 2G.',
}

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
