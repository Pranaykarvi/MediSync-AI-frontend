'use client'

import { useEffect, useRef, useState } from 'react'

const AGENTS_LIST = [
  { id: 'nlp', label: 'Clinical NLP', color: '#8B5CF6', delay: 0 },
  { id: 'hypothesis', label: 'Hypothesis', color: '#3B82F6', delay: 400 },
  { id: 'lab', label: 'Lab Correlation', color: '#06B6D4', delay: 800 },
  { id: 'drug', label: 'Drug Safety', color: '#F59E0B', delay: 1200 },
  { id: 'temporal', label: 'Temporal History', color: '#10B981', delay: 1600 },
  { id: 'evidence', label: 'Evidence', color: '#EC4899', delay: 2000 },
  { id: 'imaging', label: 'Imaging', color: '#F97316', delay: 2400 },
  { id: 'epi', label: 'Epidemiological', color: '#6366F1', delay: 2800 },
]

const DIFFERENTIAL = [
  { name: 'Acute Coronary Syndrome', icd: 'BA80', conf: 0.91, color: '#E0455A' },
  { name: 'Aortic Dissection', icd: 'BA70', conf: 0.42, color: '#F59E0B' },
  { name: 'Pulmonary Embolism', icd: 'BB01', conf: 0.28, color: '#F97316' },
  { name: 'GERD', icd: 'DA22', conf: 0.11, color: '#6E625C' },
]

export function PipelineConsole() {
  const ecgRef = useRef<HTMLCanvasElement>(null)
  const [completedAgents, setCompletedAgents] = useState<Set<string>>(new Set())
  const [showDiff, setShowDiff] = useState(false)

  // ECG heartbeat animation
  useEffect(() => {
    const canvas = ecgRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = canvas.offsetWidth * window.devicePixelRatio
    canvas.height = 40 * window.devicePixelRatio
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio)

    const W = canvas.offsetWidth
    const H = 40
    const mid = H / 2

    // Generate ECG path points
    function ecgY(x: number): number {
      const period = 120
      const phase = x % period
      if (phase < 10) return mid + Math.sin((phase / 10) * Math.PI) * 3
      if (phase < 20) return mid - Math.sin(((phase - 10) / 10) * Math.PI) * 18
      if (phase < 30) return mid + Math.sin(((phase - 20) / 10) * Math.PI) * 8
      if (phase < 45) return mid - Math.sin(((phase - 30) / 15) * Math.PI) * 4
      return mid + Math.sin((phase / period) * Math.PI * 2) * 1.5
    }

    let offset = 0
    let animId: number

    function drawECG() {
      if (!ctx) return
      ctx.clearRect(0, 0, W, H)

      ctx.beginPath()
      for (let x = 0; x < W; x++) {
        const y = ecgY(x + offset)
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }

      ctx.strokeStyle = '#E0455A'
      ctx.lineWidth = 1.5
      ctx.shadowColor = '#E0455A'
      ctx.shadowBlur = 6
      ctx.stroke()
      ctx.shadowBlur = 0

      offset += 1.5
      animId = requestAnimationFrame(drawECG)
    }

    drawECG()
    return () => cancelAnimationFrame(animId)
  }, [])

  // Animate agent completion
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = []
    AGENTS_LIST.forEach((agent) => {
      timers.push(
        setTimeout(() => {
          setCompletedAgents((prev) => new Set([...prev, agent.id]))
        }, agent.delay + 500)
      )
    })
    timers.push(setTimeout(() => setShowDiff(true), 3600))
    return () => timers.forEach(clearTimeout)
  }, [])

  return (
    <div className="landing-glass" style={{ overflow: 'hidden' }}>
      {/* Terminal header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '14px 18px',
          borderBottom: '1px solid rgba(240,150,120,0.08)',
          background: 'rgba(10,6,7,0.4)',
        }}
      >
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#FF5F57' }} />
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#FFBD2E' }} />
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#28C840' }} />
        <span
          style={{
            marginLeft: '8px',
            fontFamily: 'var(--font-jetbrains-mono), JetBrains Mono, monospace',
            fontSize: '11px',
            color: 'rgba(176,163,155,0.6)',
            letterSpacing: '0.06em',
          }}
        >
          medisync://case/CASE-0002 · Mohammad Salim, 67M
        </span>
        <span
          style={{
            marginLeft: 'auto',
            fontFamily: 'var(--font-jetbrains-mono), JetBrains Mono, monospace',
            fontSize: '10px',
            color: '#5BC48A',
            letterSpacing: '0.08em',
            padding: '2px 8px',
            border: '1px solid rgba(91,196,138,0.3)',
            borderRadius: '4px',
            background: 'rgba(91,196,138,0.08)',
          }}
        >
          ● LIVE
        </span>
      </div>

      {/* ECG heartbeat */}
      <div style={{ padding: '8px 18px 0', background: 'rgba(10,6,7,0.2)' }}>
        <canvas ref={ecgRef} style={{ width: '100%', height: '40px', display: 'block' }} />
      </div>

      {/* Two-column body */}
      <div
        className="landing-console-body"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '0',
          padding: '0',
        }}
      >
        {/* Left — chief complaint + agents */}
        <div
          style={{
            padding: '18px',
            borderRight: '1px solid rgba(240,150,120,0.08)',
          }}
        >
          {/* Chief complaint */}
          <div
            style={{
              fontFamily: 'var(--font-jetbrains-mono), JetBrains Mono, monospace',
              fontSize: '11px',
              color: 'rgba(176,163,155,0.5)',
              letterSpacing: '0.08em',
              marginBottom: '6px',
            }}
          >
            CHIEF COMPLAINT
          </div>
          <div
            style={{
              fontSize: '13px',
              color: '#F7F1EC',
              lineHeight: 1.5,
              marginBottom: '16px',
            }}
          >
            Sudden chest tightness, dyspnoea, SpO₂ 82%
            <span
              style={{
                display: 'inline-block',
                width: '2px',
                height: '14px',
                background: '#E0455A',
                marginLeft: '2px',
                verticalAlign: 'text-bottom',
                animation: 'landing-blink 1s step-end infinite',
              }}
            />
          </div>

          {/* Agent pipeline */}
          <div
            style={{
              fontFamily: 'var(--font-jetbrains-mono), JetBrains Mono, monospace',
              fontSize: '11px',
              color: 'rgba(176,163,155,0.5)',
              letterSpacing: '0.08em',
              marginBottom: '10px',
            }}
          >
            PIPELINE
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {AGENTS_LIST.map((agent) => (
              <div
                key={agent.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-jetbrains-mono), JetBrains Mono, monospace',
                    fontSize: '11px',
                    color: completedAgents.has(agent.id) ? '#5BC48A' : 'rgba(176,163,155,0.4)',
                    transition: 'color 300ms',
                  }}
                >
                  {completedAgents.has(agent.id) ? '✓' : '○'}
                </span>
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: agent.color,
                    opacity: completedAgents.has(agent.id) ? 1 : 0.3,
                    transition: 'opacity 300ms',
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontFamily: 'var(--font-jetbrains-mono), JetBrains Mono, monospace',
                    fontSize: '10px',
                    color: completedAgents.has(agent.id) ? '#F7F1EC' : 'rgba(176,163,155,0.4)',
                    transition: 'color 300ms',
                  }}
                >
                  {agent.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right — differential */}
        <div style={{ padding: '18px' }}>
          <div
            style={{
              fontFamily: 'var(--font-jetbrains-mono), JetBrains Mono, monospace',
              fontSize: '11px',
              color: 'rgba(176,163,155,0.5)',
              letterSpacing: '0.08em',
              marginBottom: '12px',
            }}
          >
            DIFFERENTIAL DIAGNOSIS
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {DIFFERENTIAL.map((dx, i) => (
              <div
                key={dx.icd}
                style={{
                  opacity: showDiff ? 1 : 0,
                  transform: showDiff ? 'translateX(0)' : 'translateX(12px)',
                  transition: `opacity 400ms ${i * 100}ms, transform 400ms ${i * 100}ms`,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    marginBottom: '4px',
                  }}
                >
                  <span style={{ fontSize: '12px', color: '#F7F1EC' }}>{dx.name}</span>
                  <span
                    style={{
                      fontFamily: 'var(--font-jetbrains-mono), JetBrains Mono, monospace',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: dx.color,
                    }}
                  >
                    {dx.conf.toFixed(2)}
                  </span>
                </div>
                {/* Confidence bar */}
                <div
                  style={{
                    height: '3px',
                    background: 'rgba(240,150,120,0.08)',
                    borderRadius: '2px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: showDiff ? `${dx.conf * 100}%` : '0%',
                      background: `linear-gradient(90deg, ${dx.color}, ${dx.color}88)`,
                      borderRadius: '2px',
                      transition: `width 600ms ${i * 100 + 200}ms cubic-bezier(0.16,1,0.3,1)`,
                    }}
                  />
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-jetbrains-mono), JetBrains Mono, monospace',
                    fontSize: '10px',
                    color: 'rgba(176,163,155,0.4)',
                    marginTop: '2px',
                  }}
                >
                  ICD-11 {dx.icd}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
