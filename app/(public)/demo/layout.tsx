import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Interactive Demo',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
