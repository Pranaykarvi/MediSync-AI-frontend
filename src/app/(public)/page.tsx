import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  Building2,
  Hospital,
  Stethoscope,
  FileText,
  Brain,
  CheckCircle2,
  Mic,
  Cpu,
  ClipboardList,
  Shield,
  Zap,
  Globe,
} from 'lucide-react'
import { AgentPulseRing } from '@/components/clinical/AgentPulseRing'
import { LandingNav } from '@/components/landing/LandingNav'
import { SectionHeader } from '@/components/landing/SectionHeader'
import { AGENT_META, AGENT_IDS } from '@/types/agent'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'MediSync AI — Clinical Intelligence for India',
  description:
    'Multi-agent AI clinical decision support for every healthcare provider, from rural PHCs to urban multi-specialty hospitals.',
}

const HERO_STATS = [
  { value: '90s', label: 'Avg. case analysis' },
  { value: '8', label: 'Clinical agents' },
  { value: '12', label: 'States in pilot' },
  { value: 'ABDM', label: 'Ready integration' },
]

const TIER_CARDS = [
  {
    tier: 'Rural PHC',
    icon: Stethoscope,
    accentClass: 'text-success border-success/30 bg-success-muted',
    headline: "Expert-level decision support where specialists don't reach",
    points: [
      'Structured differential for non-specialist MOs',
      'Voice input for clinical notes in any language',
      'Simplified vitals submission for ASHA/ANM workers',
      'Critical alert escalation to district hospital',
    ],
  },
  {
    tier: 'District',
    icon: Hospital,
    accentClass: 'text-primary border-primary/30 bg-primary-muted',
    headline: 'Handle surge capacity without compromising diagnostic quality',
    points: [
      '8-agent pipeline processes a case in under 2 minutes',
      'Evidence-based differentials with guideline citations',
      'Drug interaction checking against full medication list',
      'Telemedicine referral to specialists',
    ],
  },
  {
    tier: 'Urban',
    icon: Building2,
    accentClass: 'text-accent border-accent/30 bg-accent-muted',
    headline: 'Complete clinical intelligence layer across all departments',
    points: [
      'Department-specific agent calibration',
      'Hospital operations: beds, OT, pharmacy',
      'Population analytics and diagnostic calibration',
      'Research data export in FHIR R4',
    ],
  },
]

const HOW_IT_WORKS = [
  {
    step: 1,
    icon: Mic,
    title: 'Capture clinical data',
    description:
      'Enter vitals, labs, and notes in any of 12 Indian languages — voice, text, or offline mobile sync.',
  },
  {
    step: 2,
    icon: Cpu,
    title: '8 agents analyze in parallel',
    description:
      'NLP, hypothesis, lab, drug safety, temporal, evidence, imaging, and epidemiological agents run together.',
  },
  {
    step: 3,
    icon: ClipboardList,
    title: 'Review ranked differential',
    description:
      'Evidence-backed diagnoses with confidence scores, drug warnings, and guideline citations.',
  },
]

const PRICING_TIERS = [
  {
    name: 'Rural PHC',
    price: 'Free',
    period: 'forever',
    description: 'For primary health centres and ASHA workers serving rural communities.',
    features: [
      'Up to 50 cases/month',
      'Basic differential diagnosis',
      'Vitals tracking',
      'Offline mobile app',
      'ABDM integration',
      'Hindi + regional language',
    ],
    cta: 'Get Started Free',
    ctaHref: '/sign-up',
    highlight: false,
  },
  {
    name: 'Clinic Plan',
    price: '₹4,999',
    period: '/month',
    description: 'For district hospitals and urban clinics needing full clinical intelligence.',
    features: [
      'Unlimited cases',
      'Full 8-agent pipeline',
      'Telemedicine hub',
      'Prescription builder',
      'Analytics dashboard',
      'FHIR export',
      'Priority support',
    ],
    cta: 'Start Free Trial',
    ctaHref: '/sign-up',
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: 'pricing',
    description: 'For multi-specialty hospital networks and health system integrations.',
    features: [
      'Everything in Clinic',
      'Hospital operations',
      'Multi-department',
      'Research data export',
      'Custom AI training',
      'Dedicated support',
      'SLA guarantee',
    ],
    cta: 'Contact Sales',
    ctaHref: '/sign-up',
    highlight: false,
  },
]

const agentBorderClass: Record<(typeof AGENT_IDS)[number], string> = {
  nlp: 'agent-border-nlp',
  hypothesis: 'agent-border-hypothesis',
  lab: 'agent-border-lab',
  drug: 'agent-border-drug',
  temporal: 'agent-border-temporal',
  evidence: 'agent-border-evidence',
  imaging: 'agent-border-imaging',
  epidemiological: 'agent-border-epi',
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg-base text-text-primary">
      <LandingNav />

      {/* Hero */}
      <section className="relative overflow-visible pb-24 pt-12 lg:pt-16">
        <div className="landing-hero-glow pointer-events-none absolute inset-x-0 top-0 h-[640px]" aria-hidden />
        <div className="landing-grid-bg pointer-events-none absolute inset-0 opacity-[0.4]" aria-hidden />

        <div className="landing-container relative z-10">
          <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
            <div className="text-center lg:text-left">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary-muted px-4 py-1.5 text-xs font-semibold text-primary">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" aria-hidden />
                Now in clinical pilots across 12 Indian states
              </div>

              <h1 className="text-4xl font-bold leading-[1.08] tracking-tight text-text-primary sm:text-5xl lg:text-[3.25rem]">
                Clinical intelligence for every doctor,{' '}
                <span className="bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent">
                  everywhere.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-lg leading-relaxed text-text-secondary lg:mx-0 lg:text-xl">
                8 specialized AI agents analyze each case simultaneously — from NLP extraction to
                epidemiological context. Built for rural PHCs and urban hospitals alike.
              </p>

              <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
                <Link href="/sign-up" className="landing-btn-primary w-full px-7 py-3.5 text-base sm:w-auto">
                  Request Access
                </Link>
                <Link href="/demo" className="landing-btn-secondary w-full px-7 py-3.5 text-base sm:w-auto">
                  See a Demo
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:max-w-xl">
                {HERO_STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-border-subtle bg-bg-surface/70 px-3 py-3 text-center lg:text-left"
                  >
                    <p className="text-lg font-bold text-text-primary">{stat.value}</p>
                    <p className="mt-0.5 text-[11px] leading-snug text-text-muted">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-center overflow-visible py-6 lg:justify-end">
              <div className="landing-orbit-frame">
                <AgentPulseRing variant="hero" showLabels />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Healthcare tiers */}
      <section className="landing-section landing-section-alt">
        <div className="landing-container">
          <SectionHeader
            eyebrow="For every setting"
            title="Built for every level of India's healthcare system"
            description="From a single PHC medical officer to a 2,000-bed hospital network — one platform adapts to your scale."
          />
          <div className="landing-tier-grid">
            {TIER_CARDS.map((tier) => (
              <article key={tier.tier} className="landing-tier-card">
                <div
                  className={cn(
                    'mb-5 inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-widest',
                    tier.accentClass
                  )}
                >
                  <tier.icon className="h-3.5 w-3.5" aria-hidden />
                  {tier.tier}
                </div>
                <h3 className="mb-5 text-xl font-semibold leading-snug text-text-primary">
                  {tier.headline}
                </h3>
                <ul className="mt-auto space-y-3">
                  {tier.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm leading-relaxed text-text-secondary">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Agents */}
      <section id="agents" className="landing-section">
        <div className="landing-container">
          <SectionHeader
            eyebrow="Multi-agent pipeline"
            title="8 specialized clinical agents"
            description="Each agent brings domain expertise — running in parallel for comprehensive case analysis in under 90 seconds."
          />
          <div className="landing-agent-grid">
            {AGENT_IDS.map((id) => {
              const meta = AGENT_META[id]
              return (
                <article key={id} className={cn('landing-agent-card', agentBorderClass[id])}>
                  <div
                    className="landing-agent-badge"
                    style={{
                      backgroundColor: `color-mix(in srgb, ${meta.hexColor} 18%, transparent)`,
                      color: meta.hexColor,
                    }}
                  >
                    {meta.shortName}
                  </div>
                  <h3 className="mb-2 text-base font-semibold leading-snug text-text-primary">
                    {meta.name}
                  </h3>
                  <p className="text-sm leading-relaxed text-text-secondary">{meta.description}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="landing-section landing-section-alt">
        <div className="landing-container">
          <SectionHeader
            eyebrow="Workflow"
            title="How it works"
            description="From intake to differential in under 90 seconds."
          />
          <div className="landing-steps">
            {HOW_IT_WORKS.map((item, index) => (
              <article key={item.step} className="landing-step-card">
                {index < HOW_IT_WORKS.length - 1 && (
                  <div className="landing-step-connector hidden md:block" aria-hidden />
                )}
                <div className="flex items-start gap-4">
                  <div className="landing-step-icon">
                    <item.icon className="h-5 w-5" aria-hidden />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="landing-step-number">{item.step}</span>
                      <h3 className="text-lg font-semibold text-text-primary">{item.title}</h3>
                    </div>
                    <p className="text-sm leading-relaxed text-text-secondary">{item.description}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="landing-section pb-28">
        <div className="landing-container">
          <SectionHeader
            eyebrow="Pricing"
            title="Simple, transparent pricing"
            description="Rural PHCs get full access free. Always."
          />
          <div className="landing-pricing-grid">
            {PRICING_TIERS.map((tier) => (
              <article
                key={tier.name}
                className={cn(
                  'landing-pricing-card',
                  tier.highlight && 'landing-pricing-card--highlight'
                )}
              >
                {tier.highlight && <span className="landing-pricing-badge">Most Popular</span>}

                <p className="text-xs font-bold uppercase tracking-[0.18em] text-text-muted">
                  {tier.name}
                </p>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="text-4xl font-bold tracking-tight text-text-primary">
                    {tier.price}
                  </span>
                  <span className="text-sm text-text-muted">{tier.period}</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                  {tier.description}
                </p>

                <ul className="my-7 flex-1 space-y-3 border-t border-border-subtle pt-6">
                  {tier.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm leading-snug text-text-secondary"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link
                  href={tier.ctaHref}
                  className={cn(
                    'mt-auto block w-full text-center',
                    tier.highlight ? 'landing-btn-primary py-3' : 'landing-btn-secondary py-3'
                  )}
                >
                  {tier.cta}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-y border-border-subtle bg-bg-surface/40 py-8">
        <div className="landing-container flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-sm text-text-muted">
          <span className="inline-flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" aria-hidden />
            ABDM compliant
          </span>
          <span className="inline-flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" aria-hidden />
            FHIR R4 export
          </span>
          <span className="inline-flex items-center gap-2">
            <Globe className="h-4 w-4 text-primary" aria-hidden />
            12 Indian languages
          </span>
        </div>
      </section>

      {/* CTA */}
      <section className="landing-section">
        <div className="landing-container">
          <div className="landing-cta-panel mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border-subtle bg-bg-elevated px-4 py-1.5 text-xs font-medium text-text-secondary">
              <Brain className="h-3.5 w-3.5 text-primary" aria-hidden />
              Powered by multi-agent AI
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
              Ready to transform clinical decisions at your facility?
            </h2>
            <p className="mt-4 text-base leading-relaxed text-text-secondary">
              Join healthcare providers across rural and urban India. Free for PHCs. No card required.
            </p>
            <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/sign-up" className="landing-btn-primary px-7 py-3.5">
                Request Access
              </Link>
              <Link href="/demo" className="landing-btn-secondary px-7 py-3.5">
                <FileText className="h-4 w-4" aria-hidden />
                See Live Demo
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border-subtle bg-bg-surface py-12">
        <div className="landing-container flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary">
              <span className="text-xs font-bold text-text-inverse">M</span>
            </div>
            <div>
              <span className="text-sm font-semibold text-text-primary">MediSync AI</span>
              <span className="ml-2 text-xs text-text-muted">Clinical Intelligence Platform</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-text-muted">
            <a href="#" className="transition-colors duration-fast hover:text-text-secondary">
              Privacy Policy
            </a>
            <a href="#" className="transition-colors duration-fast hover:text-text-secondary">
              Terms of Service
            </a>
            <a
              href="mailto:Pranay@asklexy.me"
              className="transition-colors duration-fast hover:text-text-secondary"
            >
              Contact
            </a>
            <span>© 2026 MediSync AI</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
