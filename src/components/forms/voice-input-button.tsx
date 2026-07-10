'use client'

import { useEffect, useState } from 'react'
import { Mic, MicOff } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils/cn'

interface VoiceInputButtonProps {
  isRecording?: boolean
  onToggle?: (recording: boolean) => void
  className?: string
  label?: string
}

export function VoiceInputButton({
  isRecording: controlledRecording,
  onToggle,
  className,
  label = 'Voice input',
}: VoiceInputButtonProps) {
  const [internalRecording, setInternalRecording] = useState(false)
  const reducedMotion = useReducedMotion()
  const isRecording = controlledRecording ?? internalRecording

  useEffect(() => {
    if (!isRecording) return
    const id = window.setInterval(() => {
      // waveform animation tick — visual only
    }, 100)
    return () => window.clearInterval(id)
  }, [isRecording])

  function handleClick() {
    const next = !isRecording
    if (controlledRecording === undefined) setInternalRecording(next)
    onToggle?.(next)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isRecording ? 'Stop voice input' : label}
      aria-pressed={isRecording}
      className={cn(
        'relative inline-flex items-center justify-center gap-2 rounded-compact border px-3 py-2 text-sm transition-colors',
        isRecording
          ? 'border-danger/40 bg-background text-danger'
          : 'border-border-primary bg-surface-secondary text-secondary hover:text-foreground hover:border-foreground/40',
        className
      )}
    >
      {isRecording ? (
        <MicOff className="h-4 w-4" aria-hidden />
      ) : (
        <Mic className="h-4 w-4" aria-hidden />
      )}
      <span>{isRecording ? 'Listening…' : 'Voice'}</span>
      {isRecording && (
        <span className="flex items-end gap-0.5 h-4 ml-1" aria-hidden>
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.span
              key={i}
              className="w-0.5 rounded-full bg-danger"
              animate={
                reducedMotion
                  ? { height: 8 }
                  : { height: [4, 14, 6, 12, 4] }
              }
              transition={{
                duration: 0.8,
                repeat: Infinity,
                delay: i * 0.1,
                ease: 'easeInOut',
              }}
            />
          ))}
        </span>
      )}
    </button>
  )
}
