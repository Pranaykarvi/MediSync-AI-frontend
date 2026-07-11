'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import type { EvidenceItem } from '@/types/case'

interface EvidenceTrailProps {
  items: EvidenceItem[]
  className?: string
}

const QUALITY_STYLES: Record<EvidenceItem['qualityLevel'], string> = {
  high: 'bg-background text-success border-success/40',
  medium: 'bg-background text-warning border-warning/40',
  low: 'bg-background text-tertiary border-border-primary',
}

const SOURCE_DOT_COLORS: Record<EvidenceItem['sourceType'], string> = {
  lab: 'var(--agent-lab)',
  literature: 'var(--agent-nlp)',
  guideline: 'var(--foreground)',
  vitals: 'var(--agent-hypothesis)',
  history: 'var(--agent-temporal)',
  imaging: 'var(--agent-imaging)',
}

export function EvidenceTrail({ items, className }: EvidenceTrailProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  if (items.length === 0) {
    return (
      <p className="text-sm text-tertiary py-4 text-center">No evidence items recorded.</p>
    )
  }

  return (
    <div className={cn('space-y-2', className)} role="list" aria-label="Evidence trail">
      {items.map((item, index) => {
        const isOpen = openIndex === index
        return (
          <div
            key={`${item.source}-${index}`}
            role="listitem"
            className="rounded-xl border border-border-primary bg-surface-secondary overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : index)}
              aria-expanded={isOpen}
              aria-label={`Evidence from ${item.source}`}
              className="flex w-full items-center gap-3 p-3 text-left hover:bg-background/40 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-0.5">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: SOURCE_DOT_COLORS[item.sourceType] }}
                    aria-hidden
                  />
                  <span className="text-sm font-medium text-foreground">
                    {item.source}
                  </span>
                  <span
                    className={cn(
                      'rounded-full border px-1.5 py-0.5 text-xs capitalize',
                      QUALITY_STYLES[item.qualityLevel]
                    )}
                  >
                    {item.qualityLevel}
                  </span>
                  <span className="text-xs text-tertiary capitalize">{item.sourceType}</span>
                </div>
                {!isOpen && (
                  <p className="text-sm text-secondary truncate">{item.excerpt}</p>
                )}
              </div>
              {isOpen ? (
                <ChevronUp className="h-4 w-4 text-tertiary shrink-0" aria-hidden />
              ) : (
                <ChevronDown className="h-4 w-4 text-tertiary shrink-0" aria-hidden />
              )}
            </button>
            {isOpen && (
              <div className="border-t border-border-primary px-3 pb-3 pt-2">
                <p className="text-sm text-secondary leading-relaxed">{item.excerpt}</p>
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 mt-2 text-xs text-foreground hover:underline"
                    aria-label={`Open source: ${item.source}`}
                  >
                    View source <ExternalLink className="h-3 w-3" aria-hidden />
                  </a>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
