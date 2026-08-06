'use client'

import { AGENT_LIST, BORDER, ELEVATED, EMERALD, INTER, MONO, SURFACE, TEXT_MUTED, TEXT_PRIMARY, TEXT_SECONDARY } from './tokens'

const CASES = [
  {
    name: 'Mohammad Salim, 67M',
    complaint: 'Chest pain, SpO₂ 82%',
    status: 'Analyzing',
    statusBg: 'rgba(245,158,11,0.14)',
    statusColor: '#F59E0B',
  },
  {
    name: 'Priya Sharma, 34F',
    complaint: 'Fever 3 weeks, weight loss',
    status: 'Complete',
    statusBg: 'rgba(16,185,129,0.14)',
    statusColor: '#10B981',
  },
  {
    name: 'Rajesh Kumar, 52M',
    complaint: 'URTI, productive cough',
    status: 'Pending',
    statusBg: 'rgba(148,163,184,0.12)',
    statusColor: '#94A3B8',
  },
]

const DIFFERENTIAL = [
  { rank: 1, name: 'Possible NSTEMI', conf: 91, color: '#3B82F6' },
  { rank: 2, name: 'Aortic Dissection', conf: 42, color: '#F59E0B' },
  { rank: 3, name: 'Pulm. Embolism', conf: 28, color: '#94A3B8' },
]

function RunningDots() {
  return (
    <span style={{ color: TEXT_MUTED, fontSize: 10, letterSpacing: 2 }}>
      {[0, 1, 2].map((i) => (
        <span key={i} className="landing-run-dot" style={{ animationDelay: `${i * 0.2}s` }}>
          ●
        </span>
      ))}
    </span>
  )
}

export function HeroDashboard() {
  return (
    <div
      style={{
        maxWidth: 940,
        width: '100%',
        marginInline: 'auto',
        background: SURFACE,
        border: `1px solid ${BORDER}`,
        borderRadius: 16,
        boxShadow:
          '0 0 0 1px rgba(59,130,246,0.12), 0 0 80px rgba(99,102,241,0.18), 0 40px 100px rgba(0,0,0,0.55)',
        overflow: 'hidden',
        textAlign: 'left',
        fontFamily: INTER,
      }}
    >
      {/* App header bar */}
      <div
        style={{
          height: 44,
          background: ELEVATED,
          borderBottom: `1px solid ${BORDER}`,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '0 16px',
        }}
      >
        <span style={{ display: 'inline-flex', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#FF5F57' }} />
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#FFBD2E' }} />
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#28C840' }} />
        </span>
        <span style={{ fontFamily: MONO, fontSize: 11, color: TEXT_MUTED, marginLeft: 12 }}>
          medisync://case-workspace
        </span>
        <span
          style={{
            marginLeft: 'auto',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontFamily: MONO,
            fontSize: 11,
            color: EMERALD,
          }}
        >
          <span
            className="landing-pulse-dot"
            style={{ width: 6, height: 6, background: EMERALD }}
          />
          LIVE
        </span>
      </div>

      {/* App body */}
      <div style={{ display: 'flex' }}>
        {/* Sidebar */}
        <div
          className="landing-dash-sidebar"
          style={{
            width: 224,
            flexShrink: 0,
            background: 'rgba(10,15,30,0.5)',
            borderRight: `1px solid ${BORDER}`,
            padding: 16,
          }}
        >
          <div className="landing-label" style={{ fontSize: 10, marginBottom: 12 }}>
            Active Cases
          </div>
          {CASES.map((c) => (
            <div
              key={c.name}
              style={{
                background: SURFACE,
                border: `1px solid ${BORDER}`,
                borderRadius: 10,
                padding: 12,
                marginBottom: 8,
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 600, color: TEXT_PRIMARY }}>{c.name}</div>
              <div style={{ fontSize: 11, color: TEXT_MUTED, marginTop: 2 }}>{c.complaint}</div>
              <span
                style={{
                  display: 'inline-block',
                  fontSize: 10,
                  fontWeight: 600,
                  borderRadius: 100,
                  padding: '2px 8px',
                  marginTop: 6,
                  background: c.statusBg,
                  color: c.statusColor,
                }}
              >
                {c.status}
              </span>
            </div>
          ))}
        </div>

        {/* Right panel */}
        <div style={{ flex: 1, padding: 20, minWidth: 0 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              flexWrap: 'wrap',
              marginBottom: 16,
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY }}>
              Differential Diagnosis
            </span>
            <span style={{ fontSize: 12, color: TEXT_MUTED }}>
              Mohammad Salim, 67M · Chest pain, SpO₂ 82%
            </span>
          </div>

          {/* Agent pipeline */}
          <div style={{ marginBottom: 20 }}>
            <div className="landing-label" style={{ fontSize: 10, marginBottom: 8 }}>
              8 Agents Running
            </div>
            <div
              className="landing-dash-agents"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                columnGap: 20,
              }}
            >
              {AGENT_LIST.map((agent) => (
                <div
                  key={agent.name}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 0' }}
                >
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: agent.color,
                      boxShadow: `0 0 6px ${agent.color}`,
                      flexShrink: 0,
                    }}
                  />
                  <span style={{ fontSize: 11, fontWeight: 500, color: TEXT_SECONDARY }}>
                    {agent.name}
                  </span>
                  <span style={{ marginLeft: 'auto' }}>
                    {agent.time ? (
                      <span
                        style={{
                          fontFamily: MONO,
                          fontSize: 10,
                          fontWeight: 500,
                          color: EMERALD,
                        }}
                      >
                        ✓ {agent.time}
                      </span>
                    ) : (
                      <RunningDots />
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ height: 1, background: BORDER, marginBottom: 16 }} />

          {/* Differential */}
          <div className="landing-label" style={{ fontSize: 10, marginBottom: 12 }}>
            Differential Diagnosis
          </div>
          {DIFFERENTIAL.map((dx) => (
            <div
              key={dx.rank}
              style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}
            >
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 14,
                  fontWeight: 700,
                  color: dx.color,
                  width: 20,
                }}
              >
                {dx.rank}
              </span>
              <span style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, flex: 1 }}>
                {dx.name}
              </span>
              <span
                style={{
                  width: 128,
                  height: 6,
                  background: 'rgba(255,255,255,0.07)',
                  borderRadius: 100,
                  flexShrink: 0,
                }}
              >
                <span
                  style={{
                    display: 'block',
                    width: `${dx.conf}%`,
                    height: '100%',
                    background: `linear-gradient(90deg, ${dx.color}66, ${dx.color})`,
                    boxShadow: `0 0 8px ${dx.color}80`,
                    borderRadius: 100,
                  }}
                />
              </span>
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 12,
                  fontWeight: 700,
                  color: dx.color,
                  width: 36,
                  textAlign: 'right',
                }}
              >
                {dx.conf}%
              </span>
            </div>
          ))}

          {/* Bottom row */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              flexWrap: 'wrap',
              marginTop: 12,
            }}
          >
            <span style={{ fontSize: 11, color: TEXT_MUTED }}>
              ICD-11 coded · PubMed cited · Zero hallucination
            </span>
            <span>
              <span style={{ fontFamily: MONO, fontSize: 16, fontWeight: 700, color: EMERALD }}>
                87s
              </span>
              <span style={{ fontSize: 11, color: TEXT_MUTED }}> total</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
