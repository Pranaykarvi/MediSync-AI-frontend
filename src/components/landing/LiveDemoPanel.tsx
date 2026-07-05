'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion, useInView } from 'framer-motion'
import { AlertTriangle, Check, FileText } from 'lucide-react'
import { AGENT_META, AGENT_IDS } from '@/types/agent'

const COMPLAINT = '58M · Severe chest pain radiating to left arm · onset 40 min ago · diaphoresis, SpO2 94%'

const RESULTS = [
  { rank: 1, name: 'STEMI — Acute Myocardial Infarction', icd: 'BA41.0', confidence: 94 },
  { rank: 2, name: 'NSTEMI', icd: 'BA41.1', confidence: 78 },
  { rank: 3, name: 'Unstable Angina', icd: 'BA40.0', confidence: 61 },
]

const RANK_COLORS = ['var(--success)', 'var(--primary)', 'var(--warning)']

// Timeline (ms): type complaint → agents finish one by one → results
const TYPE_DURATION = 2200
const AGENT_STEP = 340
const RESULTS_AT = TYPE_DURATION + 800 + AGENT_IDS.length * AGENT_STEP
const LOOP_AT = RESULTS_AT + 6500

export function LiveDemoPanel() {
  const reduced = useReducedMotion()
  const containerRef = useRef<HTMLDivElement>(null)
  const inView = useInView(containerRef, { amount: 0.35 })
  const [elapsed, setElapsed] = useState(reduced ? LOOP_AT - 1 : 0)

  useEffect(() => {
    if (reduced || !inView) return
    const started = Date.now() - elapsed
    const timer = setInterval(() => {
      const t = Date.now() - started
      setElapsed(t >= LOOP_AT ? 0 : t)
    }, 80)
    return () => clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, inView])

  const typedChars = reduced
    ? COMPLAINT.length
    : Math.min(COMPLAINT.length, Math.floor((elapsed / TYPE_DURATION) * COMPLAINT.length))
  const agentsDone = reduced
    ? AGENT_IDS.length
    : Math.max(0, Math.min(AGENT_IDS.length, Math.floor((elapsed - TYPE_DURATION - 600) / AGENT_STEP)))
  const showResults = reduced || elapsed >= RESULTS_AT

  return (
    <div
      ref={containerRef}
      className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface shadow-elevated"
    >
      {/* Browser chrome */}
      <div className="flex items-center gap-3 border-b border-border-subtle bg-bg-elevated/70 px-4 py-2.5">
        <div className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-warning/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-success/70" />
        </div>
        <div className="flex h-6 flex-1 max-w-sm items-center rounded-md border border-border-subtle bg-bg-base px-2.5 font-mono text-[11px] text-text-muted">
          medisync.space/app/cases/new
        </div>
        <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2 py-0.5 text-[10px] font-semibold text-success">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute h-full w-full animate-ping rounded-full bg-success opacity-60" />
            <span className="relative h-1.5 w-1.5 rounded-full bg-success" />
          </span>
          LIVE
        </span>
      </div>

      <div className="grid gap-0 md:grid-cols-[1fr_1.1fr]">
        {/* Left: intake + agents */}
        <div className="border-b border-border-subtle p-5 md:border-b-0 md:border-r">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
            Chief complaint
          </p>
          <div className="mt-2 min-h-[72px] rounded-lg border border-border-subtle bg-bg-base p-3 font-mono text-[13px] leading-relaxed text-text-secondary">
            {COMPLAINT.slice(0, typedChars)}
            {typedChars < COMPLAINT.length && (
              <span className="ml-0.5 inline-block h-3.5 w-[7px] animate-pulse bg-primary align-middle" aria-hidden />
            )}
          </div>

          <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
            Agent pipeline
          </p>
          <ul className="mt-2 grid grid-cols-2 gap-1.5">
            {AGENT_IDS.map((id, i) => {
              const meta = AGENT_META[id]
              const done = i < agentsDone
              const running = i === agentsDone && typedChars >= COMPLAINT.length && !showResults
              return (
                <li
                  key={id}
                  className="flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors duration-300"
                  style={{
                    borderColor: done ? `color-mix(in srgb, ${meta.hexColor} 35%, transparent)` : 'var(--border-subtle)',
                    backgroundColor: done ? `color-mix(in srgb, ${meta.hexColor} 10%, transparent)` : 'transparent',
                    color: done ? meta.hexColor : 'var(--text-muted)',
                  }}
                >
                  {done ? (
                    <Check className="h-3 w-3 shrink-0" aria-hidden />
                  ) : (
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${running ? 'animate-pulse' : ''}`}
                      style={{ backgroundColor: running ? meta.hexColor : 'var(--border-strong)' }}
                      aria-hidden
                    />
                  )}
                  {meta.shortName}
                </li>
              )
            })}
          </ul>
        </div>

        {/* Right: ranked differential */}
        <div className="relative min-h-[300px] p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
            Ranked differential
          </p>
          <AnimatePresence mode="wait">
            {showResults ? (
              <motion.div
                key="results"
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mt-2 space-y-2.5"
              >
                {RESULTS.map((r, i) => (
                  <motion.div
                    key={r.rank}
                    initial={reduced ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reduced ? 0 : 0.15 + i * 0.18, duration: 0.45 }}
                    className="rounded-lg border border-border-subtle bg-bg-elevated p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[13px] font-semibold text-text-primary">
                        <span className="mr-2 font-mono text-text-muted">#{r.rank}</span>
                        {r.name}
                      </p>
                      <span className="shrink-0 font-mono text-sm font-bold" style={{ color: RANK_COLORS[i] }}>
                        {r.confidence}%
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-2.5">
                      <span className="font-mono text-[10px] text-text-muted">ICD-11 {r.icd}</span>
                      <div className="h-1 flex-1 overflow-hidden rounded-full bg-bg-base">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ backgroundColor: RANK_COLORS[i] }}
                          initial={reduced ? { width: `${r.confidence}%` } : { width: 0 }}
                          animate={{ width: `${r.confidence}%` }}
                          transition={{ delay: reduced ? 0 : 0.35 + i * 0.18, duration: 0.7, ease: 'easeOut' }}
                        />
                      </div>
                    </div>
                  </motion.div>
                ))}

                <motion.div
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: reduced ? 0 : 0.9 }}
                  className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 p-3 text-xs text-danger"
                >
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                  <span>
                    <strong>Drug interaction:</strong> Aspirin + Warfarin (on current med list) — bleeding
                    risk. Review before loading dose.
                  </span>
                </motion.div>

                <motion.div
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: reduced ? 0 : 1.1 }}
                  className="flex items-center justify-between pt-1"
                >
                  <span className="font-mono text-[11px] text-text-muted">
                    Pipeline completed in 47s
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary-muted px-2.5 py-1 text-[11px] font-semibold text-primary">
                    <FileText className="h-3 w-3" aria-hidden />
                    Evidence attached
                  </span>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                key="waiting"
                initial={false}
                exit={{ opacity: 0 }}
                className="mt-2 flex min-h-[240px] items-center justify-center"
              >
                <p className="max-w-[220px] text-center text-xs leading-relaxed text-text-muted">
                  {typedChars < COMPLAINT.length
                    ? 'Capturing clinical data…'
                    : `${agentsDone} of ${AGENT_IDS.length} agents complete — building differential…`}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
