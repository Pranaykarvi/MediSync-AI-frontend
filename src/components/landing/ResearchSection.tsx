'use client'

import { BORDER, GRADIENT_TEXT, INTER, MONO, SURFACE, TEXT_MUTED, TEXT_PRIMARY, TEXT_SECONDARY } from './tokens'

const STATS = [
  { value: 'r = -0.231', label: 'Correlation: RDS predicts diagnostic error', color: '#8B5CF6' },
  { value: 'p < 0.0001', label: 'Statistical significance', color: '#3B82F6' },
  { value: '27.4%', label: 'Calibration improvement (ECE)', color: '#06B6D4' },
  { value: '+15.8pp', label: 'Debate round lift on hard cases', color: '#10B981' },
]

export function ResearchSection() {
  return (
    <div className="landing-research-cols">
      <div>
        <div className="landing-label" style={{ marginBottom: 12 }}>
          Peer-Reviewed Research
        </div>
        <h2
          style={{
            fontFamily: INTER,
            fontWeight: 800,
            fontSize: 38,
            letterSpacing: '-0.02em',
            color: TEXT_PRIMARY,
          }}
        >
          Every claim <span style={GRADIENT_TEXT}>backed by data.</span>
        </h2>
        <p style={{ fontSize: 16, color: TEXT_SECONDARY, lineHeight: 1.65, marginTop: 12 }}>
          MediSync&apos;s eight-agent pipeline is built on MACS-Dx — a research framework
          evaluated on DDXPlus (N=500, 49 pathologies) with statistically significant results.
        </p>
        <div className="landing-research-stats">
          {STATS.map((stat) => (
            <div
              key={stat.value}
              style={{
                background: SURFACE,
                border: `1px solid ${BORDER}`,
                borderTop: `2px solid ${stat.color}`,
                borderRadius: 12,
                padding: 16,
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  fontFamily: MONO,
                  fontWeight: 700,
                  fontSize: 22,
                  color: stat.color,
                }}
              >
                {stat.value}
              </div>
              <div style={{ fontSize: 12, color: TEXT_MUTED, marginTop: 6 }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          background: SURFACE,
          border: `1px solid ${BORDER}`,
          borderRadius: 16,
          padding: 28,
          boxShadow: '0 0 48px rgba(139,92,246,0.10), 0 16px 40px rgba(0,0,0,0.4)',
        }}
      >
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 16, color: '#8B5CF6' }}>
          MACS-Dx
        </div>
        <p style={{ fontSize: 14, color: TEXT_SECONDARY, lineHeight: 1.6, margin: '6px 0 16px' }}>
          Multi-Agent Clinical Reasoning with a Reasoning Divergence Layer for
          Uncertainty-Aware Differential Diagnosis
        </p>
        <div style={{ fontFamily: MONO, fontSize: 11, color: TEXT_MUTED, marginBottom: 12 }}>
          DDXPLUS · N=500 · 49 PATHOLOGIES
        </div>
        <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#06B6D4' }}>
            Targeting IEEE BHI 2027
          </div>
          <div style={{ fontSize: 12, color: TEXT_MUTED, marginTop: 4 }}>
            Shiva Jyoti · Pranay Kumar Karvi · VIT Chennai
          </div>
        </div>
      </div>
    </div>
  )
}
