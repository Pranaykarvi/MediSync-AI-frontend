'use client'

import Link from 'next/link'
import { BORDER, EMERALD, INTER, MONO, SURFACE, TEXT_MUTED, TEXT_PRIMARY, TEXT_SECONDARY } from './tokens'

interface Plan {
  tag: string
  tagColor: string
  price: string
  priceColor: string
  priceSuffix: string
  features: string[]
  checkColor: string
  highlighted?: boolean
}

const FREE_FEATURES = [
  'Up to 30 cases/month',
  '3 of 8 agents (NLP, Hypothesis, Drug Safety)',
  'Voice input in 12 languages',
  'Offline mode',
  'Printable prescriptions',
]

const CLINIC_FEATURES = [
  'Unlimited cases',
  'All 8 specialist agents',
  'Up to 3 doctors',
  'Analytics dashboard',
  'IDSP outbreak alerts',
  'Doctor Line voice advisory',
  'Priority support',
]

const ENTERPRISE_FEATURES = [
  'Everything in Clinic',
  'FHIR R4 EHR integration',
  'Unlimited doctors',
  'DICOM radiology pre-analysis',
  'ICU escalation scoring',
  '99.9% SLA',
]

function FeatureList({ features, checkColor }: { features: string[]; checkColor: string }) {
  return (
    <ul style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {features.map((feature) => (
        <li key={feature} style={{ display: 'flex', gap: 12 }}>
          <span style={{ color: checkColor, fontSize: 14, fontWeight: 600 }}>✓</span>
          <span style={{ fontSize: 14, color: TEXT_SECONDARY, lineHeight: 1.5 }}>{feature}</span>
        </li>
      ))}
    </ul>
  )
}

function Tag({ children, color }: { children: string; color: string }) {
  return (
    <div
      style={{
        fontFamily: MONO,
        fontSize: 11,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color,
        marginBottom: 16,
      }}
    >
      {children}
    </div>
  )
}

function Price({ value, suffix, color }: { value: string; suffix: string; color: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
      <span
        style={{
          fontFamily: INTER,
          fontWeight: 800,
          fontSize: 52,
          letterSpacing: '-0.02em',
          color,
        }}
      >
        {value}
      </span>
      <span style={{ fontSize: 15, color: TEXT_MUTED }}>{suffix}</span>
    </div>
  )
}

export function PricingSection() {
  return (
    <div className="landing-pricing-grid">
      {/* FREE */}
      <div
        style={{
          background: SURFACE,
          border: '1px solid rgba(16,185,129,0.25)',
          borderTop: '2px solid #10B981',
          borderRadius: 18,
          padding: 32,
        }}
      >
        <Tag color={EMERALD}>Rural PHC</Tag>
        <Price value="₹0" suffix="/month forever" color={TEXT_PRIMARY} />
        <div style={{ height: 1, background: BORDER, margin: '20px 0' }} />
        <FeatureList features={FREE_FEATURES} checkColor={EMERALD} />
        <Link
          href="/sign-up"
          className="landing-btn-outline"
          style={{ marginTop: 24, textDecoration: 'none' }}
        >
          Start free today
        </Link>
      </div>

      {/* CLINIC (highlighted) */}
      <div
        className="landing-price-pop"
        style={{
          position: 'relative',
          background: 'linear-gradient(160deg, #172A5C 0%, #0E2A44 45%, #0F1629 85%)',
          border: '1px solid rgba(59,130,246,0.45)',
          borderTop: '2px solid #3B82F6',
          borderRadius: 18,
          padding: 32,
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: -13,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'linear-gradient(135deg, #3B82F6, #06B6D4)',
            color: '#FFFFFF',
            fontFamily: MONO,
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            borderRadius: 100,
            padding: '5px 16px',
            whiteSpace: 'nowrap',
            boxShadow: '0 0 20px rgba(59,130,246,0.5)',
          }}
        >
          Most Popular
        </span>
        <Tag color="#3B82F6">Clinic Plan</Tag>
        <Price value="₹4,999" suffix="/month" color="#FFFFFF" />
        <div style={{ height: 1, background: 'rgba(255,255,255,0.12)', margin: '20px 0' }} />
        <FeatureList features={CLINIC_FEATURES} checkColor="#3B82F6" />
        <Link
          href="/sign-up"
          className="landing-btn-primary"
          style={{
            display: 'block',
            width: '100%',
            textAlign: 'center',
            marginTop: 24,
            padding: 13,
            textDecoration: 'none',
          }}
        >
          Start 14-day free trial
        </Link>
      </div>

      {/* ENTERPRISE */}
      <div
        style={{
          background: SURFACE,
          border: '1px solid rgba(6,182,212,0.25)',
          borderTop: '2px solid #06B6D4',
          borderRadius: 18,
          padding: 32,
        }}
      >
        <Tag color="#06B6D4">Enterprise</Tag>
        <Price value="Custom" suffix="per facility" color={TEXT_PRIMARY} />
        <div style={{ height: 1, background: BORDER, margin: '20px 0' }} />
        <FeatureList features={ENTERPRISE_FEATURES} checkColor="#06B6D4" />
        <Link
          href="/demo"
          className="landing-btn-outline"
          style={{ marginTop: 24, textDecoration: 'none' }}
        >
          Contact sales
        </Link>
      </div>
    </div>
  )
}
