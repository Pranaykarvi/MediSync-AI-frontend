export const MONO = "var(--font-jetbrains-mono), 'JetBrains Mono', monospace"
export const INTER = "var(--font-inter), Inter, sans-serif"

export const BG = '#0A0F1E'
export const SURFACE = '#0F1629'
export const ELEVATED = '#141C35'
export const BORDER = 'rgba(255,255,255,0.08)'

export const TEXT_PRIMARY = '#F1F5F9'
export const TEXT_SECONDARY = '#94A3B8'
export const TEXT_MUTED = '#64748B'

export const BLUE = '#3B82F6'
export const CYAN = '#06B6D4'
export const VIOLET = '#8B5CF6'
export const PINK = '#EC4899'
export const AMBER = '#F59E0B'
export const EMERALD = '#10B981'
export const ORANGE = '#F97316'
export const INDIGO = '#6366F1'

export interface AgentInfo {
  name: string
  color: string
  rgb: string
  time: string | null
}

/* The eight specialist agents — same identity colors as the core app */
export const AGENT_LIST: AgentInfo[] = [
  { name: 'Clinical NLP', color: '#8B5CF6', rgb: '139,92,246', time: '0.8s' },
  { name: 'Hypothesis Gen', color: '#3B82F6', rgb: '59,130,246', time: '1.4s' },
  { name: 'Lab Correlation', color: '#06B6D4', rgb: '6,182,212', time: '0.6s' },
  { name: 'Drug Safety', color: '#F59E0B', rgb: '245,158,11', time: '0.4s' },
  { name: 'Temporal History', color: '#10B981', rgb: '16,185,129', time: '0.5s' },
  { name: 'Evidence Retrieval', color: '#EC4899', rgb: '236,72,153', time: null },
  { name: 'Imaging Analysis', color: '#F97316', rgb: '249,115,22', time: null },
  { name: 'Epidemiological', color: '#6366F1', rgb: '99,102,241', time: null },
]

export const GRADIENT_TEXT = {
  backgroundImage: 'linear-gradient(90deg, #8B5CF6 0%, #3B82F6 35%, #06B6D4 70%, #10B981 100%)',
  WebkitBackgroundClip: 'text' as const,
  backgroundClip: 'text' as const,
  WebkitTextFillColor: 'transparent' as const,
}
