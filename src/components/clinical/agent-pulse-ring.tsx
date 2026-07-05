'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils/cn'

type AgentId = 'nlp' | 'hypothesis' | 'lab' | 'drug' | 'temporal' | 'evidence' | 'imaging' | 'epidemiological'

interface AgentRingConfig {
  id: AgentId
  label: string
  color: string
  radius: number
  speed: number
  size: number
  startAngle: number
}

const AGENT_CONFIGS: AgentRingConfig[] = [
  { id: 'nlp',            label: 'NLP',      color: 'var(--agent-nlp)',        radius: 36,  speed: 3.8, size: 6, startAngle: 0   },
  { id: 'hypothesis',     label: 'Hypo',     color: 'var(--agent-hypothesis)', radius: 54,  speed: 5.2, size: 7, startAngle: 45  },
  { id: 'lab',            label: 'Lab',      color: 'var(--agent-lab)',        radius: 72,  speed: 4.1, size: 6, startAngle: 90  },
  { id: 'drug',           label: 'Drug',     color: 'var(--agent-drug)',       radius: 90,  speed: 6.3, size: 7, startAngle: 135 },
  { id: 'temporal',       label: 'Time',     color: 'var(--agent-temporal)',   radius: 108, speed: 3.5, size: 6, startAngle: 180 },
  { id: 'evidence',       label: 'Evidence', color: 'var(--agent-evidence)',   radius: 126, speed: 7.1, size: 7, startAngle: 225 },
  { id: 'imaging',        label: 'Imaging',  color: 'var(--agent-imaging)',    radius: 144, speed: 4.7, size: 6, startAngle: 270 },
  { id: 'epidemiological',label: 'Epi',      color: 'var(--agent-epi)',        radius: 162, speed: 5.9, size: 7, startAngle: 315 },
]

interface AgentPulseRingProps {
  activeAgents?: AgentId[]
  size?: 'sm' | 'md' | 'lg' | 'hero'
  className?: string
  showLabels?: boolean
}

const sizeConfig = {
  sm:   { container: 120, scale: 0.37 },
  md:   { container: 200, scale: 0.61 },
  lg:   { container: 320, scale: 1.0  },
  hero: { container: 480, scale: 1.5  },
}

function OrbitalDot({
  config,
  isActive,
  reducedMotion,
}: {
  config: AgentRingConfig
  isActive: boolean
  reducedMotion: boolean
}) {
  const circumference = 2 * Math.PI * config.radius

  return (
    <g>
      {/* Orbital ring track */}
      <circle
        cx="0"
        cy="0"
        r={config.radius}
        fill="none"
        stroke={config.color}
        strokeWidth="1"
        strokeOpacity={isActive ? 0.15 : 0.06}
      />

      {/* Animated dot */}
      {isActive && (
        <motion.circle
          r={config.size / 2}
          fill={config.color}
          filter={`drop-shadow(0 0 ${config.size}px ${config.color})`}
          animate={
            reducedMotion
              ? {}
              : {
                  rotate: [config.startAngle, config.startAngle + 360],
                }
          }
          transition={{
            duration: config.speed,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{
            offsetPath: `path('M 0 -${config.radius} A ${config.radius} ${config.radius} 0 1 1 -0.01 -${config.radius}')`,
            transformOrigin: '0 0',
          }}
          // Fallback: use cx/cy on a circle at top of orbit, animate rotation
        >
        </motion.circle>
      )}

      {/* Simplified: use transform rotate on a group */}
    </g>
  )
}

function AnimatedOrbitDot({
  config,
  isActive,
  reducedMotion,
}: {
  config: AgentRingConfig
  isActive: boolean
  reducedMotion: boolean
}) {
  if (!isActive) return null

  return (
    <motion.g
      animate={reducedMotion ? {} : { rotate: 360 }}
      transition={{
        duration: config.speed,
        repeat: Infinity,
        ease: 'linear',
      }}
      style={{ transformOrigin: '0px 0px' }}
      initial={{ rotate: config.startAngle }}
    >
      <circle
        cx={0}
        cy={-config.radius}
        r={config.size / 2}
        fill={config.color}
        style={{
          filter: `drop-shadow(0 0 ${config.size}px ${config.color}80)`,
        }}
      />
      {/* Trailing glow */}
      <circle
        cx={0}
        cy={-config.radius}
        r={config.size}
        fill={config.color}
        opacity={0.2}
      />
    </motion.g>
  )
}

export function AgentPulseRing({
  activeAgents,
  size = 'md',
  className,
  showLabels = false,
}: AgentPulseRingProps) {
  const reducedMotion = useReducedMotion() ?? false
  const { container, scale } = sizeConfig[size]
  const svgSize = 340 * scale
  const viewBox = `-170 -170 340 340`

  const allAgentsActive = !activeAgents || activeAgents.length === 0
  const isActive = (id: AgentId) => allAgentsActive || activeAgents!.includes(id)

  return (
    <div
      className={cn('relative flex items-center justify-center', className)}
      style={{ width: svgSize, height: svgSize }}
      aria-label="Multi-agent pipeline visualization"
      role="img"
    >
      <svg
        width={svgSize}
        height={svgSize}
        viewBox={viewBox}
        className="overflow-visible"
      >
        {/* Center core */}
        <circle cx="0" cy="0" r="20" fill="var(--bg-elevated)" />
        <circle cx="0" cy="0" r="20" stroke="var(--primary)" strokeWidth="1.5" fill="none" strokeOpacity="0.5" />

        {/* Pulsing core glow */}
        {!reducedMotion && (
          <motion.circle
            cx="0"
            cy="0"
            r="20"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2"
            animate={{ r: [20, 28, 20], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}

        {/* Medisync logo-ish center mark */}
        <text
          x="0"
          y="5"
          textAnchor="middle"
          fill="var(--primary)"
          fontSize="10"
          fontWeight="600"
          style={{ fontFamily: 'system-ui' }}
        >
          M
        </text>

        {/* Orbital rings and dots */}
        {AGENT_CONFIGS.map((config) => (
          <g key={config.id}>
            {/* Ring track */}
            <circle
              cx="0"
              cy="0"
              r={config.radius}
              fill="none"
              stroke={config.color}
              strokeWidth="1"
              strokeOpacity={isActive(config.id) ? 0.18 : 0.05}
              strokeDasharray={isActive(config.id) ? 'none' : '4 4'}
            />
            {/* Animated dot */}
            <AnimatedOrbitDot
              config={config}
              isActive={isActive(config.id)}
              reducedMotion={reducedMotion}
            />
          </g>
        ))}

        {/* Labels */}
        {showLabels && AGENT_CONFIGS.map((config) => {
          const angle = (config.startAngle - 90) * (Math.PI / 180)
          const labelRadius = config.radius + 14
          const x = labelRadius * Math.cos(angle)
          const y = labelRadius * Math.sin(angle)
          return (
            <text
              key={`label-${config.id}`}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={config.color}
              fontSize="8"
              fontWeight="500"
              opacity={isActive(config.id) ? 1 : 0.3}
            >
              {config.label}
            </text>
          )
        })}
      </svg>
    </div>
  )
}
