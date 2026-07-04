import type { Metadata } from 'next'
import Link from 'next/link'
import { AgentPulseRing } from '@/components/clinical/agent-pulse-ring'

export const metadata: Metadata = {
  title: 'MediSync AI — Clinical Intelligence for India',
  description: 'Multi-agent AI clinical decision support for every healthcare provider, from rural PHCs to urban multi-specialty hospitals.',
}

const FEATURES = [
  {
    icon: '⬡',
    title: 'Multi-Agent Pipeline',
    description: '8 specialized AI agents run simultaneously — NLP extraction, differential diagnosis, lab interpretation, drug safety, temporal analysis, evidence retrieval, imaging, and epidemiology.',
  },
  {
    icon: '🌐',
    title: '12 Indian Languages',
    description: 'Clinical notes in Hindi, Tamil, Telugu, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Odia, Assamese, and English. AI understands all.',
  },
  {
    icon: '📡',
    title: 'Offline-First Mobile',
    description: 'Works without reliable internet in rural settings. ASHA workers and ANMs can submit vitals and referrals, syncing when connectivity is available.',
  },
  {
    icon: '🏥',
    title: 'ABDM Integration',
    description: 'Full Ayushman Bharat Digital Mission integration. ABHA ID lookup, FHIR R4 health records, and HRP-linked care continuity.',
  },
  {
    icon: '💊',
    title: 'NLEM Drug Safety',
    description: 'National List of Essential Medicines integrated. Interaction checking, generic substitution suggestions, and cost estimation for every prescription.',
  },
  {
    icon: '📊',
    title: 'Population Intelligence',
    description: 'Epidemiological agent adjusts diagnostic priors based on local disease burden, seasonal patterns, and district-level prevalence data.',
  },
]

const TIERS = [
  {
    name: 'Rural PHC',
    price: 'Free',
    period: 'forever',
    description: 'For primary health centres and ASHA workers serving rural communities.',
    features: ['Up to 50 cases/month', 'Basic differential diagnosis', 'Vitals tracking', 'Offline mobile app', 'ABDM integration', 'Hindi + regional language'],
    cta: 'Get Started Free',
    ctaHref: '/sign-up',
    highlight: false,
  },
  {
    name: 'Clinic Plan',
    price: '₹4,999',
    period: '/month',
    description: 'For district hospitals and urban clinics needing full clinical intelligence.',
    features: ['Unlimited cases', 'Full 8-agent pipeline', 'Telemedicine hub', 'Prescription builder', 'Analytics dashboard', 'FHIR export', 'Priority support'],
    cta: 'Start Free Trial',
    ctaHref: '/sign-up',
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: 'pricing',
    description: 'For multi-specialty hospital networks and health system integrations.',
    features: ['Everything in Clinic', 'Hospital operations', 'Multi-department', 'Research data export', 'Custom AI training', 'Dedicated support', 'SLA guarantee'],
    cta: 'Contact Sales',
    ctaHref: 'mailto:Pranay@asklexy.me',
    highlight: false,
  },
]

const TESTIMONIALS = [
  {
    quote: "MediSync AI flagged a rare presentation of leptospirosis that I would have initially managed as dengue. The evidence agent cited the WHO criteria and local outbreak data. It saved that patient.",
    name: 'Dr. Suresh Nambiar',
    role: 'Medical Officer',
    location: 'PHC Kozhikode, Kerala',
    initials: 'SN',
  },
  {
    quote: "Our district hospital sees 200+ OPD patients daily. The AI differential gives my junior residents a structured starting point. Diagnostic confidence has improved measurably in six months.",
    name: 'Dr. Priya Raghunathan',
    role: 'Physician',
    location: 'District Hospital, Madurai',
    initials: 'PR',
  },
  {
    quote: "The drug interaction checker stopped a serious interaction between warfarin and a traditional medicine the patient didn't mention during history. It caught it from the uploaded prescription photo.",
    name: 'Dr. Arvind Mehta',
    role: 'Cardiologist',
    location: 'Max Hospital, Delhi',
    initials: 'AM',
  },
]

const VALUE_PROPS = [
  {
    tier: 'Rural PHC & ASHA Workers',
    color: '#10B981',
    headline: "Expert-level decision support where specialists don't reach",
    points: ['Structured differential for non-specialist MOs', 'Voice input for clinical notes in any language', 'Simplified vitals submission for ASHA/ANM workers', 'Critical alert escalation to district hospital'],
  },
  {
    tier: 'District & Taluka Hospitals',
    color: '#3B82F6',
    headline: 'Handle surge capacity without compromising diagnostic quality',
    points: ['8-agent pipeline processes a case in under 2 minutes', 'Evidence-based differentials with guideline citations', 'Drug interaction checking against full medication list', 'Telemedicine referral to specialists'],
  },
  {
    tier: 'Urban Multi-Specialty',
    color: '#06B6D4',
    headline: 'Complete clinical intelligence layer across all departments',
    points: ['Department-specific agent calibration', 'Hospital operations: beds, OT, pharmacy', 'Population analytics and diagnostic calibration', 'Research data export in FHIR R4'],
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0A0F1E] text-[#F1F5F9]">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 flex items-center justify-between border-b border-[#1E2D45] bg-[#0A0F1E]/90 backdrop-blur-md px-6 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#3B82F6]">
            <span className="text-xs font-bold text-white">M</span>
          </div>
          <span className="font-semibold text-[#F1F5F9]">MediSync AI</span>
        </div>
        <div className="hidden md:flex items-center gap-6 text-sm text-[#94A3B8]">
          <a href="#features" className="hover:text-[#F1F5F9] transition-colors">Features</a>
          <a href="#pricing" className="hover:text-[#F1F5F9] transition-colors">Pricing</a>
          <Link href="/demo" className="hover:text-[#F1F5F9] transition-colors">Demo</Link>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/sign-in" className="text-sm text-[#94A3B8] hover:text-[#F1F5F9] transition-colors">
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className="rounded-md bg-[#3B82F6] px-4 py-2 text-sm font-medium text-white hover:bg-[#2563EB] transition-colors"
          >
            Request Access
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative flex min-h-[85vh] flex-col items-center justify-center px-6 pt-20 pb-16 text-center overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(#1E2D45 1px, transparent 1px), linear-gradient(90deg, #1E2D45 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
          aria-hidden
        />

        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#3B82F6]/20 bg-[rgba(59,130,246,0.1)] px-4 py-1.5 text-xs font-medium text-[#3B82F6] mb-8">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6] animate-pulse" aria-hidden />
            Now in clinical pilots across 12 Indian states
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#F1F5F9] leading-[1.1] tracking-tight mb-6">
            Clinical intelligence<br />
            for every doctor,<br />
            <span className="text-[#3B82F6]">everywhere.</span>
          </h1>

          <p className="text-lg sm:text-xl text-[#94A3B8] max-w-2xl mx-auto mb-10 leading-relaxed">
            8 specialized AI agents analyze each case simultaneously — from NLP extraction to epidemiological context. Built for rural PHCs and urban hospitals alike.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link
              href="/sign-up"
              className="rounded-md bg-[#3B82F6] px-6 py-3 text-base font-medium text-white hover:bg-[#2563EB] transition-colors shadow-[0_0_24px_rgba(59,130,246,0.3)]"
            >
              Request Access
            </Link>
            <Link
              href="/demo"
              className="rounded-md border border-[#1E2D45] px-6 py-3 text-base font-medium text-[#94A3B8] hover:border-[#3B82F6]/40 hover:text-[#F1F5F9] transition-colors"
            >
              See a Demo →
            </Link>
          </div>

          <div className="flex justify-center">
            <AgentPulseRing size="hero" showLabels />
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y border-[#1E2D45] bg-[#111827]">
        <div className="mx-auto max-w-5xl grid grid-cols-2 md:grid-cols-4 divide-x divide-[#1E2D45]">
          {[
            { value: '2.4M+', label: 'Cases Analyzed' },
            { value: '94.2%', label: 'Diagnostic Accuracy' },
            { value: '28 sec', label: 'Avg Pipeline Time' },
            { value: '12', label: 'Languages Supported' },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col items-center py-8 px-6">
              <span className="text-3xl font-bold text-[#F1F5F9] font-mono">{stat.value}</span>
              <span className="text-sm text-[#475569] mt-1">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Value props */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[#F1F5F9] mb-3">
              Built for every level of India&apos;s healthcare system
            </h2>
            <p className="text-[#94A3B8] max-w-2xl mx-auto">
              From a single PHC medical officer to a 2,000-bed hospital network — one platform adapts to your scale.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {VALUE_PROPS.map((vp) => (
              <div
                key={vp.tier}
                className="rounded-xl border border-[#1E2D45] bg-[#111827] p-6"
                style={{ boxShadow: '0 0 0 1px rgba(59,130,246,0.05), 0 4px 24px rgba(0,0,0,0.4)' }}
              >
                <div className="mb-4 text-xs font-semibold uppercase tracking-widest" style={{ color: vp.color }}>
                  {vp.tier}
                </div>
                <h3 className="text-lg font-semibold text-[#F1F5F9] mb-4 leading-snug">{vp.headline}</h3>
                <ul className="space-y-2.5">
                  {vp.points.map((point) => (
                    <li key={point} className="flex items-start gap-2 text-sm text-[#94A3B8]">
                      <span className="mt-0.5 shrink-0 text-[#10B981]">✓</span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6 bg-[#111827]">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[#F1F5F9] mb-3">
              Everything a clinical intelligence platform should be
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="rounded-xl border border-[#1E2D45] bg-[#1A2235] p-5 hover:border-[#3B82F6]/30 transition-colors"
              >
                <span className="text-2xl mb-3 block">{feature.icon}</span>
                <h3 className="font-semibold text-[#F1F5F9] mb-2">{feature.title}</h3>
                <p className="text-sm text-[#94A3B8] leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl font-bold text-center text-[#F1F5F9] mb-12">
            Trusted by clinicians across India
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="rounded-xl border border-[#1E2D45] bg-[#111827] p-6">
                <blockquote className="text-sm text-[#94A3B8] leading-relaxed mb-6 italic">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[rgba(59,130,246,0.1)] border border-[#3B82F6]/20">
                    <span className="text-xs font-bold text-[#3B82F6]">{t.initials}</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#F1F5F9]">{t.name}</p>
                    <p className="text-xs text-[#475569]">{t.role} · {t.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-6 bg-[#111827]">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[#F1F5F9] mb-3">Simple, transparent pricing</h2>
            <p className="text-[#94A3B8]">Rural PHCs get full access free. Always.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TIERS.map((tier) => (
              <div
                key={tier.name}
                className={`rounded-xl border p-6 relative ${
                  tier.highlight
                    ? 'border-[#3B82F6]/40 bg-[rgba(59,130,246,0.05)]'
                    : 'border-[#1E2D45] bg-[#1A2235]'
                }`}
                style={tier.highlight ? { boxShadow: '0 0 0 1px rgba(59,130,246,0.1), 0 8px 32px rgba(59,130,246,0.1)' } : {}}
              >
                {tier.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#3B82F6] px-3 py-0.5 text-xs font-semibold text-white">
                    Most Popular
                  </div>
                )}
                <div className="mb-4">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#475569] mb-1">{tier.name}</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-[#F1F5F9]">{tier.price}</span>
                    <span className="text-sm text-[#475569]">{tier.period}</span>
                  </div>
                  <p className="text-sm text-[#94A3B8] mt-2">{tier.description}</p>
                </div>
                <ul className="space-y-2 mb-6">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-[#94A3B8]">
                      <span className="text-[#10B981]">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href={tier.ctaHref}
                  className={`block w-full rounded-md py-2.5 text-center text-sm font-medium transition-colors ${
                    tier.highlight
                      ? 'bg-[#3B82F6] text-white hover:bg-[#2563EB]'
                      : 'border border-[#1E2D45] text-[#94A3B8] hover:border-[#3B82F6]/40 hover:text-[#F1F5F9]'
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 text-center">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-3xl font-bold text-[#F1F5F9] mb-4">
            Ready to transform clinical decisions at your facility?
          </h2>
          <p className="text-[#94A3B8] mb-8">
            Join healthcare providers across rural and urban India. Free for PHCs. No card required.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/sign-up" className="rounded-md bg-[#3B82F6] px-6 py-3 font-medium text-white hover:bg-[#2563EB] transition-colors">
              Request Access
            </Link>
            <Link href="/demo" className="rounded-md border border-[#1E2D45] px-6 py-3 font-medium text-[#94A3B8] hover:text-[#F1F5F9] hover:border-[#3B82F6]/40 transition-colors">
              See Live Demo
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1E2D45] bg-[#111827] px-6 py-10">
        <div className="mx-auto max-w-6xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-[#3B82F6]">
              <span className="text-xs font-bold text-white">M</span>
            </div>
            <span className="text-sm font-semibold text-[#F1F5F9]">MediSync AI</span>
            <span className="text-xs text-[#475569] ml-2">Clinical Intelligence Platform</span>
          </div>
          <div className="flex items-center gap-6 text-xs text-[#475569]">
            <a href="#" className="hover:text-[#94A3B8]">Privacy Policy</a>
            <a href="#" className="hover:text-[#94A3B8]">Terms of Service</a>
            <a href="mailto:Pranay@asklexy.me" className="hover:text-[#94A3B8]">Contact</a>
            <span>© 2026 MediSync AI</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
