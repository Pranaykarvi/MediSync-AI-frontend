import type { Metadata } from 'next'
import './globals.css'
import { Providers } from '@/components/providers/Providers'

export const metadata: Metadata = {
  title: {
    default: 'MediSync AI — Clinical Intelligence Platform',
    template: '%s | MediSync AI',
  },
  description:
    'Multi-agent AI clinical decision support for healthcare providers across India',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      </head>
      <body className="min-h-screen bg-bg-base font-sans text-text-primary antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
