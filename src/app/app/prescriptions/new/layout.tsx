import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'New Prescription',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
