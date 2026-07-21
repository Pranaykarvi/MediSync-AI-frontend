'use client'

import { useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import Link from 'next/link'
import { BloodCellCanvas } from '@/components/landing/BloodCellCanvas'
import { HeroAgentRing } from '@/components/landing/HeroAgentRing'
import { PipelineConsole } from '@/components/landing/PipelineConsole'
import { useSectionReveal } from '@/components/landing/useSectionReveal'

/* ─── shared style tokens ─────────────────────────────────── */
const MONO = 'var(--font-jetbrains-mono), JetBrains Mono, monospace'
const INTER = 'var(--font-inter), Inter, sans-serif'

const TEXT_PRIMARY = '#F7F1EC'
const TEXT_SECONDARY = '#B0A39B'
const TEXT_MUTED = '#6E625C'
const CRIMSON = '#E0455A'
const GOLD = '#E0A94A'
const GREEN = '#5BC48A'

/* ─── data ────────────────────────────────────────────────── */
const HERO_STATS = [
  { value: '< 90s', l1: 'Analysis', l2: 'time', crimson: true },
  { value: '8', l1: 'Specialist', l2: 'agents', crimson: true },
  { value: '12', l1: 'Indian', l2: 'languages', crimson: true },
  { value: 'ABDM', l1: 'Compliant', l2: '', crimson: false },
]

const TIERS = [
  {
    accent: GREEN,
    tag: 'RURAL PHC · FREE TIER',
    title: 'Works on 2G. Works offline. Works in Hindi.',
    desc: 'Everything a village clinician needs on a low-end phone with no reliable connection.',
    bullets: [
      'Voice input in 12 Indian languages',
      'Offline-first — results cached on device',
      'Compressed on-device model for no-internet zones',
      'NLEM drug availability checking',
      'Printable prescription with QR code',
    ],
    footer: '₹0/month · No credit card',
  },
  {
    accent: '#3B82F6',
    tag: 'DISTRICT HOSPITAL · CLINIC PLAN',
    title: 'Lab correlation. Drug safety. Outbreak alerts.',
    desc: 'The full pipeline with citations, wired into your district data feeds.',
    bullets: [
      'Full 8-agent pipeline with evidence citations',
      'IDSP district outbreak data integrated',
      'Drug interaction checking against patient history',
      'Telemedicine specialist referral',
      'Department-level analytics dashboard',
    ],
    footer: '₹4,999/month · 3 doctors',
  },
  {
    accent: CRIMSON,
    tag: 'URBAN HOSPITAL · ENTERPRISE',
    title: 'Full EHR integration. Real-time ICU. FHIR R4.',
    desc: 'Deep integration for multi-specialty hospitals and affiliated medical colleges.',
    bullets: [
      'SMART on FHIR integration with Epic and Cerner',
      'Real-time vitals streaming from bedside monitors',
      'Radiology pre-analysis on DICOM uploads',
      'ICU escalation scoring with sepsis early warning',
      'Research data export for affiliated medical colleges',
    ],
    footer: 'Custom pricing · Unlimited doctors',
  },
]

const AGENTS = [
  {
    color: '#8B5CF6',
    latency: '0.8–1.2s',
    name: 'Clinical NLP Agent',
    desc: 'Parses unstructured notes and voice in 12 Indian languages. Extracts symptoms, negations, family history, and urgency signals.',
  },
  {
    color: '#3B82F6',
    latency: '1.4–2.1s',
    name: 'Hypothesis Agent',
    desc: "Generates ranked differential candidates using ICD-11 and NMC guidelines. Adjusts priors for your patient's district and current outbreak data.",
  },
  {
    color: '#06B6D4',
    latency: '0.6–1.0s',
    name: 'Lab Correlation Agent',
    desc: 'Scores each hypothesis against CBC, LFT, RFT, and vital signs. Rule-based flags for platelet <50k, CRP >100, SpO₂ <90 always fire.',
  },
  {
    color: '#F59E0B',
    latency: '0.4–0.8s',
    name: 'Drug Safety Agent',
    desc: 'Checks every drug pair, allergy, and NLEM availability in milliseconds. Flags NSAIDs in pregnancy, aminoglycosides with loop diuretics, and 40+ pairs.',
  },
  {
    color: '#10B981',
    latency: '0.5–0.9s',
    name: 'Temporal History Agent',
    desc: "Reads your patient's full case history across all past visits. Distinguishes new condition from progression, relapse, or adverse drug effect.",
  },
  {
    color: '#EC4899',
    latency: '1.8–3.2s',
    name: 'Evidence Retrieval Agent',
    desc: 'Retrieves PubMed RCTs, Cochrane reviews, and NMC guidelines per diagnosis. Quality-ranks evidence: RCT > cohort > case series > case report.',
  },
  {
    color: '#F97316',
    latency: '2.1–4.0s',
    name: 'Imaging Analysis Agent',
    desc: 'Analyzes uploaded X-rays, CT scouts, ultrasound stills, and clinical photos. Surfaces findings — consolidation, free fluid, mass lesions — as hypothesis evidence.',
  },
  {
    color: '#6366F1',
    latency: '0.3–0.6s',
    name: 'Epidemiological Agent',
    desc: 'Pulls live IDSP outbreak alerts for your patient’s district and state. Boosts dengue in Sikar. Boosts malaria in Alwar. Adjusts every prior automatically.',
  },
]

const PRICING = [
  {
    tag: 'RURAL PHC',
    tagColor: GREEN,
    price: '₹0',
    priceColor: TEXT_PRIMARY,
    period: '/month forever',
    features: [
      'Up to 30 cases/month',
      '3 of 8 agents (NLP, Hypothesis, Drug Safety)',
      'Voice input in 12 languages',
      'Offline mode',
      'Printable prescriptions',
    ],
    checkColor: GREEN,
    cta: 'Start free today',
    ctaPrimary: false,
    href: '/sign-up',
    highlight: false,
  },
  {
    tag: 'CLINIC PLAN',
    tagColor: CRIMSON,
    price: '₹4,999',
    priceColor: CRIMSON,
    period: '/month',
    features: [
      'Unlimited cases',
      'All 8 agents',
      'Up to 3 doctors',
      'Lab results integration',
      'Analytics dashboard',
      'IDSP outbreak alerts',
      'Priority support',
    ],
    checkColor: CRIMSON,
    cta: 'Start 14-day free trial',
    ctaPrimary: true,
    href: '/sign-up',
    highlight: true,
  },
  {
    tag: 'ENTERPRISE',
    tagColor: TEXT_SECONDARY,
    price: 'Custom',
    priceColor: TEXT_PRIMARY,
    period: 'per facility',
    features: [
      'Everything in Clinic',
      'FHIR R4 EHR integration',
      'Unlimited doctors',
      'Custom agent configuration',
      'Dedicated infrastructure',
      'ICMR research data export',
      '99.9% SLA',
    ],
    checkColor: TEXT_PRIMARY,
    cta: 'Contact sales',
    ctaPrimary: false,
    href: '/demo',
    highlight: false,
  },
]

const TRUST_ITEMS = [
  'ABDM INTEGRATED',
  'DPDPA COMPLIANT',
  '12 INDIAN LANGUAGES',
  'NMC GUIDELINE ALIGNED',
  'ICMR RESEARCH READY',
  '99.9% UPTIME SLA',
]

/* ═══════════════════════════════════════════════════════════
   PAGE
   ═══════════════════════════════════════════════════════════ */
export default function LandingPage() {
  return (
    <div
      className="landing-root"
      style={{ position: 'relative', minHeight: '100vh', overflowX: 'hidden' }}
    >
      <div className="landing-plasma-bg" />
      <BloodCellCanvas />

      <div className="landing-shell">
        <Nav />
        <Hero />
        <StatsStrip />
        <PipelineSection />
        <ThreeTierSection />
        <AgentsSection />
        <HowItWorksSection />
        <PricingSection />
        <TrustBar />
        <FinalCta />
        <Footer />
      </div>
    </div>
  )
}

/* ─── NAV ──────────────────────────────────────────────────── */
function Nav() {
  const links = ['Solutions', 'Platform', 'Pricing', 'Research']
  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        height: 60,
        background: 'rgba(10,6,7,0.7)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(240,150,120,0.06)',
      }}
    >
      <div
        className="landing-wrap"
        style={{ height: '100%', display: 'flex', alignItems: 'center', gap: 24 }}
      >
        <Link
          href="/"
          style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}
        >
          <span
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background:
                'radial-gradient(circle at 35% 30%, #F0596B, #C8293D 70%, #6E1220)',
              boxShadow: '0 0 16px rgba(224,69,90,0.5)',
              flexShrink: 0,
            }}
          />
          <span className="landing-display" style={{ fontSize: 18, color: TEXT_PRIMARY }}>
            MediSync{' '}
            <span style={{ fontFamily: INTER, fontWeight: 300, color: TEXT_SECONDARY }}>AI</span>
          </span>
        </Link>

        <div className="landing-nav-links" style={{ display: 'flex', gap: 28, margin: '0 auto' }}>
          {links.map((l) => (
            <NavLink key={l} label={l} />
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginLeft: 'auto' }}>
          <Link
            href="/sign-in"
            style={{ fontFamily: INTER, fontSize: 14, color: TEXT_SECONDARY, textDecoration: 'none' }}
          >
            Sign in
          </Link>
          <Link href="/demo" className="landing-btn-primary" style={{ padding: '8px 18px' }}>
            Request Demo
          </Link>
        </div>
      </div>
    </nav>
  )
}

function NavLink({ label }: { label: string }) {
  const [hover, setHover] = useState(false)
  return (
    <Link
      href="#"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        fontFamily: INTER,
        fontSize: 14,
        color: hover ? TEXT_PRIMARY : TEXT_SECONDARY,
        textDecoration: 'none',
        transition: 'color 150ms',
      }}
    >
      {label}
    </Link>
  )
}

/* ─── HERO ─────────────────────────────────────────────────── */
function Hero() {
  return (
    <section style={{ minHeight: '100vh', paddingTop: 100, paddingBottom: 40 }}>
      <div className="landing-wrap landing-hero-grid">
        {/* LEFT */}
        <div style={{ padding: '0 24px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontFamily: MONO,
              fontSize: 10,
              letterSpacing: '0.08em',
              color: TEXT_SECONDARY,
              padding: '6px 14px',
              border: '1px solid rgba(91,196,138,0.25)',
              borderRadius: 100,
              background: 'rgba(91,196,138,0.06)',
              marginBottom: 28,
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: GREEN,
                boxShadow: `0 0 8px ${GREEN}`,
                animation: 'landing-pulse-breath 2s ease-in-out infinite',
              }}
            />
            LIVE IN CLINICAL PRACTICE · 12 INDIAN STATES
          </div>

          <h1
            className="landing-display landing-hero-headline"
            style={{ fontSize: 56, lineHeight: 1.12, color: TEXT_PRIMARY, margin: 0 }}
          >
            A living diagnostic
            <br />
            organism for
            <br />
            <em style={{ color: CRIMSON, fontStyle: 'italic' }}>Indian medicine</em>
          </h1>

          <p
            style={{
              fontFamily: INTER,
              fontSize: 18,
              lineHeight: 1.6,
              color: TEXT_SECONDARY,
              maxWidth: 440,
              marginTop: 20,
            }}
          >
            Eight specialist AI agents work in parallel — reading notes, correlating labs, checking
            drug interactions, and surfacing a ranked differential in under 90 seconds.
          </p>

          <div
            style={{
              display: 'flex',
              gap: 14,
              alignItems: 'center',
              flexWrap: 'wrap',
              marginTop: 36,
            }}
          >
            <Link href="/sign-up" className="landing-btn-primary">
              Start free for your PHC
            </Link>
            <Link href="/demo" className="landing-btn-secondary">
              See a live case
            </Link>
            <span style={{ fontFamily: MONO, fontSize: 10, color: TEXT_MUTED }}>
              No setup required · Works on 2G
            </span>
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 28 }}>
            {['ABDM INTEGRATED', 'DPDPA COMPLIANT', '12 INDIAN LANGUAGES', 'ICD-11'].map((c) => (
              <span
                key={c}
                style={{
                  fontFamily: MONO,
                  fontSize: 10,
                  padding: '4px 10px',
                  border: '1px solid rgba(240,150,120,0.12)',
                  borderRadius: 4,
                  color: TEXT_MUTED,
                }}
              >
                {c}
              </span>
            ))}
          </div>
        </div>

        {/* RIGHT */}
        <div
          className="landing-hero-ring-wrap"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}
        >
          <HeroAgentRing />
        </div>
      </div>
    </section>
  )
}

/* ─── STATS STRIP ──────────────────────────────────────────── */
function StatsStrip() {
  const { ref, visible } = useSectionReveal()
  return (
    <section
      ref={ref as RefObject<HTMLElement>}
      className={visible ? 'landing-section-visible' : 'landing-section-hidden'}
      style={{ marginTop: 80 }}
    >
      <div className="landing-wrap">
        <div className="landing-glass landing-stats-grid" style={{ padding: '32px 48px' }}>
          {HERO_STATS.map((s, i) => (
            <div
              key={s.l1}
              style={{
                textAlign: 'center',
                padding: '4px 16px',
                borderLeft: i === 0 ? 'none' : '1px solid rgba(240,150,120,0.08)',
              }}
            >
              <div
                className="landing-display"
                style={{
                  fontSize: 48,
                  fontStyle: 'italic',
                  color: s.crimson ? CRIMSON : TEXT_PRIMARY,
                  lineHeight: 1,
                }}
              >
                {s.value}
              </div>
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 11,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: TEXT_SECONDARY,
                  marginTop: 12,
                }}
              >
                {s.l1}
              </div>
              {s.l2 && (
                <div style={{ fontFamily: MONO, fontSize: 11, color: TEXT_MUTED, marginTop: 2 }}>
                  {s.l2}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─── REVEAL WRAPPER + SECTION HEADER ──────────────────────── */
function RevealSection({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  const { ref, visible } = useSectionReveal()
  return (
    <section
      ref={ref as RefObject<HTMLElement>}
      className={`landing-section-pad ${visible ? 'landing-section-visible' : 'landing-section-hidden'}`}
      style={style}
    >
      <div className="landing-wrap">{children}</div>
    </section>
  )
}

function SectionHeader({
  eyebrow,
  eyebrowColor = TEXT_SECONDARY,
  headline,
  sub,
  subMaxWidth,
  marginBottom = 48,
}: {
  eyebrow?: string
  eyebrowColor?: string
  headline: string
  sub?: string
  subMaxWidth?: number
  marginBottom?: number
}) {
  return (
    <div style={{ textAlign: 'center', marginBottom }}>
      {eyebrow && (
        <div
          style={{
            fontFamily: MONO,
            fontSize: 11,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: eyebrowColor,
            marginBottom: 16,
          }}
        >
          {eyebrow}
        </div>
      )}
      <h2 className="landing-display" style={{ fontSize: 42, color: TEXT_PRIMARY, margin: 0 }}>
        {headline}
      </h2>
      {sub && (
        <p
          style={{
            fontFamily: INTER,
            fontSize: 17,
            lineHeight: 1.6,
            color: TEXT_SECONDARY,
            maxWidth: subMaxWidth ?? 640,
            margin: '16px auto 0',
          }}
        >
          {sub}
        </p>
      )}
    </div>
  )
}

/* ─── LIVE PIPELINE CONSOLE ────────────────────────────────── */
function PipelineSection() {
  return (
    <RevealSection>
      <SectionHeader
        eyebrow="WATCH THE AGENTS WORK"
        eyebrowColor={CRIMSON}
        headline="Every case. Eight minds. One answer."
        sub="A 67-year-old male presents with acute chest tightness. Watch MediSync's eight agents analyze in real time."
      />
      <div style={{ maxWidth: 860, margin: '0 auto' }}>
        <PipelineConsole />
      </div>
    </RevealSection>
  )
}

/* ─── THREE-TIER VALUE PROP ────────────────────────────────── */
function ThreeTierSection() {
  return (
    <RevealSection>
      <SectionHeader
        eyebrow="BUILT FOR EVERY TIER"
        headline="From a village clinic to a 500-bed hospital"
        marginBottom={56}
      />
      <div className="landing-tier-grid">
        {TIERS.map((tier) => (
          <div
            key={tier.tag}
            className="landing-glass"
            style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
          >
            <div style={{ height: 3, background: tier.accent }} />
            <div style={{ padding: 28, display: 'flex', flexDirection: 'column', flex: 1 }}>
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 10,
                  letterSpacing: '0.08em',
                  color: tier.accent,
                  marginBottom: 14,
                }}
              >
                {tier.tag}
              </div>
              <h3 className="landing-display" style={{ fontSize: 24, color: TEXT_PRIMARY, margin: 0 }}>
                {tier.title}
              </h3>
              <p
                style={{
                  fontFamily: INTER,
                  fontSize: 14,
                  lineHeight: 1.6,
                  color: TEXT_SECONDARY,
                  marginTop: 10,
                }}
              >
                {tier.desc}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18, flex: 1 }}>
                {tier.bullets.map((b) => (
                  <Bullet key={b} color={tier.accent} symbol="→" text={b} />
                ))}
              </div>
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 11,
                  color: tier.accent,
                  marginTop: 22,
                  paddingTop: 16,
                  borderTop: '1px solid rgba(240,150,120,0.08)',
                }}
              >
                {tier.footer}
              </div>
            </div>
          </div>
        ))}
      </div>
    </RevealSection>
  )
}

function Bullet({ color, symbol, text }: { color: string; symbol: string; text: string }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
      <span style={{ color, flexShrink: 0, fontSize: 13, lineHeight: 1.5, fontWeight: 600 }}>
        {symbol}
      </span>
      <span style={{ fontFamily: INTER, fontSize: 14, lineHeight: 1.5, color: TEXT_SECONDARY }}>
        {text}
      </span>
    </div>
  )
}

/* ─── THE 8 AGENTS ─────────────────────────────────────────── */
function AgentsSection() {
  return (
    <RevealSection>
      <SectionHeader
        eyebrow="THE EIGHT SPECIALISTS"
        headline="Eight cells. Eight specialisations."
        sub="Each agent is a specialist. Each has a color, a role, and a job. Together they form a consensus. Independently they can disagree."
        subMaxWidth={560}
        marginBottom={56}
      />
      <div className="landing-agents-grid">
        {AGENTS.map((a) => (
          <AgentCard key={a.name} agent={a} />
        ))}
      </div>
    </RevealSection>
  )
}

function AgentCard({ agent }: { agent: (typeof AGENTS)[number] }) {
  const [hover, setHover] = useState(false)
  return (
    <div
      className="landing-glass"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        padding: 24,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
        borderColor: hover ? `${agent.color}66` : undefined,
        boxShadow: hover ? `0 0 20px ${agent.color}1a` : undefined,
        transition: 'border-color 200ms, box-shadow 200ms',
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: '50%',
          background: `radial-gradient(circle at 35% 30%, ${agent.color}, ${agent.color}55 70%, ${agent.color}22)`,
          boxShadow: `0 0 18px ${agent.color}55`,
          animation: 'landing-organelle-pulse 3s ease-in-out infinite',
        }}
      />

      <span
        style={{
          fontFamily: MONO,
          fontSize: 10,
          padding: '2px 8px',
          border: `1px solid ${agent.color}4d`,
          borderRadius: 4,
          color: agent.color,
          marginTop: 12,
          alignSelf: 'flex-start',
        }}
      >
        {agent.latency}
      </span>

      <h3
        className="landing-display"
        style={{ fontSize: 18, color: TEXT_PRIMARY, marginTop: 10, marginBottom: 0 }}
      >
        {agent.name}
      </h3>
      <p
        style={{
          fontFamily: INTER,
          fontSize: 13,
          lineHeight: 1.5,
          color: TEXT_SECONDARY,
          marginTop: 6,
          marginBottom: 16,
          flex: 1,
        }}
      >
        {agent.desc}
      </p>

      <div
        style={{
          height: 2,
          borderRadius: 1,
          background: `linear-gradient(90deg, ${agent.color}, transparent)`,
        }}
      />
    </div>
  )
}

/* ─── HOW IT WORKS ─────────────────────────────────────────── */
function HowItWorksSection() {
  return (
    <RevealSection>
      <SectionHeader eyebrow="THE PROCESS" headline="Three steps. Under 90 seconds." marginBottom={64} />
      <div className="landing-steps-grid" style={{ alignItems: 'stretch' }}>
        <StepCard
          num="01"
          title="Input your case"
          desc="Voice note, typed history, uploaded labs, or FHIR pull. Any combination. Aarogya, our intake agent, speaks 12 Indian languages."
          anim={<DiffusionAnim />}
        />
        <StepCard
          num="02"
          title="Eight agents analyze in parallel"
          desc="Every specialist fires simultaneously. NLP reads your notes while Lab correlates values while Evidence searches PubMed. No waiting in line."
          anim={<MitosisAnim />}
        />
        <StepCard
          num="03"
          title="Ranked differential surfaces"
          desc="Weighted Evidential Consensus synthesizes all eight outputs. Every diagnosis is cited. Every confidence score is earned."
          anim={<BarsAnim />}
        />
      </div>
    </RevealSection>
  )
}

function StepCard({
  num,
  title,
  desc,
  anim,
}: {
  num: string
  title: string
  desc: string
  anim: ReactNode
}) {
  return (
    <div className="landing-glass" style={{ padding: 28, display: 'flex', flexDirection: 'column' }}>
      <div
        style={{
          height: 120,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 20,
          position: 'relative',
        }}
      >
        {anim}
      </div>
      <div style={{ fontFamily: MONO, fontSize: 32, color: CRIMSON, opacity: 0.4 }}>{num}</div>
      <h3
        className="landing-display"
        style={{ fontSize: 22, color: TEXT_PRIMARY, marginTop: 8, marginBottom: 0 }}
      >
        {title}
      </h3>
      <p style={{ fontFamily: INTER, fontSize: 14, lineHeight: 1.6, color: TEXT_SECONDARY, marginTop: 10 }}>
        {desc}
      </p>
    </div>
  )
}

// Step 01 — two molecules crossing a dashed membrane
function DiffusionAnim() {
  return (
    <div style={{ position: 'relative', width: 160, height: 80 }}>
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: '50%',
          width: 1,
          borderLeft: '1px dashed rgba(240,150,120,0.3)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 20,
          left: '50%',
          marginLeft: -8,
          width: 16,
          height: 16,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 30%, #F0596B, #C8293D)',
          boxShadow: '0 0 12px rgba(224,69,90,0.5)',
          animation: 'landing-diffuse-right 3.4s ease-in-out infinite',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 46,
          left: '50%',
          marginLeft: -6,
          width: 12,
          height: 12,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 30%, #06B6D4, #0E7490)',
          boxShadow: '0 0 12px rgba(6,182,212,0.5)',
          animation: 'landing-diffuse-left 3.4s ease-in-out infinite',
        }}
      />
    </div>
  )
}

// Step 02 — one nucleus divides into two (mitosis) with a pinching membrane
function MitosisAnim() {
  const nucleus = (anim: string): CSSProperties => ({
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 26,
    height: 26,
    marginLeft: -13,
    marginTop: -13,
    borderRadius: '50%',
    background: 'radial-gradient(circle at 36% 30%, #F0596B, #C7283B 55%, #7A1622)',
    boxShadow: '0 0 16px rgba(224,69,90,0.55)',
    animation: `${anim} 2.8s ease-in-out infinite alternate`,
  })
  return (
    <div style={{ position: 'relative', width: 120, height: 60 }}>
      {/* Pinching membrane connecting the two daughter cells */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: 46,
          height: 30,
          marginLeft: -23,
          marginTop: -15,
          borderRadius: '50%',
          border: '1px solid rgba(224,69,90,0.4)',
          background: 'rgba(224,69,90,0.06)',
          animation: 'landing-membrane-pinch 2.8s ease-in-out infinite alternate',
        }}
      />
      {/* Two daughter nuclei — start overlapped, drift apart, then rejoin */}
      <div style={nucleus('landing-mitosis-left')} />
      <div style={nucleus('landing-mitosis-right')} />
    </div>
  )
}

// Step 03 — confidence bars growing, tallest on top
function BarsAnim() {
  const bars = [
    { w: '92%', color: CRIMSON, delay: '0s' },
    { w: '46%', color: GOLD, delay: '0.15s' },
    { w: '28%', color: '#F97316', delay: '0.3s' },
  ]
  return (
    <div style={{ width: 150, display: 'flex', flexDirection: 'column', gap: 12 }}>
      {bars.map((b, i) => (
        <div
          key={i}
          style={{ height: 8, background: 'rgba(240,150,120,0.08)', borderRadius: 4, overflow: 'hidden' }}
        >
          <div
            style={
              {
                height: '100%',
                borderRadius: 4,
                background: `linear-gradient(90deg, ${b.color}, ${b.color}66)`,
                '--bar-target-width': b.w,
                width: b.w,
                animation: `landing-bar-grow 1.4s cubic-bezier(0.16,1,0.3,1) ${b.delay} infinite alternate`,
              } as CSSProperties
            }
          />
        </div>
      ))}
    </div>
  )
}

/* ─── PRICING ──────────────────────────────────────────────── */
function PricingSection() {
  return (
    <RevealSection>
      <SectionHeader
        headline="Pricing built for India"
        sub="Rural PHC doctors pay nothing. Urban hospitals pay for what they use."
        marginBottom={56}
      />
      <div className="landing-pricing-grid">
        {PRICING.map((p) => (
          <div
            key={p.tag}
            className="landing-glass"
            style={{
              padding: 32,
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
              border: p.highlight ? '1px solid rgba(224,69,90,0.35)' : undefined,
              boxShadow: p.highlight ? '0 0 40px rgba(224,69,90,0.12)' : undefined,
            }}
          >
            {p.highlight && (
              <span
                style={{
                  position: 'absolute',
                  top: -12,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  fontFamily: MONO,
                  fontSize: 10,
                  background: CRIMSON,
                  color: 'white',
                  padding: '3px 12px',
                  borderRadius: 100,
                  whiteSpace: 'nowrap',
                }}
              >
                MOST POPULAR
              </span>
            )}
            <div style={{ fontFamily: MONO, fontSize: 10, letterSpacing: '0.08em', color: p.tagColor }}>
              {p.tag}
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 12 }}>
              <span
                className="landing-display"
                style={{ fontSize: 52, fontStyle: 'italic', color: p.priceColor }}
              >
                {p.price}
              </span>
              <span style={{ fontFamily: INTER, fontSize: 14, color: TEXT_SECONDARY }}>{p.period}</span>
            </div>
            <div style={{ height: 1, background: 'rgba(240,150,120,0.08)', margin: '20px 0' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
              {p.features.map((f) => (
                <Bullet key={f} color={p.checkColor} symbol="✓" text={f} />
              ))}
            </div>
            <Link
              href={p.href}
              className={p.ctaPrimary ? 'landing-btn-primary' : 'landing-btn-secondary'}
              style={{ width: '100%', marginTop: 24, textAlign: 'center', justifyContent: 'center' }}
            >
              {p.cta}
            </Link>
          </div>
        ))}
      </div>
    </RevealSection>
  )
}

/* ─── TRUST BAR ────────────────────────────────────────────── */
function TrustBar() {
  const { ref, visible } = useSectionReveal()
  return (
    <section
      ref={ref as RefObject<HTMLElement>}
      className={visible ? 'landing-section-visible' : 'landing-section-hidden'}
      style={{
        padding: '48px 0',
        borderTop: '1px solid rgba(240,150,120,0.08)',
        borderBottom: '1px solid rgba(240,150,120,0.08)',
      }}
    >
      <div
        className="landing-wrap"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 12,
          fontFamily: MONO,
          fontSize: 11,
          letterSpacing: '0.1em',
          color: TEXT_MUTED,
          textAlign: 'center',
        }}
      >
        {TRUST_ITEMS.map((item, i) => (
          <span key={item} style={{ display: 'inline-flex', gap: 12 }}>
            {i > 0 && <span style={{ color: 'rgba(240,150,120,0.2)' }}>·</span>}
            {item}
          </span>
        ))}
      </div>
    </section>
  )
}

/* ─── FINAL CTA ────────────────────────────────────────────── */
function FinalCta() {
  return (
    <RevealSection>
      <div style={{ maxWidth: 860, margin: '0 auto' }}>
        <div
          className="landing-glass"
          style={{
            padding: 64,
            textAlign: 'center',
            boxShadow: '0 0 80px rgba(224,69,90,0.15)',
            border: '1px solid rgba(224,69,90,0.2)',
          }}
        >
          <div
            style={{
              fontFamily: MONO,
              fontSize: 11,
              letterSpacing: '0.1em',
              color: CRIMSON,
              marginBottom: 16,
            }}
          >
            START TODAY
          </div>
          <h2
            className="landing-display"
            style={{ fontSize: 44, fontStyle: 'italic', color: TEXT_PRIMARY, margin: 0 }}
          >
            Your next patient deserves eight specialists.
          </h2>
          <p
            style={{
              fontFamily: INTER,
              fontSize: 17,
              lineHeight: 1.6,
              color: TEXT_SECONDARY,
              maxWidth: 480,
              margin: '16px auto 0',
            }}
          >
            Free for rural PHC doctors. No credit card. No setup. Works on 2G.
          </p>
          <div
            style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', marginTop: 36 }}
          >
            <Link href="/sign-up" className="landing-btn-primary">
              Start free for your PHC
            </Link>
            <Link href="/demo" className="landing-btn-secondary">
              Book a hospital demo
            </Link>
          </div>
        </div>
      </div>
    </RevealSection>
  )
}

/* ─── FOOTER ───────────────────────────────────────────────── */
function Footer() {
  const badge: CSSProperties = {
    fontFamily: MONO,
    fontSize: 10,
    padding: '3px 8px',
    border: '1px solid rgba(240,150,120,0.15)',
    borderRadius: 4,
    color: TEXT_MUTED,
  }
  return (
    <footer style={{ borderTop: '1px solid rgba(240,150,120,0.08)' }}>
      <div className="landing-wrap" style={{ padding: '40px 24px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 24,
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 35% 30%, #F0596B, #C8293D 70%)',
                flexShrink: 0,
              }}
            />
            <span style={{ fontFamily: INTER, fontSize: 13, color: TEXT_MUTED }}>
              Clinical intelligence for Indian medicine
            </span>
          </div>

          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            {['Privacy', 'Terms', 'ABDM Policy', 'Contact'].map((l) => (
              <Link
                key={l}
                href="#"
                style={{ fontFamily: INTER, fontSize: 13, color: TEXT_SECONDARY, textDecoration: 'none' }}
              >
                {l}
              </Link>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <span style={badge}>ABDM</span>
            <span style={badge}>DPDPA</span>
            <span style={badge}>FHIR R4</span>
          </div>
        </div>

        <div
          style={{
            fontFamily: MONO,
            fontSize: 10,
            color: TEXT_MUTED,
            marginTop: 28,
            paddingTop: 20,
            borderTop: '1px solid rgba(240,150,120,0.06)',
          }}
        >
          © 2026 MediSync AI. Built for India.
        </div>
      </div>
    </footer>
  )
}
