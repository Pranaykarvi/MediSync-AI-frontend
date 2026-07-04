import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Print Case Summary',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
