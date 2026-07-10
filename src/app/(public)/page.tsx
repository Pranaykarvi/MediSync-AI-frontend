import type { Metadata } from 'next'
import { DemoRequestForm } from '@/components/landing/DemoRequestForm'
import Link from 'next/link'
import Image from 'next/image'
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
  ArrowUpRight,
  Activity,
} from 'lucide-react'
import { AgentPulseRing } from '@/components/clinical/AgentPulseRing'
import { LandingNav } from '@/components/landing/LandingNav'
import { Reveal, RevealGroup, RevealItem } from '@/components/landing/Reveal'
import { LiveDemoPanel } from '@/components/landing/LiveDemoPanel'
import { AGENT_META, AGENT_IDS } from '@/types/agent'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'MediSync AI — Clinical Intelligence for India',
  description:
    'Multi-agent AI clinical decision support for every healthcare provider, from rural PHCs to urban multi-specialty hospitals.',
}

const HERO_STATS = [
  { value: '< 90s', label: 'Full case analysis' },
  { value: '8', label: 'Clinical agents' },
  { value: '12', label: 'States in pilot' },
  { value: 'ABDM', label: 'Compliant' },
]

const TIER_CARDS = [
  {
    tier: 'Rural PHC',
    icon: Stethoscope,
    badgeClass: 'text-success border-success/30 bg-background',
    headline: "Expert-level decision support where specialists don't reach",
    points: [
      'Structured differential for non-specialist MOs',
      'Voice input in 12 Indian languages',
      'Critical alert escalation to district hospital',
      'Offline mobile app for low-connectivity areas',
    ],
  },
  {
    tier: 'District Hospital',
    icon: Hospital,
    badgeClass: 'text-foreground border-border-primary bg-background',
    headline: 'Handle surge capacity without compromising diagnostic quality',
    points: [
      '8-agent pipeline processes a case in under 90 seconds',
      'Evidence-backed differentials with guideline citations',
      'Drug interaction checking against full medication list',
      'Telemedicine referral integration',
    ],
  },
  {
    tier: 'Urban Multi-Specialty',
    icon: Building2,
    badgeClass: 'text-foreground border-border-primary bg-background',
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
    step: '01',
    icon: Mic,
    title: 'Capture clinical data',
    description:
      'Enter vitals, labs, and notes in any of 12 Indian languages — voice, text, or offline mobile sync.',
    detail: 'NLP extraction begins immediately',
  },
  {
    step: '02',
    icon: Cpu,
    title: '8 agents analyze in parallel',
    description:
      'NLP, hypothesis, lab, drug safety, temporal, evidence, imaging, and epidemiological agents run simultaneously.',
    detail: 'Full pipeline in < 90 seconds',
  },
  {
    step: '03',
    icon: ClipboardList,
    title: 'Review ranked differential',
    description:
      'Evidence-backed diagnoses with confidence scores, drug warnings, and cited guidelines ready for the doctor.',
    detail: 'ICD-11 coded, audit-ready',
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
    cta: 'Request a Demo',
    ctaHref: '#request-demo',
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
    cta: 'Request a Demo',
    ctaHref: '#request-demo',
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: 'pricing',
    description: 'For multi-specialty hospital networks and health system integrations.',
    features: [
      'Everything in Clinic',
      'Hospital operations module',
      'Multi-department calibration',
      'Research data export',
      'Custom AI training',
      'Dedicated support + SLA',
    ],
    cta: 'Request a Demo',
    ctaHref: '#request-demo',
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

const AGENT_ACCURACY: Record<(typeof AGENT_IDS)[number], string> = {
  nlp: '96.4%',
  hypothesis: '89.1%',
  lab: '94.7%',
  drug: '99.2%',
  temporal: '91.3%',
  evidence: '87.8%',
  imaging: '88.5%',
  epidemiological: '83.6%',
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <LandingNav />

      {/* ── Hero ──────────────────────────────────────────────── */}
      <section className="relative overflow-visible pb-28 pt-14 lg:pt-20">
        <div className="landing-grid-bg pointer-events-none absolute inset-0 opacity-[0.35]" aria-hidden />

        <div className="landing-container relative z-10">
          <div className="grid items-center gap-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
            <div>
              <Reveal delay={0} y={16}>
                <div className="mb-7 inline-flex items-center gap-2.5 rounded-md border border-border-primary bg-surface-secondary px-4 py-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-foreground opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-foreground" />
                  </span>
                  <span className="text-[11px] font-semibold tracking-wide text-foreground">
                    Live in clinical pilots across 12 Indian states
                  </span>
                </div>
              </Reveal>

              <Reveal delay={0.08}>
                <h1 className="max-w-xl font-display text-5xl font-bold leading-[1.06] tracking-tight text-foreground lg:text-[3.5rem]">
                  Clinical intelligence for every doctor, everywhere in India.
                </h1>
              </Reveal>

              <Reveal delay={0.18}>
                <p className="mt-6 max-w-lg text-lg leading-relaxed text-secondary">
                  8 specialized AI agents analyze each case simultaneously — from NLP extraction to
                  epidemiological context — in under 90 seconds.
                </p>
              </Reveal>

              <Reveal delay={0.28}>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a href="#request-demo" className="landing-btn-primary px-6 py-3 text-sm">
                    Request a Demo
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </a>
                  <Link href="/demo" className="landing-btn-secondary px-6 py-3 text-sm">
                    See a Live Demo
                  </Link>
                </div>
              </Reveal>

              {/* Stats row — single connected panel */}
              <Reveal delay={0.38}>
                <div className="mt-10 flex max-w-lg divide-x divide-border-secondary overflow-hidden rounded-xl border border-border-secondary bg-background/80">
                  {HERO_STATS.map((stat) => (
                    <div key={stat.label} className="flex-1 px-4 py-3.5 first:pl-5 last:pr-5">
                      <p
                        className={cn(
                          'text-xl font-bold tracking-tight text-foreground',
                          stat.value !== 'ABDM' && 'font-mono'
                        )}
                      >
                        {stat.value}
                      </p>
                      <p className="mt-1 text-xs leading-snug text-secondary">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>

            <Reveal delay={0.2} y={0} className="flex justify-center lg:justify-end">
              <div className="landing-orbit-frame">
                <AgentPulseRing variant="hero" showLabels />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Live product demo ─────────────────────────────────── */}
      <section id="live-demo" className="landing-section pt-0">
        <div className="landing-container">
          <Reveal className="mb-10 mx-auto max-w-2xl text-center">
            <div className="mb-3 inline-flex items-center gap-2.5">
              <span className="block h-px w-5 bg-foreground/60" />
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-primary">
                See it in action
              </p>
              <span className="block h-px w-5 bg-foreground/60" />
            </div>
            <h2 className="text-3xl font-display font-bold tracking-tight text-foreground sm:text-[2.25rem]">
              From chief complaint to ranked differential
            </h2>
            <p className="mt-4 text-base leading-relaxed text-secondary">
              Watch the pipeline work a cardiac presentation — intake, eight agents, ranked
              differential with drug safety, all in one pass.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <LiveDemoPanel />
          </Reveal>
        </div>
      </section>

      {/* ── Healthcare tiers ──────────────────────────────────── */}
      <section className="landing-section landing-section-alt">
        <div className="landing-container">
          <div className="mb-14">
            <div className="mb-3 flex items-center gap-2.5">
              <span className="block h-px w-5 bg-foreground/60" />
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-primary">
                For every setting
              </p>
            </div>
            <h2 className="max-w-xl font-display text-3xl font-bold tracking-tight text-foreground sm:text-[2.25rem]">
              Built for every level of India's healthcare system
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-secondary">
              From a single PHC medical officer to a 2,000-bed hospital network — one platform adapts to your scale.
            </p>
          </div>

          <RevealGroup className="landing-tier-grid">
            {TIER_CARDS.map((tier) => (
              <RevealItem key={tier.tier} className="landing-tier-card">
                <div
                  className={cn(
                    'mb-6 inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-widest',
                    tier.badgeClass
                  )}
                >
                  <tier.icon className="h-3.5 w-3.5" aria-hidden />
                  {tier.tier}
                </div>

                <h3 className="mb-5 text-xl font-semibold leading-snug text-foreground">
                  {tier.headline}
                </h3>

                <ul className="mt-auto space-y-3">
                  {tier.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm leading-relaxed text-secondary">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
                      {point}
                    </li>
                  ))}
                </ul>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* ── In the field ──────────────────────────────────────── */}
      <section className="landing-section">
        <div className="landing-container">
          <Reveal className="mb-10">
            <div className="mb-3 flex items-center gap-2.5">
              <span className="block h-px w-5 bg-foreground/60" />
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-primary">
                In the field
              </p>
            </div>
            <h2 className="max-w-xl font-display text-3xl font-bold tracking-tight text-foreground sm:text-[2.25rem]">
              Built where medicine actually happens
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-secondary">
              From a PHC consultation room to a metro ICU — MediSync fits the workflow that exists,
              not the one on a slide.
            </p>
          </Reveal>

          <RevealGroup className="grid gap-4 md:grid-cols-3" stagger={0.12}>
            {[
              {
                src: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=900&q=75&fit=crop',
                alt: 'Doctor reviewing patient data on a tablet',
                caption: 'Point-of-care review',
                detail: 'Differentials and drug checks at the bedside',
              },
              {
                src: 'https://images.unsplash.com/photo-1584515933487-779824d29309?w=900&q=75&fit=crop',
                alt: 'Telemedicine consultation on a laptop',
                caption: 'Specialist reach',
                detail: 'Teleconsults connect PHCs to district experts',
              },
              {
                src: 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=900&q=75&fit=crop',
                alt: 'Modern hospital corridor',
                caption: 'Hospital operations',
                detail: 'Beds, OT and pharmacy on one screen',
              },
            ].map((photo) => (
              <RevealItem
                key={photo.caption}
                className="group relative overflow-hidden rounded-2xl border border-border-secondary"
              >
                <div className="relative aspect-[4/3]">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent"
                    aria-hidden
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-sm font-semibold text-foreground">{photo.caption}</p>
                  <p className="mt-1 text-xs leading-relaxed text-secondary">{photo.detail}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* ── Agents ────────────────────────────────────────────── */}
      <section id="agents" className="landing-section">
        <div className="landing-container">
          <div className="mb-14 mx-auto max-w-2xl text-center">
            <div className="mb-3 inline-flex items-center gap-2.5">
              <span className="block h-px w-5 bg-foreground/60" />
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-primary">
                Multi-agent pipeline
              </p>
              <span className="block h-px w-5 bg-foreground/60" />
            </div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-[2.25rem]">
              8 specialized clinical agents
            </h2>
            <p className="mt-4 text-base leading-relaxed text-secondary">
              Each agent brings domain expertise — running in parallel for comprehensive case analysis in under 90 seconds.
            </p>
          </div>

          <RevealGroup className="landing-agent-grid" stagger={0.06}>
            {AGENT_IDS.map((id) => {
              const meta = AGENT_META[id]
              return (
                <RevealItem key={id} className={cn('landing-agent-card', agentBorderClass[id])}>
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div
                      className="landing-agent-badge"
                      style={{
                        backgroundColor: 'var(--background)',
                        color: meta.hexColor,
                        border: `1px solid color-mix(in srgb, ${meta.hexColor} 40%, transparent)`,
                      }}
                    >
                      {meta.shortName}
                    </div>
                    <div className="flex items-center gap-1.5 rounded-md border border-success/30 bg-background px-2 py-0.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden />
                      <span className="font-mono text-[10px] font-semibold text-success">
                        {AGENT_ACCURACY[id]}
                      </span>
                    </div>
                  </div>
                  <h3 className="mb-2 text-sm font-semibold leading-snug text-foreground">
                    {meta.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-secondary">{meta.description}</p>
                </RevealItem>
              )
            })}
          </RevealGroup>
        </div>
      </section>

      {/* ── How it works ──────────────────────────────────────── */}
      <section id="how-it-works" className="landing-section landing-section-alt">
        <div className="landing-container">
          <div className="mb-14 mx-auto max-w-2xl text-center">
            <div className="mb-3 inline-flex items-center gap-2.5">
              <span className="block h-px w-5 bg-foreground/60" />
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-primary">
                Workflow
              </p>
              <span className="block h-px w-5 bg-foreground/60" />
            </div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-[2.25rem]">
              From intake to differential in 90 seconds
            </h2>
          </div>

          <RevealGroup className="landing-steps" stagger={0.15}>
            {HOW_IT_WORKS.map((item, index) => (
              <RevealItem key={item.step} className="landing-step-card">
                {index < HOW_IT_WORKS.length - 1 && (
                  <div className="landing-step-connector hidden md:block" aria-hidden />
                )}
                <div className="flex items-start gap-4">
                  <div className="landing-step-icon shrink-0">
                    <item.icon className="h-5 w-5" aria-hidden />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-2.5 flex items-center gap-2.5">
                      <span className="text-xs font-bold text-tertiary">{item.step}</span>
                      <h3 className="text-base font-semibold text-foreground">{item.title}</h3>
                    </div>
                    <p className="text-sm leading-relaxed text-secondary">{item.description}</p>
                    <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-md border border-border-secondary bg-background px-2 py-1 text-[10px] text-tertiary">
                      <Activity className="h-3 w-3 text-foreground/60" aria-hidden />
                      {item.detail}
                    </p>
                  </div>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* ── Request a Demo ────────────────────────────────────── */}
      <section id="request-demo" className="landing-section border-t border-border-secondary">
        <div className="landing-container">
          <div className="mb-10 mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-tertiary">Get started</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground">
              Request a demo for your hospital
            </h2>
            <p className="mt-3 text-base text-secondary">
              Tell us about your facility. Our team will provision your organization and send login credentials.
            </p>
          </div>
          <div className="mx-auto max-w-2xl">
            <DemoRequestForm />
          </div>
        </div>
      </section>

      {/* ── Pricing ───────────────────────────────────────────── */}
      <section id="pricing" className="landing-section pb-32">
        <div className="landing-container">
          <div className="mb-14 mx-auto max-w-2xl text-center">
            <div className="mb-3 inline-flex items-center gap-2.5">
              <span className="block h-px w-5 bg-foreground/60" />
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-primary">
                Pricing
              </p>
              <span className="block h-px w-5 bg-foreground/60" />
            </div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-[2.25rem]">
              Simple, transparent pricing
            </h2>
            <p className="mt-4 text-base leading-relaxed text-secondary">
              Rural PHCs get full access free. Always. No card required.
            </p>
          </div>

          <RevealGroup className="landing-pricing-grid" stagger={0.12}>
            {PRICING_TIERS.map((tier) => (
              <RevealItem
                key={tier.name}
                className={cn(
                  'landing-pricing-card',
                  tier.highlight && 'landing-pricing-card--highlight'
                )}
              >
                {tier.highlight && (
                  <span className="landing-pricing-badge mb-5">Most Popular</span>
                )}

                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-tertiary">
                  {tier.name}
                </p>
                <div className="mt-2.5 flex items-baseline gap-1.5">
                  <span className="font-mono text-4xl font-bold tracking-tight text-foreground">
                    {tier.price}
                  </span>
                  <span className="text-sm text-tertiary">{tier.period}</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-secondary">
                  {tier.description}
                </p>

                <ul className="my-7 flex-1 space-y-3 border-t border-border-secondary pt-6">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm leading-snug text-secondary">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link
                  href={tier.ctaHref}
                  className={cn(
                    'mt-auto flex w-full items-center justify-center gap-2 rounded-lg py-3 text-sm font-semibold transition-all duration-fast',
                    tier.highlight
                      ? 'landing-btn-primary'
                      : 'landing-btn-secondary'
                  )}
                >
                  {tier.cta}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* ── Trust strip ───────────────────────────────────────── */}
      <section className="border-y border-border-secondary/60 bg-background/50 py-7">
        <div className="landing-container">
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
            {[
              { icon: Shield, label: 'ABDM compliant' },
              { icon: Zap, label: 'FHIR R4 export' },
              { icon: Globe, label: '12 Indian languages' },
              { icon: Activity, label: '99.9% uptime SLA' },
              { icon: Brain, label: 'ICD-11 coded' },
            ].map(({ icon: Icon, label }) => (
              <span key={label} className="inline-flex items-center gap-2 text-sm font-medium text-secondary">
                <Icon className="h-3.5 w-3.5 text-primary/70" aria-hidden />
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────── */}
      <section className="landing-section">
        <div className="landing-container">
          <Reveal className="landing-cta-panel mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-md border border-border-primary bg-surface-secondary px-4 py-1.5 text-xs font-semibold text-foreground">
              <Brain className="h-3.5 w-3.5" aria-hidden />
              Powered by multi-agent clinical AI
            </div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-[2.25rem] leading-tight">
              Ready to transform clinical decisions at your facility?
            </h2>
            <p className="mt-5 text-base leading-relaxed text-secondary">
              Join healthcare providers across rural and urban India. Free for PHCs. No card required.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a href="#request-demo" className="landing-btn-primary px-7 py-3.5">
                Request a Demo
                <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
              <Link href="/demo" className="landing-btn-secondary px-7 py-3.5">
                <FileText className="h-4 w-4" aria-hidden />
                See Live Demo
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────── */}
      <footer className="border-t border-border-secondary/60 bg-background/60 py-10">
        <div className="landing-container flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground">
              <span className="text-xs font-bold text-background">M</span>
            </div>
            <div>
              <span className="text-sm font-semibold text-foreground">MediSync AI</span>
              <span className="ml-2 text-xs text-tertiary">Clinical Intelligence Platform</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-tertiary">
            <a href="#" className="transition-colors hover:text-secondary">Privacy Policy</a>
            <a href="#" className="transition-colors hover:text-secondary">Terms of Service</a>
            <a href="mailto:Pranay@asklexy.me" className="transition-colors hover:text-secondary">
              Contact
            </a>
            <span className="text-tertiary">© 2026 MediSync AI</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
