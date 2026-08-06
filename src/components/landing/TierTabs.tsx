'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { AGENT_LIST, BORDER, EMERALD, INTER, MONO, SURFACE, TEXT_MUTED, TEXT_PRIMARY, TEXT_SECONDARY } from './tokens'

interface Tier {
  id: string
  label: string
  accent: string
  accentRgb: string
  badge: string
  h3: string
  features: string[]
  cta: string
  ctaHref: string
}

const TIERS: Tier[] = [
  {
    id: 'rural',
    label: 'Rural PHC',
    accent: '#10B981',
    accentRgb: '16,185,129',
    badge: 'FREE TIER · ₹0/month',
    h3: 'Works on 2G. Works offline. Works in Hindi.',
    features: [
      'Voice input in 12 Indian languages',
      'Offline-first — results cached on device',
      'Compressed on-device model for no-internet zones',
      'NLEM drug checking against essential medicines list',
      'Printable prescription with ICD-11 code + QR',
      'No setup — scan QR code and start',
    ],
    cta: 'Start free today →',
    ctaHref: '/sign-up',
  },
  {
    id: 'district',
    label: 'District Hospital',
    accent: '#3B82F6',
    accentRgb: '59,130,246',
    badge: 'CLINIC PLAN · ₹4,999/month',
    h3: 'Full pipeline. Lab correlation. Outbreak alerts.',
    features: [
      'All 8 specialist agents',
      'IDSP district outbreak data integrated',
      'Drug interaction checking vs patient history',
      'Telemedicine specialist referral',
      'Department-level analytics dashboard',
      'Doctor Line voice advisory for physicians',
    ],
    cta: 'Start 14-day free trial →',
    ctaHref: '/sign-up',
  },
  {
    id: 'enterprise',
    label: 'Urban Enterprise',
    accent: '#06B6D4',
    accentRgb: '6,182,212',
    badge: 'ENTERPRISE · Custom pricing',
    h3: 'FHIR R4. EHR integration. ICU-grade monitoring.',
    features: [
      'SMART on FHIR integration',
      'Real-time vitals streaming from bedside monitors',
      'DICOM radiology pre-analysis',
      'ICU escalation scoring with sepsis early warning',
      'Audit log — immutable, no UPDATE/DELETE',
      'Research data export for medical colleges',
    ],
    cta: 'Contact sales →',
    ctaHref: '/demo',
  },
]

/* ── Right-side visuals ──────────────────────────────────── */

const visualCard: CSSProperties = {
  background: SURFACE,
  border: `1px solid ${BORDER}`,
  borderRadius: 14,
  padding: 20,
  maxWidth: 400,
  marginInline: 'auto',
  width: '100%',
}

function RuralVisual() {
  return (
    <div
      style={{
        ...visualCard,
        border: '1px solid rgba(16,185,129,0.30)',
        boxShadow: '0 0 40px rgba(16,185,129,0.10), 0 24px 48px rgba(0,0,0,0.4)',
      }}
    >
      <div className="landing-label" style={{ fontSize: 10, marginBottom: 12 }}>
        Aarogya · Voice Intake · Hindi
      </div>
      <div
        style={{
          background: 'rgba(255,255,255,0.05)',
          borderRadius: 10,
          padding: '10px 12px',
          fontSize: 13,
          color: TEXT_PRIMARY,
          lineHeight: 1.5,
        }}
      >
        बुखार कब से है? खांसी में बलगम आता है?
      </div>
      <div
        style={{
          marginTop: 8,
          background: 'rgba(16,185,129,0.10)',
          border: '1px solid rgba(16,185,129,0.25)',
          borderRadius: 10,
          padding: '10px 12px',
          fontSize: 13,
          color: TEXT_SECONDARY,
          lineHeight: 1.5,
        }}
      >
        तीन हफ़्ते से बुखार है, रात को पसीना आता है…
      </div>
      <div
        style={{
          marginTop: 12,
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: MONO,
          fontSize: 10,
          color: TEXT_MUTED,
        }}
      >
        <span>OFFLINE CACHE · 2G OK</span>
        <span style={{ color: EMERALD }}>● RECORDING</span>
      </div>
    </div>
  )
}

function DistrictVisual() {
  return (
    <div
      style={{
        ...visualCard,
        border: '1px solid rgba(59,130,246,0.30)',
        boxShadow: '0 0 40px rgba(59,130,246,0.10), 0 24px 48px rgba(0,0,0,0.4)',
      }}
    >
      <div className="landing-label" style={{ fontSize: 10, marginBottom: 12 }}>
        Case Workspace · Live
      </div>
      {AGENT_LIST.slice(0, 4).map((agent) => (
        <div
          key={agent.name}
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0' }}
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
          <span style={{ fontSize: 12, fontWeight: 500, color: TEXT_SECONDARY }}>
            {agent.name}
          </span>
          <span
            style={{ marginLeft: 'auto', fontFamily: MONO, fontSize: 11, color: EMERALD }}
          >
            ✓ {agent.time}
          </span>
        </div>
      ))}
      <div style={{ height: 1, background: BORDER, margin: '10px 0' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, flex: 1 }}>
          Possible NSTEMI
        </span>
        <span
          style={{ width: 96, height: 6, background: 'rgba(255,255,255,0.07)', borderRadius: 100 }}
        >
          <span
            style={{
              display: 'block',
              width: '91%',
              height: '100%',
              background: 'linear-gradient(90deg, #3B82F666, #3B82F6)',
              boxShadow: '0 0 8px rgba(59,130,246,0.5)',
              borderRadius: 100,
            }}
          />
        </span>
        <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 700, color: '#3B82F6' }}>
          91%
        </span>
      </div>
      <div style={{ marginTop: 10, fontFamily: MONO, fontSize: 11, color: '#F59E0B' }}>
        ⚠ IDSP: DENGUE RISING IN SIKAR DISTRICT
      </div>
    </div>
  )
}

function EnterpriseVisual() {
  const vitals = [
    { label: 'HR', value: '102 bpm', warn: false },
    { label: 'BP', value: '140/90', warn: true },
    { label: 'SpO₂', value: '91%', warn: true },
    { label: 'Temp', value: '38.4°C', warn: true },
  ]
  return (
    <div
      style={{
        ...visualCard,
        border: '1px solid rgba(6,182,212,0.30)',
        boxShadow: '0 0 40px rgba(6,182,212,0.10), 0 24px 48px rgba(0,0,0,0.4)',
      }}
    >
      <div className="landing-label" style={{ fontSize: 10, marginBottom: 12 }}>
        ICU Bed 4 · Real-time Vitals
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {vitals.map((vital) => (
          <div
            key={vital.label}
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: `1px solid ${BORDER}`,
              borderRadius: 8,
              padding: 10,
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 10, color: TEXT_MUTED }}>{vital.label}</div>
            <div
              style={{
                fontFamily: MONO,
                fontSize: 16,
                fontWeight: 700,
                color: vital.warn ? '#F59E0B' : TEXT_PRIMARY,
                marginTop: 2,
              }}
            >
              {vital.value}
            </div>
          </div>
        ))}
      </div>
      <div
        style={{
          marginTop: 12,
          background: 'rgba(245,158,11,0.10)',
          border: '1px solid rgba(245,158,11,0.30)',
          borderRadius: 8,
          padding: '8px 12px',
          fontFamily: MONO,
          fontSize: 11,
          color: '#F59E0B',
        }}
      >
        ESCALATION 7.2 — SEPSIS EARLY WARNING
      </div>
      <div style={{ marginTop: 10, fontFamily: MONO, fontSize: 10, color: TEXT_MUTED }}>
        FHIR R4 · DICOM · IMMUTABLE AUDIT LOG
      </div>
    </div>
  )
}

const VISUALS: Record<string, ReactNode> = {
  rural: <RuralVisual />,
  district: <DistrictVisual />,
  enterprise: <EnterpriseVisual />,
}

export function TierTabs() {
  const [activeId, setActiveId] = useState(TIERS[0].id)
  const reduced = useReducedMotion()
  const active = TIERS.find((tier) => tier.id === activeId) ?? TIERS[0]

  return (
    <div>
      {/* Tab row */}
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <div
          style={{
            display: 'inline-flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 4,
            padding: 6,
            borderRadius: 13,
            background: SURFACE,
            border: `1px solid ${BORDER}`,
          }}
        >
          {TIERS.map((tier) => (
            <button
              key={tier.id}
              type="button"
              onClick={() => setActiveId(tier.id)}
              className={`landing-tab ${tier.id === activeId ? 'landing-tab--active' : ''}`}
            >
              {tier.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.25 }}
        >
          <div className="landing-tier-cols">
            <div>
              <span
                style={{
                  display: 'inline-block',
                  fontFamily: MONO,
                  fontSize: 11,
                  letterSpacing: '0.06em',
                  borderRadius: 100,
                  padding: '4px 12px',
                  background: `rgba(${active.accentRgb}, 0.10)`,
                  border: `1px solid rgba(${active.accentRgb}, 0.35)`,
                  color: active.accent,
                }}
              >
                {active.badge}
              </span>
              <h3
                style={{
                  fontFamily: INTER,
                  fontWeight: 700,
                  fontSize: 30,
                  letterSpacing: '-0.02em',
                  lineHeight: 1.25,
                  color: TEXT_PRIMARY,
                  margin: '16px 0',
                }}
              >
                {active.h3}
              </h3>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {active.features.map((feature) => (
                  <li key={feature} style={{ display: 'flex', gap: 12 }}>
                    <span style={{ color: active.accent, fontSize: 14, fontWeight: 600 }}>✓</span>
                    <span style={{ fontSize: 15, color: TEXT_SECONDARY, lineHeight: 1.5 }}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
              <Link
                href={active.ctaHref}
                style={{
                  display: 'inline-block',
                  marginTop: 24,
                  fontSize: 14,
                  fontWeight: 600,
                  color: active.accent,
                }}
              >
                {active.cta}
              </Link>
            </div>
            <div>{VISUALS[active.id]}</div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
