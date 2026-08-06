'use client'

import type { CSSProperties, ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { AGENT_LIST, BORDER, EMERALD, INTER, MONO, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_MUTED } from './tokens'

const VOICE_AGENTS = [
  { initials: 'AA', name: 'Aarogya', role: 'Patient Intake', color: '#8B5CF6' },
  { initials: 'MS', name: 'MediSync', role: 'Scribe Dictation', color: '#3B82F6' },
  { initials: 'SE', name: 'Setu', role: 'Appointment IVR', color: '#06B6D4' },
  { initials: 'DL', name: 'Doctor Line', role: 'Physician Advisory', color: '#10B981' },
]

const TIMELINE_EVENTS = [
  { icon: '🎙️', rgb: '16,185,129', label: 'Aarogya completed intake', type: 'intake_call' },
  { icon: '🧠', rgb: '59,130,246', label: 'NSTEMI accepted · ICD BA80', type: 'diagnosis_accepted' },
  { icon: '💊', rgb: '245,158,11', label: 'Paracetamol 500mg issued', type: 'prescription_issued' },
  { icon: '📋', rgb: '139,92,246', label: 'BP 140/90 · HR 102', type: 'vitals_recorded' },
  { icon: '📄', rgb: '236,72,153', label: 'ECG report indexed', type: 'document_uploaded' },
]

function CellTitle({ children, large = false }: { children: ReactNode; large?: boolean }) {
  return (
    <h3
      style={{
        fontFamily: INTER,
        fontWeight: 700,
        fontSize: large ? 22 : 20,
        color: TEXT_PRIMARY,
        marginBottom: large ? 12 : 8,
      }}
    >
      {children}
    </h3>
  )
}

function Cell({
  rgb,
  span2 = false,
  index,
  style,
  children,
}: {
  rgb: string
  span2?: boolean
  index: number
  style?: CSSProperties
  children: ReactNode
}) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className={`landing-cell ${span2 ? 'landing-bento-span2' : ''}`}
      style={{ '--cell-rgb': rgb, ...style } as CSSProperties}
      initial={reduced ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function BentoGrid() {
  return (
    <div className="landing-bento">
      {/* Cell 1 — 8-agent pipeline */}
      <Cell rgb="59,130,246" span2 index={0}>
        <CellTitle large>8-Agent Diagnostic Pipeline</CellTitle>
        <p style={{ fontSize: 15, color: TEXT_SECONDARY, lineHeight: 1.6, marginBottom: 24 }}>
          Eight specialist agents fire in parallel — NLP reads notes, Lab correlates values,
          Evidence searches PubMed, Epidemiology adjusts for IDSP outbreak data — all
          simultaneously.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {AGENT_LIST.map((agent) => (
            <span
              key={agent.name}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                background: `rgba(${agent.rgb}, 0.10)`,
                border: `1px solid rgba(${agent.rgb}, 0.30)`,
                borderRadius: 100,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: agent.color,
                  boxShadow: `0 0 6px ${agent.color}`,
                }}
              />
              <span style={{ fontSize: 12, fontWeight: 500, color: TEXT_PRIMARY }}>
                {agent.name}
              </span>
            </span>
          ))}
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 12,
            color: EMERALD,
            marginTop: 18,
          }}
        >
          &lt; 90 seconds · Zero hallucination · ICD-11 coded
        </div>
      </Cell>

      {/* Cell 2 — voice agents */}
      <Cell
        rgb="139,92,246"
        index={1}
        style={{ background: 'linear-gradient(160deg, #291B4F 0%, #17204A 55%, #0F1629 100%)' }}
      >
        <CellTitle>Voice Agents</CellTitle>
        <p style={{ fontSize: 14, color: TEXT_SECONDARY, marginBottom: 20 }}>
          Four AI personas speak 12 Indian languages
        </p>
        {VOICE_AGENTS.map((agent) => (
          <div
            key={agent.initials}
            style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}
          >
            <span
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: `${agent.color}22`,
                border: `1px solid ${agent.color}55`,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: MONO,
                fontSize: 12,
                fontWeight: 600,
                color: agent.color,
                flexShrink: 0,
              }}
            >
              {agent.initials}
            </span>
            <span style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY }}>{agent.name}</span>
            <span style={{ fontSize: 12, color: TEXT_MUTED }}>{agent.role}</span>
          </div>
        ))}
      </Cell>

      {/* Cell 3 — document vault */}
      <Cell rgb="6,182,212" index={2}>
        <CellTitle>Document Vault</CellTitle>
        <p style={{ fontSize: 14, color: TEXT_SECONDARY, marginBottom: 20 }}>
          OCR → Vector Search → Instant Recall
        </p>
        {['PDF/image OCR with Tesseract', 'Pinecone vector indexing', 'Doctor Line voice recall'].map(
          (item) => (
            <div key={item} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#06B6D4' }}>✓</span>
              <span style={{ fontSize: 13, color: TEXT_SECONDARY }}>{item}</span>
            </div>
          ),
        )}
      </Cell>

      {/* Cell 4 — compliance */}
      <Cell
        rgb="245,158,11"
        index={3}
        style={{ background: 'linear-gradient(160deg, #33230C 0%, #23190F 55%, #0F1629 100%)' }}
      >
        <CellTitle>ABDM + FHIR R4</CellTitle>
        <p style={{ fontSize: 14, color: TEXT_SECONDARY, marginBottom: 20 }}>
          India-first compliance built in
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {['ABDM', 'DPDPA', 'FHIR R4', 'NMC', 'ICD-11', 'NLEM'].map((chip) => (
            <span
              key={chip}
              style={{
                background: 'rgba(245,158,11,0.10)',
                border: '1px solid rgba(245,158,11,0.35)',
                borderRadius: 100,
                padding: '4px 12px',
                fontFamily: MONO,
                fontSize: 11,
                fontWeight: 500,
                color: '#F59E0B',
              }}
            >
              {chip}
            </span>
          ))}
        </div>
      </Cell>

      {/* Cell 5 — reception + timeline */}
      <Cell rgb="16,185,129" span2 index={4}>
        <CellTitle large>Reception Dashboard + Patient Timeline</CellTitle>
        <p style={{ fontSize: 15, color: TEXT_SECONDARY, lineHeight: 1.6, marginBottom: 20 }}>
          From Aarogya voice intake to full longitudinal health record — every interaction
          logged, every event indexed.
        </p>
        {TIMELINE_EVENTS.map((event) => (
          <div
            key={event.type}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '8px 0',
              borderBottom: `1px solid ${BORDER}`,
            }}
          >
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: `rgba(${event.rgb}, 0.15)`,
                border: `1px solid rgba(${event.rgb}, 0.35)`,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 13,
                flexShrink: 0,
              }}
            >
              {event.icon}
            </span>
            <span style={{ fontSize: 13, fontWeight: 500, color: TEXT_PRIMARY }}>
              {event.label}
            </span>
            <span
              style={{ marginLeft: 'auto', fontFamily: MONO, fontSize: 11, color: TEXT_MUTED }}
            >
              {event.type}
            </span>
          </div>
        ))}
      </Cell>

      {/* Cell 6 — multi-tenant */}
      <Cell
        rgb="16,185,129"
        index={5}
        style={{ background: 'linear-gradient(160deg, #0B3229 0%, #0A2733 55%, #0F1629 100%)' }}
      >
        <CellTitle>Multi-Tenant SaaS</CellTitle>
        <p style={{ fontSize: 14, color: TEXT_SECONDARY, marginBottom: 20 }}>
          Enterprise-grade isolation
        </p>
        {[
          'Every query scoped by org_id',
          'Role-based API prefix enforcement',
          'Invite-only hospital onboarding',
        ].map((item) => (
          <div key={item} style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: EMERALD }}>→</span>
            <span style={{ fontSize: 13, color: TEXT_SECONDARY }}>{item}</span>
          </div>
        ))}
      </Cell>

      {/* Cell 7 — research */}
      <Cell rgb="236,72,153" index={6}>
        <CellTitle>MACS-Dx Research</CellTitle>
        <p style={{ fontSize: 14, color: TEXT_SECONDARY, marginBottom: 16 }}>
          Published research backing every claim
        </p>
        <div
          style={{
            background: 'rgba(236,72,153,0.08)',
            border: '1px solid rgba(236,72,153,0.35)',
            borderRadius: 10,
            padding: 12,
          }}
        >
          <div style={{ fontFamily: MONO, fontSize: 14, fontWeight: 700, color: '#EC4899' }}>
            r = -0.231, p &lt; 0.0001
          </div>
          <div style={{ fontSize: 12, color: TEXT_SECONDARY, marginTop: 4 }}>
            RDS predicts diagnostic uncertainty
          </div>
        </div>
      </Cell>
    </div>
  )
}
