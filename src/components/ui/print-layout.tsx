import { cn } from '@/lib/utils/cn'

interface PrintLayoutProps {
  children: React.ReactNode
  title?: string
  className?: string
}

/**
 * Wrapper that applies print-optimized styles for case summaries and prescriptions.
 * Hides interactive chrome and uses high-contrast print colors.
 */
export function PrintLayout({ children, title, className }: PrintLayoutProps) {
  return (
    <div className={cn('print-layout min-h-screen bg-background text-foreground', className)}>
      <style>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .print-layout {
            background: white !important;
            color: black !important;
            padding: 0 !important;
          }
          .print-layout * {
            color: black !important;
            border-color: #ccc !important;
            background: transparent !important;
            box-shadow: none !important;
          }
          .no-print {
            display: none !important;
          }
          .print-only {
            display: block !important;
          }
        }
        .print-only {
          display: none;
        }
      `}</style>
      {title && (
        <header className="mb-6 border-b border-border-primary pb-4">
          <p className="text-xs text-tertiary uppercase tracking-wider">MediSync AI</p>
          <h1 className="font-display text-2xl font-semibold mt-1">{title}</h1>
        </header>
      )}
      {children}
    </div>
  )
}
