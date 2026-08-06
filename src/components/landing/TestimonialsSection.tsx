'use client'

import type { CSSProperties } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { INTER, SURFACE, TEXT_MUTED, TEXT_PRIMARY, TEXT_SECONDARY } from './tokens'

const TESTIMONIALS = [
  {
    quote:
      '...the only AI that understands Indian clinical context. The TB flag for my 41-year-old patient with 3 weeks of fever changed my entire diagnostic approach.',
    author: 'Dr. Kavitha R.',
    role: 'General Physician, Vellore',
    color: '#8B5CF6',
    rgb: '139,92,246',
  },
  {
    quote:
      '...the NLEM drug check alone saved us from two dangerous interactions last month. Now standard protocol before every prescription in our clinic.',
    author: 'Dr. Arjun Mehta',
    role: 'Rural PHC, Rajasthan',
    color: '#06B6D4',
    rgb: '6,182,212',
  },
  {
    quote:
      '...the voice agent speaks Tamil with my patients while I review case notes. Doctor Line gives me the differential before I even open the chart.',
    author: 'Dr. Priya Venkatesh',
    role: 'District Hospital, Tamil Nadu',
    color: '#10B981',
    rgb: '16,185,129',
  },
]

export function TestimonialsSection() {
  const reduced = useReducedMotion()
  return (
    <div className="landing-testimonials-grid">
      {TESTIMONIALS.map((t, i) => (
        <motion.div
          key={t.author}
          className="landing-cell"
          style={{ '--cell-rgb': t.rgb, background: SURFACE, padding: 28 } as CSSProperties}
          initial={reduced ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <div
            aria-hidden
            style={{
              fontFamily: INTER,
              fontWeight: 800,
              fontSize: 48,
              color: t.color,
              opacity: 0.5,
              lineHeight: 0,
              marginTop: 24,
              marginBottom: 16,
            }}
          >
            「
          </div>
          <p style={{ fontSize: 15, color: TEXT_SECONDARY, lineHeight: 1.7 }}>{t.quote}</p>
          <div style={{ fontWeight: 700, fontSize: 14, color: TEXT_PRIMARY, marginTop: 20 }}>
            {t.author}
          </div>
          <div style={{ fontSize: 13, color: TEXT_MUTED, marginTop: 2 }}>{t.role}</div>
        </motion.div>
      ))}
    </div>
  )
}
