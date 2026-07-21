'use client'

const MONO = 'var(--font-jetbrains-mono), JetBrains Mono, monospace'

// 8 agents in canonical order. Each rides one concentric orbital ring.
// r = orbit radius (px, within a 520px stage → 260px half). dur in seconds,
// dir alternates. Cell size shrinks slightly on the inner rings.
const RINGS = [
  { color: '#8B5CF6', r: 66, dur: 40, dir: 1, size: 14 }, // violet — NLP
  { color: '#3B82F6', r: 90, dur: 52, dir: -1, size: 15 }, // blue — Hypothesis
  { color: '#06B6D4', r: 114, dur: 46, dir: 1, size: 15 }, // cyan — Lab
  { color: '#F59E0B', r: 138, dur: 64, dir: -1, size: 16 }, // amber — Drug
  { color: '#10B981', r: 162, dur: 58, dir: 1, size: 16 }, // emerald — Temporal
  { color: '#EC4899', r: 186, dur: 79, dir: -1, size: 17 }, // pink — Evidence
  { color: '#F97316', r: 210, dur: 72, dir: 1, size: 17 }, // orange — Imaging
  { color: '#6366F1', r: 234, dur: 86, dir: -1, size: 18 }, // indigo — Epidemiological
]

function Ring({ color, r, dur, dir, size }: (typeof RINGS)[number]) {
  const d = r * 2
  const spin: React.CSSProperties = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: d,
    height: d,
    marginLeft: -r,
    marginTop: -r,
    borderRadius: '50%',
  }
  return (
    <>
      {/* faint orbital path */}
      <div
        style={{
          ...spin,
          border: '1px solid rgba(240, 90, 107, 0.1)',
        }}
      />
      {/* rotating carrier — the orbiting agent cell sits at 12 o'clock */}
      <div
        style={{
          ...spin,
          animation: `landing-ring-spin ${dur}s linear infinite${dir < 0 ? ' reverse' : ''}`,
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: -size / 2,
            left: '50%',
            marginLeft: -size / 2,
            width: size,
            height: size,
            borderRadius: '50%',
            background: `radial-gradient(circle at 35% 30%, ${color}, ${color}cc 55%, ${color}22)`,
            boxShadow: `0 0 16px 2px ${color}, 0 0 5px ${color}`,
          }}
        />
      </div>
    </>
  )
}

export function HeroAgentRing() {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: 520,
        aspectRatio: '1',
        margin: '0 auto',
        animation: 'landing-float 16s ease-in-out infinite',
      }}
    >
      {RINGS.map((ring) => (
        <Ring key={ring.color} {...ring} />
      ))}

      {/* Central nucleus — the organism's heart, breathing */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: 76,
          height: 76,
          marginLeft: -38,
          marginTop: -38,
          borderRadius: '50%',
          background:
            'radial-gradient(circle at 38% 32%, #F0596B, #C7283B 55%, #7A1622)',
          boxShadow:
            '0 0 64px 10px rgba(224, 69, 90, 0.45), 0 0 24px 2px rgba(240, 89, 107, 0.6), inset 0 0 20px rgba(122, 22, 34, 0.6)',
          animation: 'landing-pulse-breath 4.5s ease-in-out infinite',
        }}
      />

      {/* Mono caption */}
      <div
        style={{
          position: 'absolute',
          bottom: -10,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: MONO,
          fontSize: 10,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: 'rgba(176, 163, 155, 0.6)',
        }}
      >
        AGENT PULSE · 8 CELLS · ONE ORGANISM
      </div>
    </div>
  )
}
