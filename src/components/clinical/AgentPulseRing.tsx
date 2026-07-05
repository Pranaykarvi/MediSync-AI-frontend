'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'
import {
  AGENT_META,
  AGENT_IDS,
  type AgentId,
  type AgentStatus,
} from '@/types/agent'

export type AgentPulseRingVariant = 'hero' | 'dashboard' | 'workspace'

export interface AgentPulseRingProps {
  agentStatuses?: Partial<Record<AgentId, AgentStatus>>
  variant?: AgentPulseRingVariant
  showLabels?: boolean
  className?: string
}

const ORBITAL_SPEEDS = [3.8, 5.2, 4.1, 6.3, 3.5, 7.1, 4.7, 5.9]
const ORBITAL_SIZES = [6, 7, 6, 7, 6, 7, 6, 7]
const BASE_RADIUS = 36
const RADIUS_STEP = 18

const variantConfig: Record<
  AgentPulseRingVariant,
  { scale: number; showLabelsDefault: boolean }
> = {
  hero: { scale: 1.5, showLabelsDefault: true },
  dashboard: { scale: 1.0, showLabelsDefault: false },
  workspace: { scale: 0.61, showLabelsDefault: false },
}

function getOrbitalConfig(id: AgentId, index: number) {
  const meta = AGENT_META[id]
  return {
    id,
    label: meta.shortName,
    color: meta.hexColor,
    radius: BASE_RADIUS + index * RADIUS_STEP,
    speed: ORBITAL_SPEEDS[index],
    dotSize: ORBITAL_SIZES[index],
    startAngle: index * 45,
  }
}

function isAgentActive(
  id: AgentId,
  agentStatuses?: Partial<Record<AgentId, AgentStatus>>
): boolean {
  if (!agentStatuses || Object.keys(agentStatuses).length === 0) return true
  const status = agentStatuses[id]
  return status === 'running' || status === 'complete'
}

function isAgentRunning(
  id: AgentId,
  agentStatuses?: Partial<Record<AgentId, AgentStatus>>
): boolean {
  if (!agentStatuses) return true
  const status = agentStatuses[id]
  return !status || status === 'running' || status === 'complete'
}

function AnimatedOrbitDot({
  radius,
  dotSize,
  color,
  speed,
  startAngle,
  active,
  reducedMotion,
}: {
  radius: number
  dotSize: number
  color: string
  speed: number
  startAngle: number
  active: boolean
  reducedMotion: boolean
}) {
  if (!active) return null

  return (
    // Static rotation keeps dots distributed around the orbit even with
    // reduced motion or before hydration; the inner group only spins.
    <g transform={`rotate(${startAngle})`}>
      <motion.g
        animate={reducedMotion ? undefined : { rotate: 360 }}
        transition={{
          duration: speed,
          repeat: Infinity,
          ease: 'linear',
        }}
        style={{ transformOrigin: '0px 0px' }}
        initial={false}
      >
        <circle
          cx={0}
          cy={-radius}
          r={dotSize / 2}
          fill={color}
          style={{ filter: `drop-shadow(0 0 ${dotSize}px ${color}80)` }}
        />
        <circle
          cx={0}
          cy={-radius}
          r={dotSize}
          fill={color}
          opacity={0.2}
        />
      </motion.g>
    </g>
  )
}

export function AgentPulseRing({
  agentStatuses,
  variant = 'dashboard',
  showLabels,
  className,
}: AgentPulseRingProps) {
  const reducedMotion = useReducedMotion() ?? false
  const { scale, showLabelsDefault } = variantConfig[variant]
  const labelsVisible = showLabels ?? showLabelsDefault
  const svgSize = 340 * scale
  const viewBox = '-170 -170 340 340'

  const orbitals = AGENT_IDS.map((id, index) => getOrbitalConfig(id, index))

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
        <circle cx="0" cy="0" r="20" fill="var(--bg-overlay)" />
        <circle
          cx="0"
          cy="0"
          r="20"
          stroke="var(--primary)"
          strokeWidth="1.5"
          fill="none"
          strokeOpacity={0.5}
        />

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

        <text
          x="0"
          y="5"
          textAnchor="middle"
          fill="var(--primary)"
          fontSize="10"
          fontWeight="600"
          style={{ fontFamily: 'var(--font-sans)' }}
        >
          M
        </text>

        {orbitals.map((config) => {
          const active = isAgentActive(config.id, agentStatuses)
          const running = isAgentRunning(config.id, agentStatuses)
          const status = agentStatuses?.[config.id]
          const isError = status === 'error'

          return (
            <g key={config.id}>
              <circle
                cx="0"
                cy="0"
                r={config.radius}
                fill="none"
                stroke={isError ? 'var(--danger)' : config.color}
                strokeWidth="1"
                strokeOpacity={active ? 0.18 : 0.05}
                strokeDasharray={running ? 'none' : '4 4'}
              />
              <AnimatedOrbitDot
                radius={config.radius}
                dotSize={config.dotSize}
                color={isError ? 'var(--danger)' : config.color}
                speed={config.speed}
                startAngle={config.startAngle}
                active={running}
                reducedMotion={reducedMotion}
              />
            </g>
          )
        })}

        {labelsVisible &&
          orbitals.map((config) => {
            const angle = (config.startAngle - 90) * (Math.PI / 180)
            const labelRadius = config.radius + 14
            const x = labelRadius * Math.cos(angle)
            const y = labelRadius * Math.sin(angle)
            const active = isAgentActive(config.id, agentStatuses)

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
                opacity={active ? 1 : 0.3}
              >
                {config.label}
              </text>
            )
          })}
      </svg>
    </div>
  )
}
