import type { Metadata } from 'next'
import './globals.css'
import { Providers } from '@/components/providers/Providers'
import { inter, jetbrainsMono, libreBaskerville, spectral } from '@/lib/fonts'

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
    <html
      lang="en"
      className={`${inter.variable} ${libreBaskerville.variable} ${jetbrainsMono.variable} ${spectral.variable}`}
    >
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
