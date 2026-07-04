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
  high: 'bg-success/15 text-success border-success/30',
  medium: 'bg-warning/15 text-warning border-warning/30',
  low: 'bg-text-muted/15 text-text-muted border-border',
}

const SOURCE_STYLES: Record<EvidenceItem['sourceType'], string> = {
  lab: 'text-agent-lab',
  literature: 'text-agent-nlp',
  guideline: 'text-primary',
  vitals: 'text-accent',
  history: 'text-agent-temporal',
  imaging: 'text-agent-imaging',
}

export function EvidenceTrail({ items, className }: EvidenceTrailProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  if (items.length === 0) {
    return (
      <p className="text-sm text-text-muted py-4 text-center">No evidence items recorded.</p>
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
            className="rounded-card border border-border bg-bg-elevated overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : index)}
              aria-expanded={isOpen}
              aria-label={`Evidence from ${item.source}`}
              className="flex w-full items-center gap-3 p-3 text-left hover:bg-bg-surface/40 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-0.5">
                  <span className={cn('text-sm font-medium', SOURCE_STYLES[item.sourceType])}>
                    {item.source}
                  </span>
                  <span
                    className={cn(
                      'rounded-compact border px-1.5 py-0.5 text-xs capitalize',
                      QUALITY_STYLES[item.qualityLevel]
                    )}
                  >
                    {item.qualityLevel}
                  </span>
                  <span className="text-xs text-text-muted capitalize">{item.sourceType}</span>
                </div>
                {!isOpen && (
                  <p className="text-sm text-text-secondary truncate">{item.excerpt}</p>
                )}
              </div>
              {isOpen ? (
                <ChevronUp className="h-4 w-4 text-text-muted shrink-0" aria-hidden />
              ) : (
                <ChevronDown className="h-4 w-4 text-text-muted shrink-0" aria-hidden />
              )}
            </button>
            {isOpen && (
              <div className="border-t border-border px-3 pb-3 pt-2">
                <p className="text-sm text-text-secondary leading-relaxed">{item.excerpt}</p>
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 mt-2 text-xs text-primary hover:underline"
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
