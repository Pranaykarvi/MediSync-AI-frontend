import { format, formatDistanceToNow, parseISO } from 'date-fns'
import type { AgentId } from '@/types/agent'

/**
 * Format an ISO date string using a date-fns format pattern.
 * Defaults to "MMM d, yyyy" (e.g. "Jul 4, 2026").
 */
export function formatDate(dateString: string, formatStr: string = 'MMM d, yyyy'): string {
  return format(parseISO(dateString), formatStr)
}

/**
 * Return a human-readable relative time string (e.g. "2 hours ago").
 */
export function formatRelativeTime(dateString: string): string {
  return formatDistanceToNow(parseISO(dateString), { addSuffix: true })
}

/**
 * Format a 0–1 confidence value as a percentage string with one decimal place
 * (e.g. 0.873 → "87.3%").
 */
export function formatConfidence(value: number): string {
  return `${(value * 100).toFixed(1)}%`
}

/**
 * Format a duration in milliseconds.
 * Values >= 1000 ms are shown in seconds with one decimal (e.g. "1.2s").
 * Values < 1000 ms are shown as whole milliseconds (e.g. "45ms").
 */
export function formatDuration(ms: number): string {
  if (ms >= 1000) {
    return `${(ms / 1000).toFixed(1)}s`
  }
  return `${Math.round(ms)}ms`
}

/**
 * Return the CSS custom-property name for a triage level colour.
 * Consumers use this as `var(<returned-value>)` in inline styles,
 * or pair it with a Tailwind arbitrary value.
 */
export function getTriageColor(level: 'green' | 'yellow' | 'orange' | 'red'): string {
  const map: Record<typeof level, string> = {
    green: '--color-triage-green',
    yellow: '--color-triage-yellow',
    orange: '--color-triage-orange',
    red: '--color-triage-red',
  }
  return map[level]
}

/**
 * Return a hex colour associated with each AI agent.
 * These colours are used consistently across charts, badges, and timeline views.
 */
export function getAgentColor(agentId: AgentId): string {
  const map: Record<AgentId, string> = {
    nlp: '#6366f1',           // indigo  – language processing
    hypothesis: '#8b5cf6',    // violet  – hypothesis generation
    lab: '#0ea5e9',           // sky     – lab interpretation
    drug: '#f59e0b',          // amber   – drug safety
    temporal: '#14b8a6',      // teal    – temporal reasoning
    evidence: '#10b981',      // emerald – evidence retrieval
    imaging: '#ec4899',       // pink    – imaging analysis
    epidemiological: '#f97316', // orange – population / epi data
  }
  return map[agentId]
}
