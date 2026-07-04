import type { Config } from 'tailwindcss'

/**
 * MediSync AI design tokens.
 * Primary token source is `app/globals.css` (@theme for Tailwind v4).
 * This file documents the full token set and is available for tooling.
 */
const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'bg-base': 'var(--color-bg-base)',
        'bg-surface': 'var(--color-bg-surface)',
        'bg-elevated': 'var(--color-bg-elevated)',
        border: 'var(--color-border)',
        'border-muted': 'var(--color-border-muted)',
        primary: {
          DEFAULT: 'var(--color-primary)',
          hover: 'var(--color-primary-hover)',
          glow: 'var(--color-primary-glow)',
        },
        accent: {
          DEFAULT: 'var(--color-accent)',
          muted: 'var(--color-accent-muted)',
        },
        success: 'var(--color-success)',
        warning: 'var(--color-warning)',
        danger: {
          DEFAULT: 'var(--color-danger)',
          muted: 'var(--color-danger-muted)',
        },
        'text-primary': 'var(--color-text-primary)',
        'text-secondary': 'var(--color-text-secondary)',
        'text-muted': 'var(--color-text-muted)',
        'agent-nlp': 'var(--color-agent-nlp)',
        'agent-hypo': 'var(--color-agent-hypo)',
        'agent-lab': 'var(--color-agent-lab)',
        'agent-drug': 'var(--color-agent-drug)',
        'agent-temporal': 'var(--color-agent-temporal)',
        'agent-evidence': 'var(--color-agent-evidence)',
        'agent-imaging': 'var(--color-agent-imaging)',
        'agent-epi': 'var(--color-agent-epi)',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'JetBrains Mono', 'monospace'],
      },
      fontSize: {
        xs: ['11px', { lineHeight: '1.4' }],
        sm: ['13px', { lineHeight: '1.5' }],
        base: ['15px', { lineHeight: '1.5' }],
        lg: ['17px', { lineHeight: '1.4' }],
        xl: ['20px', { lineHeight: '1.3' }],
        '2xl': ['24px', { lineHeight: '1.25' }],
        '3xl': ['30px', { lineHeight: '1.2' }],
      },
      borderRadius: {
        card: '12px',
        compact: '8px',
        modal: '16px',
      },
      maxWidth: {
        content: '1440px',
      },
      width: {
        sidebar: '240px',
        'sidebar-collapsed': '64px',
      },
      boxShadow: {
        elevated:
          '0 0 0 1px rgba(59,130,246,0.05), 0 4px 24px rgba(0,0,0,0.4)',
      },
    },
  },
  plugins: [],
}

export default config
