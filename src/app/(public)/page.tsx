'use client'

/*
 * MediSync — Cinematic landing page.
 * Ported from the Claude Design "MediSync Cinematic Site" into the Next app.
 * Deliberately dependency-free (no three.js / framer-motion): the whole page
 * is static markup + one vanilla-JS effect that drives reveals, the mouse
 * spotlight, scroll progress, parallax, counters, tier tabs and card tilt.
 */

import { useEffect, useRef } from 'react'

const CDN = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P'
const V = {
  hero: `${CDN}/hf_20260406_094145_4a271a6c-3869-4f1c-8aa7-aeb0cb227994.mp4`,
  reveal: `${CDN}/hf_20260713_162101_0d7498c5-29bb-47bf-a99f-2773c0a880a9.mp4`,
  platform: `${CDN}/hf_20260508_215831_c6a8989c-d716-4d8d-8745-e972a2eec711.mp4`,
  tiers: `${CDN}/hf_20260622_095750_32a52ce0-2005-45c9-9093-41f03fde9530.mp4`,
  stats: `${CDN}/hf_20260622_095810_ecea3dd2-fc5e-4e41-8696-4219290b6589.mp4`,
  footer: `${CDN}/hf_20260622_080203_fd7f4f85-3a86-4837-8192-85e7bfe68e75.mp4`,
}
const PIPE_IMG =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260713_140344_79e1296a-86d7-43fd-9b5f-63ffe560f291.png&w=1280&q=85"
const OVERLAY_IMG =
  'https://soft-zoom-63098134.figma.site/_assets/v11/3f10f1876e118f72a396e05a6c2d099569478272.png'

const AGENTS = [
  { n: 1, name: 'Clinical NLP', color: '#8B5CF6', weight: ' · WEIGHT 35%', status: 'done', body: 'Reads the doctor’s notes in any of 12 Indian languages and extracts symptoms, negations, severity and urgency. “Bukhar teen din se hai” is the same input as “fever 3 days”.' },
  { n: 2, name: 'Hypothesis Generation', color: '#3B82F6', weight: ' · WEIGHT 30%', status: 'done', body: 'Ranks differential diagnoses by Bayesian reasoning, starting from base rates and updating on symptom evidence. Constrained to ICD-11 codes, so it cannot invent a condition.' },
  { n: 3, name: 'Lab Correlation', color: '#06B6D4', weight: ' · WEIGHT 25%', status: 'done', body: 'Correlates CBC, LFT, RFT and vitals against each hypothesis. Rule-based where it matters: platelets under 50K always flags dengue, CRP over 100 flags sepsis. Reads lab PDFs by OCR.' },
  { n: 4, name: 'Drug Safety', color: '#F59E0B', weight: '', status: 'done', body: 'Checks every drug pair for interactions and verifies NLEM availability. Flags NSAIDs in pregnancy and aminoglycosides alongside loop diuretics.' },
  { n: 5, name: 'Temporal History', color: '#10B981', weight: '', status: 'done', body: 'Reads the patient’s full history across past visits and separates a new condition from a relapse or an adverse drug effect.' },
  { n: 6, name: 'Evidence Retrieval', color: '#EC4899', weight: '', status: 'running', body: 'Searches PubMed, Cochrane reviews and NMC guidelines per diagnosis, ranking RCT above cohort above case series, and returns citations with the differential.' },
  { n: 7, name: 'Imaging Analysis', color: '#F97316', weight: '', status: 'running', body: 'Analyses uploaded X-rays, CT scouts and ultrasound stills for consolidation, free fluid and mass lesions, and feeds the findings back in as evidence.' },
  { n: 8, name: 'Epidemiological Prior', color: '#6366F1', weight: ' · WEIGHT 10%', status: 'done', body: 'Pulls live IDSP district alerts and adjusts every prior for the patient’s region. Dengue in Sikar, malaria in Alwar, TB everywhere.' },
]

const VOICES = [
  { name: 'Aarogya', voice: 'ANIKA · MARATHI', role: 'Patient intake before the visit, over an SMS link, in 12 languages.' },
  { name: 'MediSync Scribe', voice: 'RIYA', role: 'Doctor dictation transcribed into a structured SOAP note.' },
  { name: 'Setu', voice: 'SINDHU · TELUGU', role: 'Inbound calls: booking, rescheduling, cancellation, confirmation SMS.' },
  { name: 'Doctor Line', voice: 'VIKRAM · TELUGU', role: 'Case summary by voice from anywhere, with alerts and labs.' },
]

const TIMELINE = [
  { type: 'intake_call', text: 'Aarogya session · Hindi · 4 m 12 s', dot: 'rgba(255,255,255,.7)' },
  { type: 'lab_result_added', text: 'CBC · platelets 44K', dot: 'rgba(255,255,255,.7)' },
  { type: 'alert_triggered', text: 'Critical value · platelets', dot: '#E8601C' },
  { type: 'diagnosis_accepted', text: 'Dengue fever · 1D2Z · 87%', dot: 'rgba(255,255,255,.7)' },
  { type: 'prescription_issued', text: 'Paracetamol · ORS · NLEM verified', dot: 'rgba(255,255,255,.7)' },
]

const STEPS = [
  { label: '01 — INPUT', dot: '#8B5CF6', delay: 0, title: 'The doctor writes or speaks', body: 'Notes in any of 12 Indian languages, dictation through Scribe, lab PDFs, X-rays, or an Aarogya intake call already on file.' },
  { label: '02 — ANALYSE', dot: '#06B6D4', delay: 160, title: 'Eight agents fire at once', body: 'NLP, hypotheses, labs, drug safety, history, evidence, imaging and district epidemiology run in parallel, then Weighted Evidential Consensus.' },
  { label: '03 — OUTPUT', dot: '#E8601C', delay: 320, title: 'A ranked differential, under 90 seconds', body: 'Confidence, ICD-11 code, supporting and contradicting symptoms, citations and a drug interaction check. Accepting one writes an audit event.' },
]

const COMPLIANCE = ['ABDM', 'DPDPA', 'FHIR R4', 'NMC Guidelines', 'ICD-11', 'NLEM', 'ICMR', '99.9% SLA']

const QUOTES = [
  { delay: 0, text: '“I see eighty patients a day and the nearest specialist is a hundred kilometres away. I dictate in Hindi, I get a differential before the next patient sits down.”', name: 'Dr. Ramesh Meena', role: 'PHC MEDICAL OFFICER · ALWAR, RAJASTHAN' },
  { delay: 120, text: '“Twelve doctors were consulting each other over personal WhatsApp. Now every consult is a case with an audit trail, and the district dengue alert reaches all of them at once.”', name: 'Dr. Anita Deshmukh', role: 'CHIEF MEDICAL OFFICER · DISTRICT HOSPITAL, NASHIK' },
  { delay: 240, text: '“We had turned down three clinical AI tools because none of them spoke FHIR. This one wrote into our existing records on day one, with citations my registrars can check.”', name: 'Dr. Kapoor', role: 'HEAD OF CRITICAL CARE · MAX HOSPITAL, DELHI' },
]

const TIERS = [
  {
    label: 'Rural PHC',
    who: 'DR. RAMESH · PHC, ALWAR, RAJASTHAN · 80 PATIENTS A DAY, ALONE',
    price: '₹0', priceNote: '/month, permanently',
    blurb: 'The full pipeline on a bad connection. Voice input in Hindi, offline capability, no specialist required within 100 km.',
    features: ['All eight agents, no feature gate', 'Offline queue, syncs when the line returns', 'Voice input in 12 Indian languages', 'NLEM availability on every prescription', 'Drug interaction checks before you write'],
    visualTitle: 'AAROGYA INTAKE · HINDI',
    visualHead: 'नमस्ते, मैं आरोग्य हूँ। आपकी समस्या क्या है?',
    visualBody: 'बुखार तीन दिन से है, सिर में दर्द है। Extracted: fever 3 d, headache, no rash. Severity moderate, urgency routine.',
    chips: ['2G', 'OFFLINE', 'हिन्दी', 'SMS LINK'],
    pain: 'Solves: missed rare conditions, drug interactions held in memory, no PubMed access.',
  },
  {
    label: 'District Hospital',
    who: 'DR. ANITA · CMO, DISTRICT HOSPITAL, NASHIK · 12 DOCTORS',
    price: '₹4,999', priceNote: '/month · 3 doctors included',
    blurb: 'The full pipeline plus the operational layer: reception, timeline, vault, analytics and district outbreak awareness.',
    features: ['Reception dashboard with live Aarogya calls', 'Patient health timeline across every visit', 'Document vault, OCR indexed, voice recall', 'Analytics with IDSP outbreak correlation', 'Audit trail on every accepted diagnosis'],
    visualTitle: 'ANALYTICS · LAST 30 DAYS',
    visualHead: 'Dengue cases up 41% against district baseline',
    visualBody: 'IDSP alert active. 212 cases analysed, mean pipeline time 63 s, 4 critical alerts escalated within 2 minutes.',
    chips: ['IDSP', 'AUDIT TRAIL', 'DEPARTMENTS', '12 DOCTORS'],
    pain: 'Solves: consults over personal WhatsApp, no audit trail, records scattered across departments.',
  },
  {
    label: 'Urban Enterprise',
    who: 'DR. KAPOOR · CRITICAL CARE, 500-BED HOSPITAL, DELHI',
    price: 'Custom', priceNote: 'per organisation',
    blurb: 'Writes into the EHR you already run. FHIR R4 export, real-time vitals, sepsis scoring and the full operations stack.',
    features: ['FHIR R4 structured export, EHR integration', 'Real-time vitals streaming and sepsis score', 'Beds, OT scheduling, pharmacy inventory', 'Role-based access across the organisation', 'ICMR research export, 99.9% SLA'],
    visualTitle: 'DOCTOR LINE · VOICE SUMMARY',
    visualHead: 'Patient Mohammad Salim, 67 male, chest pain.',
    visualBody: 'Top diagnosis NSTEMI at 91% confidence. Lab: troponin pending. Alert: SpO₂ at 82%, critical. Recommend cardiology consult.',
    chips: ['FHIR R4', 'EPIC', 'SEPSIS SCORE', 'ICU VITALS'],
    pain: 'Solves: AI tools that will not integrate, and clinical decisions without citations.',
  },
]

/* ─────────────────────────── styles ─────────────────────────── */
const CSS = `
html { scroll-behavior:smooth; }
.ms-root, .ms-root * { box-sizing:border-box; }
.ms-root { position:relative; background:#050605; color:#fff; overflow-x:hidden; font-family:'Inter',system-ui,sans-serif; -webkit-font-smoothing:antialiased; }
.ms-root a { color:#fff; text-decoration:none; transition:color .25s cubic-bezier(.16,1,.3,1); }
.ms-root a:hover { color:#E8601C; }
.ms-serif { font-family:'Instrument Serif',Georgia,serif; }
.ms-mono { font-family:'Space Mono',ui-monospace,monospace; }
.ms-btn { transition:transform .28s cubic-bezier(.34,1.56,.64,1), background-color .18s, box-shadow .3s cubic-bezier(.16,1,.3,1); cursor:pointer; }
.ms-btn:active { transform:scale(.965); }
@keyframes msBlurUp { from{opacity:0;filter:blur(20px);transform:translateY(44px) scale(.985)} to{opacity:1;filter:blur(0);transform:translateY(0) scale(1)} }
@keyframes msSlideA { 0%{opacity:0;filter:blur(10px);transform:translateX(44px) scale(.985)} 100%{opacity:1;filter:blur(0);transform:translateX(0) scale(1)} }
@keyframes msSlideB { 0%{opacity:0;filter:blur(10px);transform:translateX(-44px) scale(.985)} 100%{opacity:1;filter:blur(0);transform:translateX(0) scale(1)} }
@keyframes msBorderPulse { 0%,100%{border-color:rgba(232,96,28,.85);box-shadow:0 0 0 0 rgba(232,96,28,0)} 50%{border-color:rgba(232,96,28,.30);box-shadow:0 0 46px -8px rgba(232,96,28,.4)} }
@keyframes msMesh { 0%{background-position:0 0,0 0} 100%{background-position:240px 160px,-180px 120px} }
@keyframes msWave { 0%,100%{transform:scaleY(.25)} 50%{transform:scaleY(1)} }
@keyframes msFloatA { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(46px,-38px) scale(1.12)} }
@keyframes msFloatB { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(-52px,34px) scale(1.08)} }
.ms-orb { position:absolute; border-radius:50%; filter:blur(72px); pointer-events:none; will-change:transform; }
.ms-progress { position:fixed; top:0; left:0; height:2.5px; width:100%; transform:scaleX(0); transform-origin:0 50%; z-index:100; background:linear-gradient(90deg,#8B5CF6,#3B82F6,#06B6D4,#E8601C); box-shadow:0 0 14px rgba(232,96,28,.5); pointer-events:none; }
.ms-glass { position:relative; overflow:hidden; background:rgba(255,255,255,.03); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); box-shadow:inset 0 1px 1px rgba(255,255,255,.1); }
.ms-glass::before { content:''; position:absolute; inset:0; border-radius:inherit; padding:1.2px; background:linear-gradient(180deg,rgba(255,255,255,.35) 0%,rgba(255,255,255,.08) 35%,rgba(255,255,255,0) 60%,rgba(255,255,255,.22) 100%); -webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0); -webkit-mask-composite:xor; mask-composite:exclude; pointer-events:none; }
.ms-card { transition:transform .45s cubic-bezier(.16,1,.3,1), box-shadow .5s cubic-bezier(.16,1,.3,1); will-change:transform; transform-style:preserve-3d; }
.ms-card > * { position:relative; z-index:2; }
.ms-lift { transition:transform .25s cubic-bezier(.16,1,.3,1), box-shadow .25s; }
.ms-lift:hover { transform:translateY(-4px); box-shadow:0 24px 48px -24px rgba(0,0,0,.9); }
.ms-primary { border:none; border-radius:999px; padding:14px 32px; font-size:14.5px; font-weight:500; background:#fff; color:#050605; }
.ms-primary:hover { background:#E4E4E1; }
.ms-ghost { position:relative; overflow:hidden; border:none; border-radius:999px; padding:14px 32px; font-size:14.5px; font-weight:500; color:#fff; background:rgba(255,255,255,.01); backdrop-filter:blur(4px); -webkit-backdrop-filter:blur(4px); box-shadow:inset 0 1px 1px rgba(255,255,255,.1); }
.ms-ghost::before { content:''; position:absolute; inset:0; border-radius:inherit; padding:1.4px; background:linear-gradient(180deg,rgba(255,255,255,.45) 0%,rgba(255,255,255,.15) 20%,rgba(255,255,255,0) 40%,rgba(255,255,255,0) 60%,rgba(255,255,255,.15) 80%,rgba(255,255,255,.45) 100%); -webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0); -webkit-mask-composite:xor; mask-composite:exclude; pointer-events:none; }
.ms-navpill a { transition:color .2s, background-color .2s; }
.ms-navpill a:hover { color:#fff; background:rgba(255,255,255,.08); }
.ms-tab { padding:11px 22px; border-radius:999px; font-size:13.5px; font-weight:500; white-space:nowrap; border:1px solid rgba(255,255,255,.22); background:transparent; color:rgba(255,255,255,.75); cursor:pointer; transition:background-color .2s,color .2s; }
.ms-tab.ms-tab-on { background:#fff; color:#050605; border-color:#fff; }
@media (prefers-reduced-motion: reduce){
  .ms-root [data-reveal]{opacity:1 !important;filter:none !important;transform:none !important}
  .ms-orb{animation:none !important}
}
`

/* ─────────────────────────── markup builders ─────────────────────────── */
const chip = (c: string) =>
  `<span class="ms-mono" style="padding:6px 12px;border:1px solid rgba(255,255,255,.16);border-radius:999px;font-size:11.5px;color:rgba(255,255,255,.8);white-space:nowrap">${c}</span>`

function tierPanels(i: number) {
  const t = TIERS[i]
  const feats = t.features
    .map(
      (f) =>
        `<div style="display:flex;gap:10px;align-items:flex-start"><span style="width:5px;height:5px;border-radius:50%;background:#E8601C;margin-top:9px;flex:none"></span><span style="font-size:14.5px;line-height:1.6;color:rgba(255,255,255,.85)">${f}</span></div>`,
    )
    .join('')
  return `
    <div class="ms-glass" style="min-width:0;border-radius:16px;padding:30px;animation:${i % 2 ? 'msSlideB' : 'msSlideA'} .5s cubic-bezier(.16,1,.3,1)">
      <div class="ms-mono" style="font-size:11.5px;color:rgba(255,255,255,.45);line-height:1.6">${t.who}</div>
      <div style="display:flex;align-items:baseline;gap:10px;margin-top:16px">
        <span class="ms-serif" style="font-size:48px;letter-spacing:-0.03em">${t.price}</span>
        <span style="font-size:14px;color:rgba(255,255,255,.55)">${t.priceNote}</span>
      </div>
      <p style="margin:16px 0 0;font-size:15px;line-height:1.7;color:rgba(255,255,255,.62)">${t.blurb}</p>
      <div style="display:flex;flex-direction:column;gap:10px;margin-top:22px">${feats}</div>
    </div>
    <div class="ms-glass" style="min-width:0;border-radius:16px;padding:30px;animation:${i % 2 ? 'msSlideB' : 'msSlideA'} .5s cubic-bezier(.16,1,.3,1) .06s both">
      <div class="ms-mono" style="font-size:11px;letter-spacing:.16em;color:rgba(255,255,255,.45)">${t.visualTitle}</div>
      <div class="ms-serif" style="margin-top:16px;font-size:26px;line-height:1.3">${t.visualHead}</div>
      <div style="margin-top:12px;font-size:14.5px;line-height:1.7;color:rgba(255,255,255,.62)">${t.visualBody}</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:20px">${t.chips.map(chip).join('')}</div>
      <div style="margin-top:20px;font-size:13.5px;line-height:1.65;color:rgba(255,255,255,.45)">${t.pain}</div>
    </div>`
}

function buildHTML() {
  const navLinks = ['Pipeline', 'Platform', 'Tiers', 'Research', 'Pricing']
    .map(
      (l) =>
        `<a href="#${l.toLowerCase()}" style="font-size:13.5px;font-weight:500;color:rgba(255,255,255,.82);white-space:nowrap;padding:7px 15px;border-radius:999px">${l}</a>`,
    )
    .join('')

  const heroMetrics = ['8 SPECIALIST AGENTS', '&lt; 90 SECONDS', '0.0% HALLUCINATION · 2,500 OUTPUTS', '12 INDIAN LANGUAGES']
    .map((m) => `<span class="ms-mono" style="white-space:nowrap">${m}</span>`)
    .join('')

  const agentCards = AGENTS.map(
    (a, i) => `
    <div class="ms-glass ms-card" data-reveal data-delay="${i * 60}" style="min-width:0;border-radius:14px;padding:24px;backdrop-filter:blur(6px)">
      <div style="display:flex;align-items:center;gap:10px">
        <span style="width:9px;height:9px;border-radius:50%;flex:none;background:${a.color}"></span>
        <span class="ms-mono" style="font-size:11px;letter-spacing:.14em;color:rgba(255,255,255,.5);white-space:nowrap">AGENT ${a.n}${a.weight}</span>
      </div>
      <h3 class="ms-serif" style="margin:14px 0 0;font-weight:400;font-size:27px;letter-spacing:-0.02em">${a.name}</h3>
      <p style="margin:10px 0 0;font-size:14px;line-height:1.65;color:rgba(255,255,255,.58)">${a.body}</p>
    </div>`,
  ).join('')

  const consoleAgents = AGENTS.map((a) => {
    const done = a.status === 'done'
    return `<div style="display:flex;align-items:center;gap:9px">
      <span style="width:7px;height:7px;border-radius:50%;flex:none;background:${a.color}"></span>
      <span style="font-size:12.5px;color:rgba(255,255,255,.82);flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${a.name}</span>
      <span class="ms-mono" style="font-size:10px;white-space:nowrap;color:${done ? 'rgba(255,255,255,.55)' : '#E8601C'}">${done ? 'DONE' : 'RUNNING'}</span>
    </div>`
  }).join('')

  const voiceRows = VOICES.map(
    (v) => `<div style="border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:12px">
      <div style="display:flex;justify-content:space-between;gap:8px"><span style="font-size:14px">${v.name}</span><span class="ms-mono" style="font-size:10.5px;color:rgba(255,255,255,.45);white-space:nowrap">${v.voice}</span></div>
      <div style="font-size:13px;color:rgba(255,255,255,.58);margin-top:4px;line-height:1.55">${v.role}</div>
    </div>`,
  ).join('')

  const timelineRows = TIMELINE.map(
    (e) => `<div style="position:relative">
      <span style="position:absolute;left:-21px;top:6px;width:7px;height:7px;border-radius:50%;background:${e.dot}"></span>
      <div class="ms-mono" style="font-size:10.5px;color:rgba(255,255,255,.4)">${e.type}</div>
      <div style="font-size:13.5px;color:rgba(255,255,255,.85)">${e.text}</div>
    </div>`,
  ).join('')

  const diffBars = [
    { name: 'Dengue fever', pct: 87, mono: 'ICD-11 1D2Z · 4 CITATIONS', on: true },
    { name: 'Enteric fever', pct: 41, on: false },
    { name: 'Malaria (P. vivax)', pct: 23, on: false },
  ]
    .map(
      (d) => `<div>
        <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><span style="font-size:14px;color:${d.on ? '#fff' : 'rgba(255,255,255,.8)'}">${d.name}</span><span class="ms-mono" style="font-size:13px;color:${d.on ? '#fff' : 'rgba(255,255,255,.7)'}">${d.pct}%</span></div>
        <div style="height:3px;background:rgba(255,255,255,.12);margin-top:7px;overflow:hidden"><span style="display:block;height:100%;width:${d.pct}%;background:${d.on ? '#fff' : 'rgba(255,255,255,.6)'}"></span></div>
        ${d.mono ? `<div class="ms-mono" style="font-size:10.5px;color:rgba(255,255,255,.4);margin-top:5px">${d.mono}</div>` : ''}
      </div>`,
    )
    .join('')

  const steps = STEPS.map(
    (s) => `<div data-reveal data-delay="${s.delay}" style="min-width:0">
      <span style="display:block;width:19px;height:19px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:#050605;position:relative"><span style="position:absolute;inset:5px;border-radius:50%;background:${s.dot}"></span></span>
      <div class="ms-mono" style="font-size:11.5px;letter-spacing:.18em;color:#E8601C;margin-top:22px">${s.label}</div>
      <h3 class="ms-serif" style="margin:12px 0 0;font-weight:400;font-size:30px;letter-spacing:-0.02em">${s.title}</h3>
      <p style="margin:10px 0 0;font-size:15px;line-height:1.7;color:rgba(255,255,255,.6);max-width:44ch">${s.body}</p>
    </div>`,
  ).join('')

  const tabs = TIERS.map(
    (t, i) => `<button type="button" class="ms-tab ms-btn${i === 0 ? ' ms-tab-on' : ''}" data-tier="${i}">${t.label}</button>`,
  ).join('')

  const complianceStrip = COMPLIANCE.map(
    (c, i) => `<span data-reveal data-delay="${i * 60}" style="padding:9px 16px;border:1px solid rgba(255,255,255,.14);border-radius:999px;font-size:13px;color:rgba(255,255,255,.85);white-space:nowrap">${c}</span>`,
  ).join('')

  const complianceFoot = COMPLIANCE.map(
    (c) => `<span class="ms-mono" style="padding:5px 11px;border:1px solid rgba(255,255,255,.12);border-radius:999px;font-size:10.5px;color:rgba(255,255,255,.45);white-space:nowrap">${c}</span>`,
  ).join('')

  const quotes = QUOTES.map(
    (q) => `<div data-reveal data-delay="${q.delay}" style="min-width:0;border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:30px">
      <p class="ms-serif" style="margin:0;font-size:21px;line-height:1.45;text-wrap:pretty">${q.text}</p>
      <div style="margin-top:24px;font-size:14px">${q.name}</div>
      <div class="ms-mono" style="font-size:11.5px;color:rgba(255,255,255,.45);margin-top:5px">${q.role}</div>
    </div>`,
  ).join('')

  const platformCard = (delay: number, extra: string, inner: string, span = false) =>
    `<div class="ms-glass ms-card" data-reveal data-delay="${delay}" style="min-width:0;border-radius:16px;padding:28px;${span ? 'grid-column:span 2;' : ''}${extra}">${inner}</div>`

  const bigCard = platformCard(
    60,
    '',
    `<h3 class="ms-serif" style="margin:0;font-weight:400;font-size:30px">Case workspace</h3>
     <p style="margin:10px 0 0;font-size:15px;line-height:1.7;color:rgba(255,255,255,.6);max-width:64ch">Case list on the left, the pipeline running in the middle, the differential appearing on the right as agents complete. Accept a diagnosis and it writes an audit event; prescriptions, labs and uploads hang off the same case.</p>
     <div style="margin-top:24px;border:1px solid rgba(255,255,255,.12);border-radius:12px;overflow:hidden;background:rgba(5,6,5,.55)">
       <div class="ms-mono" style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;border-bottom:1px solid rgba(255,255,255,.1);font-size:11px;color:rgba(255,255,255,.45)"><span>app.medisync.health / case / MS-2291</span><span>00:47 ELAPSED</span></div>
       <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr))">
         <div style="padding:18px;border-right:1px solid rgba(255,255,255,.08)">
           <div class="ms-mono" style="font-size:10.5px;letter-spacing:.14em;color:rgba(255,255,255,.4)">PATIENT</div>
           <div class="ms-serif" style="font-size:23px;margin-top:8px">Sunita Devi, 34 F</div>
           <div style="font-size:13.5px;color:rgba(255,255,255,.6);margin-top:6px;line-height:1.6">Fever 3 days, headache, no rash. Alwar, Rajasthan. Platelets 44K.</div>
           <div style="display:inline-block;margin-top:12px;padding:4px 10px;border:1px solid rgba(232,96,28,.5);border-radius:999px;font-size:11.5px;color:#E8601C">IDSP dengue alert · Sikar</div>
         </div>
         <div style="padding:18px;border-right:1px solid rgba(255,255,255,.08)">
           <div class="ms-mono" style="font-size:10.5px;letter-spacing:.14em;color:rgba(255,255,255,.4)">AGENTS</div>
           <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">${consoleAgents}</div>
         </div>
         <div style="padding:18px">
           <div class="ms-mono" style="font-size:10.5px;letter-spacing:.14em;color:rgba(255,255,255,.4)">DIFFERENTIAL</div>
           <div style="display:flex;flex-direction:column;gap:12px;margin-top:12px">${diffBars}</div>
         </div>
       </div>
     </div>`,
    true,
  )

  const voicesCard = platformCard(
    120,
    '',
    `<h3 class="ms-serif" style="margin:0;font-weight:400;font-size:28px">Four voice agents</h3>
     <p style="margin:10px 0 0;font-size:14.5px;line-height:1.7;color:rgba(255,255,255,.6)">Patients speak, doctors speak, and the two are rarely speaking the same language.</p>
     <div style="display:flex;flex-direction:column;gap:10px;margin-top:18px">${voiceRows}</div>`,
  )

  const timelineCard = platformCard(
    180,
    '',
    `<h3 class="ms-serif" style="margin:0;font-weight:400;font-size:28px">Patient health timeline</h3>
     <p style="margin:10px 0 0;font-size:14.5px;line-height:1.7;color:rgba(255,255,255,.6)">Every interaction writes an event, all of it embedded in Pinecone for semantic search.</p>
     <div style="margin-top:18px;border-left:1px solid rgba(255,255,255,.14);padding-left:16px;display:flex;flex-direction:column;gap:12px">${timelineRows}</div>`,
  )

  const vaultCard = platformCard(
    240,
    '',
    `<h3 class="ms-serif" style="margin:0;font-weight:400;font-size:28px">Document vault</h3>
     <p style="margin:10px 0 0;font-size:14.5px;line-height:1.7;color:rgba(255,255,255,.6)">X-rays, lab reports, clinical photos, old paper records. Tesseract extracts, Pinecone indexes, Doctor Line recalls it by voice.</p>
     <div style="margin-top:18px;border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:14px"><div style="font-size:14px">“What did the last chest X-ray show?”</div><div style="font-size:13px;color:rgba(255,255,255,.58);margin-top:8px;line-height:1.6">Right lower zone consolidation, 14 March. Indexed from an uploaded JPEG, page 1.</div></div>`,
  )

  const receptionCard = platformCard(
    300,
    '',
    `<h3 class="ms-serif" style="margin:0;font-weight:400;font-size:28px">Reception dashboard</h3>
     <p style="margin:10px 0 0;font-size:14.5px;line-height:1.7;color:rgba(255,255,255,.6)">Live Aarogya calls, transcript as the patient speaks, specialty-matched doctor suggestions, one click to create the case.</p>
     <div style="margin-top:18px;border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:14px">
       <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
         <span style="display:flex;align-items:flex-end;gap:2px;height:16px">
           <span style="width:2px;height:100%;background:#E8601C;display:block;animation:msWave 1s ease-in-out infinite"></span>
           <span style="width:2px;height:100%;background:#E8601C;display:block;animation:msWave 1s ease-in-out .15s infinite"></span>
           <span style="width:2px;height:100%;background:#E8601C;display:block;animation:msWave 1s ease-in-out .3s infinite"></span>
           <span style="width:2px;height:100%;background:#E8601C;display:block;animation:msWave 1s ease-in-out .45s infinite"></span>
         </span>
         <span class="ms-mono" style="font-size:10.5px;letter-spacing:.14em;color:#E8601C">LIVE · 01:12</span>
       </div>
       <div style="font-size:14px;line-height:1.65">नमस्ते, मैं आरोग्य हूँ। आपकी समस्या क्या है?</div>
       <div style="font-size:14px;line-height:1.65;color:rgba(255,255,255,.6);margin-top:6px">बुखार तीन दिन से है, सिर भी दर्द कर रहा है।</div>
     </div>`,
  )

  const tenantCard = platformCard(
    360,
    '',
    `<h3 class="ms-serif" style="margin:0;font-weight:400;font-size:28px">Multi-tenant by design</h3>
     <p style="margin:10px 0 0;font-size:14.5px;line-height:1.7;color:rgba(255,255,255,.6)">Every hospital is its own organisation, every query scoped by organization_id. Roles for hospital_admin, doctor, nurse, front_desk, pharmacist. Invite-only onboarding, zero cross-tenant leakage.</p>`,
  )

  const researchStat = (delay: number, num: string, barId: string, note: string) =>
    `<div data-reveal data-delay="${delay}" style="border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:22px">
       <div class="ms-mono" style="font-size:26px">${num}</div>
       <div style="height:3px;background:rgba(255,255,255,.12);margin-top:12px;overflow:hidden"><span id="${barId}" style="display:block;height:100%;width:0%;background:#E8601C;transition:width 1.4s cubic-bezier(.16,1,.3,1)"></span></div>
       <div style="font-size:13px;color:rgba(255,255,255,.55);margin-top:10px;line-height:1.55">${note}</div>
     </div>`

  return `
<style>${CSS}</style>
<div class="ms-progress" id="ms-progress"></div>

<section style="position:relative;min-height:100vh;height:100dvh;overflow:hidden;display:flex;flex-direction:column;background:#000">
  <video muted loop playsinline autoplay preload="auto" data-parallax="0" src="${V.hero}" style="position:absolute;inset:0;z-index:0;width:100%;height:100%;object-fit:cover"></video>
  <div style="position:absolute;inset:0;z-index:1;pointer-events:none;backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);-webkit-mask-image:linear-gradient(to top,black 0%,transparent 45%);mask-image:linear-gradient(to top,black 0%,transparent 45%)"></div>
  <div class="ms-orb" style="z-index:2;width:520px;height:520px;top:-160px;left:-120px;background:radial-gradient(circle,rgba(139,92,246,.42),transparent 68%);animation:msFloatA 20s ease-in-out infinite;opacity:.55"></div>
  <div class="ms-orb" style="z-index:2;width:600px;height:600px;bottom:-220px;right:-160px;background:radial-gradient(circle,rgba(232,96,28,.3),transparent 68%);animation:msFloatB 26s ease-in-out infinite;opacity:.5"></div>

  <nav style="position:relative;z-index:50;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:20px clamp(16px,3vw,48px)">
    <div data-anim style="display:flex;align-items:center;gap:9px;opacity:0;animation:msBlurUp 1s ease-out 0s forwards">
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="6" fill="#fff"></rect><rect x="10.6" y="5.5" width="2.8" height="13" rx="1.4" fill="#050605"></rect><rect x="5.5" y="10.6" width="13" height="2.8" rx="1.4" fill="#050605"></rect></svg>
      <span style="font-size:15px;font-weight:600;letter-spacing:-0.02em">MEDISYNC AI</span>
    </div>
    <div class="ms-ghost ms-navpill" data-anim style="display:flex;align-items:center;gap:2px;padding:5px 7px;border-radius:999px;opacity:0;animation:msBlurUp 1s ease-out .18s forwards">${navLinks}</div>
    <div style="display:flex;align-items:center;gap:10px">
      <a href="/sign-in" class="ms-ghost ms-btn" data-anim style="display:flex;align-items:center;font-family:'Inter',system-ui,sans-serif;font-weight:500;font-size:13.5px;padding:9px 22px;white-space:nowrap;opacity:0;animation:msBlurUp 1s ease-out .28s forwards">Sign in</a>
      <button type="button" data-nav="/demo" class="ms-ghost ms-btn" data-anim style="display:flex;align-items:center;gap:8px;padding:9px 22px;font-size:13.5px;opacity:0;animation:msBlurUp 1s ease-out .35s forwards"><span style="width:7px;height:7px;border-radius:50%;background:#E8601C;display:block"></span>Get a demo</button>
    </div>
  </nav>

  <div style="position:relative;z-index:10;flex:1;display:flex;flex-direction:column;justify-content:flex-end;padding:0 clamp(16px,3vw,48px) clamp(32px,5vw,64px)">
    <div data-anim class="ms-mono" style="display:flex;flex-wrap:wrap;gap:12px 28px;margin-bottom:28px;font-size:13px;color:rgba(255,255,255,.85);opacity:0;animation:msBlurUp 1s ease-out .3s forwards">${heroMetrics}</div>
    <h1 data-anim style="margin:0 0 20px;font-size:clamp(38px,6.4vw,80px);font-weight:400;line-height:1.0;letter-spacing:-0.04em;max-width:20ch;opacity:0;animation:msBlurUp 1s ease-out .4s forwards">Clinical AI for Indian medicine.</h1>
    <p data-anim style="margin:0 0 40px;font-size:clamp(15px,1.5vw,19px);line-height:1.6;color:rgba(255,255,255,.62);max-width:60ch;opacity:0;animation:msBlurUp 1s ease-out .5s forwards">Eight specialist agents read every case in parallel and return a ranked differential in under ninety seconds — ICD-11 coded, drug-safety checked against NLEM, priors adjusted by live IDSP district alerts.</p>
    <div style="display:flex;flex-wrap:wrap;gap:14px">
      <button type="button" data-nav="/demo" class="ms-primary ms-btn" data-anim style="opacity:0;animation:msBlurUp 1s ease-out .6s forwards">Build your demo</button>
      <button type="button" data-scroll="#pipeline" class="ms-ghost ms-btn" data-anim style="opacity:0;animation:msBlurUp 1s ease-out .7s forwards">See what it does</button>
    </div>
  </div>
</section>

<section id="pipeline" data-spot style="position:relative;min-height:100vh;overflow:hidden;background:#070A08">
  <div data-grid style="position:absolute;inset:-40px;z-index:0;opacity:.10;background-image:linear-gradient(#64748b 1px,transparent 1px),linear-gradient(90deg,#64748b 1px,transparent 1px);background-size:48px 48px"></div>
  <div style="position:absolute;inset:0;z-index:10;background-image:url('${PIPE_IMG}');background-position:center;background-size:cover;background-repeat:no-repeat;opacity:.55"></div>
  <img src="${OVERLAY_IMG}" alt="" onerror="this.style.display='none'" style="position:absolute;inset:0;z-index:12;width:100%;height:100%;object-fit:cover;pointer-events:none;opacity:.5" />
  <div style="position:absolute;inset:0;z-index:20;pointer-events:none;background:linear-gradient(to bottom,rgba(7,10,8,.85) 0%,rgba(7,10,8,.35) 40%,rgba(7,10,8,.92) 100%)"></div>
  <div data-spot-reveal style="position:absolute;inset:0;z-index:30;pointer-events:none;-webkit-mask-size:100% 100%;mask-size:100% 100%">
    <video muted loop playsinline autoplay preload="auto" src="${V.reveal}" style="width:100%;height:100%;object-fit:cover"></video>
  </div>
  <div style="position:relative;z-index:40;max-width:1280px;margin:0 auto;padding:clamp(72px,9vw,132px) clamp(20px,4vw,56px)">
    <div data-reveal class="ms-mono" style="font-size:12px;letter-spacing:.2em;color:rgba(255,255,255,.45)">THE PIPELINE</div>
    <h2 data-reveal data-delay="80" class="ms-serif" style="margin:18px 0 0;font-weight:400;font-size:clamp(56px,13vw,190px);line-height:.9;letter-spacing:-0.03em">Eight agents<span style="display:block;font-style:italic;color:rgba(255,255,255,.55)">one consensus</span></h2>
    <p data-reveal data-delay="160" style="margin:28px 0 0;font-size:17px;line-height:1.7;color:rgba(255,255,255,.6);max-width:62ch">They do not run in sequence. All eight fire simultaneously, and a Weighted Evidential Consensus combines their outputs. Where they disagree materially, a structured debate round runs before the answer is returned. Move the cursor to look underneath.</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;margin-top:56px">${agentCards}</div>
  </div>
</section>

<section id="platform" style="position:relative;min-height:100vh;overflow:hidden;background:#050605">
  <video muted loop playsinline autoplay preload="auto" data-parallax="0.12" src="${V.platform}" style="position:absolute;inset:0;z-index:0;width:100%;height:100%;object-fit:cover;opacity:.5;transform:scale(1.14)"></video>
  <div style="position:absolute;inset:0;z-index:1;background:linear-gradient(to bottom,rgba(5,6,5,.92) 0%,rgba(5,6,5,.72) 45%,rgba(5,6,5,.95) 100%)"></div>
  <div style="position:relative;z-index:10;max-width:1280px;margin:0 auto;padding:clamp(72px,9vw,132px) clamp(20px,4vw,56px)">
    <div data-reveal class="ms-mono" style="font-size:12px;letter-spacing:.2em;color:rgba(255,255,255,.45)">THE PLATFORM</div>
    <h2 data-reveal data-delay="80" class="ms-serif" style="margin:16px 0 0;font-weight:400;font-size:clamp(36px,5.4vw,68px);line-height:1.02;letter-spacing:-0.03em;max-width:22ch">The whole hospital, <span style="font-style:italic;color:rgba(255,255,255,.55)">one clinical system.</span></h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;margin-top:48px">${bigCard}${voicesCard}${timelineCard}${vaultCard}${receptionCard}${tenantCard}</div>
  </div>
</section>

<section style="position:relative;background:#050605;padding:clamp(72px,9vw,132px) clamp(20px,4vw,56px)">
  <div style="max-width:1280px;margin:0 auto">
    <div data-reveal class="ms-mono" style="font-size:12px;letter-spacing:.2em;color:rgba(255,255,255,.45)">HOW IT WORKS</div>
    <h2 data-reveal data-delay="80" class="ms-serif" style="margin:16px 0 0;font-weight:400;font-size:clamp(36px,5.4vw,68px);line-height:1.02;letter-spacing:-0.03em">Input. Analyse. Output.</h2>
    <div style="position:relative;margin-top:64px">
      <div style="position:absolute;left:0;right:0;top:9px;height:1px;background:rgba(255,255,255,.12)"></div>
      <div id="ms-line" style="position:absolute;left:0;right:0;top:9px;height:1px;background:linear-gradient(90deg,#E8601C,rgba(232,96,28,.25));transform:scaleX(0);transform-origin:left;transition:transform 1.6s cubic-bezier(.16,1,.3,1)"></div>
      <div style="position:relative;display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:32px">${steps}</div>
    </div>
  </div>
</section>

<section id="tiers" style="position:relative;overflow:hidden;background:#070A08">
  <video muted loop playsinline autoplay preload="auto" data-parallax="0.12" src="${V.tiers}" style="position:absolute;inset:0;z-index:0;width:100%;height:100%;object-fit:cover;opacity:.4;transform:scale(1.14)"></video>
  <div style="position:absolute;inset:0;z-index:1;background:linear-gradient(to bottom,rgba(7,10,8,.94) 0%,rgba(7,10,8,.75) 50%,rgba(7,10,8,.96) 100%)"></div>
  <div style="position:relative;z-index:10;max-width:1280px;margin:0 auto;padding:clamp(72px,9vw,132px) clamp(20px,4vw,56px)">
    <h2 data-reveal class="ms-serif" style="margin:0;font-weight:400;font-size:clamp(36px,5.4vw,68px);line-height:1.02;letter-spacing:-0.03em;max-width:24ch">One platform, <span style="font-style:italic;color:rgba(255,255,255,.55)">three very different hospitals.</span></h2>
    <div data-reveal data-delay="80" style="display:flex;flex-wrap:wrap;gap:10px;margin-top:36px">${tabs}</div>
    <div id="ms-tier" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:20px;margin-top:28px;align-items:start;overflow:hidden">${tierPanels(0)}</div>
  </div>
</section>

<section id="research" data-research style="position:relative;background:#050605;padding:clamp(72px,9vw,132px) clamp(20px,4vw,56px)">
  <div style="max-width:1280px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:40px;align-items:start">
    <div style="min-width:0">
      <div data-reveal class="ms-mono" style="font-size:12px;letter-spacing:.2em;color:rgba(255,255,255,.45)">RESEARCH</div>
      <h2 data-reveal data-delay="80" class="ms-serif" style="margin:16px 0 0;font-weight:400;font-size:clamp(36px,5.4vw,68px);line-height:1.02;letter-spacing:-0.03em;max-width:18ch">Validated, <span style="font-style:italic;color:rgba(255,255,255,.55)">not asserted.</span></h2>
      <p data-reveal data-delay="140" style="margin:20px 0 0;font-size:16px;line-height:1.7;color:rgba(255,255,255,.6);max-width:56ch">MACS-Dx — Multi-Agent Clinical Supervision for Diagnostics — was evaluated on DDXPlus, the NeurIPS 2022 benchmark: 500 cases across 49 pathologies. Every number here comes from that run.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;margin-top:36px">
        ${researchStat(180, 'r = <span id="ms-rds">0.000</span>', 'ms-barA', 'RDS predicts diagnostic uncertainty, p &lt; 0.0001')}
        ${researchStat(220, '<span id="ms-calib">0.0</span>%', 'ms-barB', 'Calibration improvement over single-LLM baseline')}
        ${researchStat(260, '+<span id="ms-hard">0.0</span> pp', 'ms-barC', 'Accuracy gain on hard cases')}
        ${researchStat(300, '0.0%', 'ms-barD', 'Hallucination rate across 2,500 outputs')}
      </div>
    </div>
    <div data-reveal data-delay="160" style="min-width:0;border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:32px;background:rgba(255,255,255,.03)">
      <div class="ms-mono" style="font-size:11px;letter-spacing:.16em;color:rgba(255,255,255,.45)">CITATION</div>
      <div class="ms-serif" style="font-size:28px;line-height:1.25;margin-top:14px">Multi-Agent Clinical Supervision for Diagnostics (MACS-Dx)</div>
      <div style="font-size:14.5px;margin-top:16px;line-height:1.65;color:rgba(255,255,255,.85)">Shiva Jyoti, Pranay Kumar Karvi · VIT Chennai</div>
      <div style="font-size:14.5px;color:rgba(255,255,255,.55);margin-top:4px">Targeting IEEE BHI 2027</div>
      <div style="height:1px;background:rgba(255,255,255,.12);margin:24px 0"></div>
      <div class="ms-mono" style="display:flex;flex-direction:column;gap:11px;font-size:13px">
        <div style="display:flex;justify-content:space-between;gap:12px"><span style="color:rgba(255,255,255,.5)">BENCHMARK</span><span>DDXPlus, NeurIPS 2022</span></div>
        <div style="display:flex;justify-content:space-between;gap:12px"><span style="color:rgba(255,255,255,.5)">SAMPLE</span><span>N = 500</span></div>
        <div style="display:flex;justify-content:space-between;gap:12px"><span style="color:rgba(255,255,255,.5)">PATHOLOGIES</span><span>49</span></div>
        <div style="display:flex;justify-content:space-between;gap:12px"><span style="color:rgba(255,255,255,.5)">TEST SUITE</span><span>144 / 144 PASSING</span></div>
      </div>
    </div>
  </div>
</section>

<section data-stats style="position:relative;overflow:hidden;background:#070A08">
  <video muted loop playsinline autoplay preload="auto" data-parallax="0.1" src="${V.stats}" style="position:absolute;inset:0;z-index:0;width:100%;height:100%;object-fit:cover;opacity:.45;transform:scale(1.14)"></video>
  <div style="position:absolute;inset:0;z-index:1;background:rgba(7,10,8,.72)"></div>
  <div style="position:relative;z-index:10;max-width:1280px;margin:0 auto;padding:clamp(64px,7vw,104px) clamp(20px,4vw,56px);display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:32px">
    <div><div id="ms-st-time" style="font-size:clamp(40px,5vw,72px);font-weight:300;letter-spacing:-0.04em;line-height:1">&lt; 180s</div><div class="ms-mono" style="font-size:12px;letter-spacing:.14em;color:rgba(255,255,255,.5);margin-top:12px">FULL 8-AGENT ANALYSIS</div></div>
    <div><div id="ms-st-agents" style="font-size:clamp(40px,5vw,72px);font-weight:300;letter-spacing:-0.04em;line-height:1">0</div><div class="ms-mono" style="font-size:12px;letter-spacing:.14em;color:rgba(255,255,255,.5);margin-top:12px">AGENTS IN PARALLEL</div></div>
    <div><div id="ms-st-path" style="font-size:clamp(40px,5vw,72px);font-weight:300;letter-spacing:-0.04em;line-height:1">0</div><div class="ms-mono" style="font-size:12px;letter-spacing:.14em;color:rgba(255,255,255,.5);margin-top:12px">PATHOLOGIES VALIDATED</div></div>
    <div><div style="font-size:clamp(40px,5vw,72px);font-weight:300;letter-spacing:-0.04em;line-height:1">0.0%</div><div class="ms-mono" style="font-size:12px;letter-spacing:.14em;color:rgba(255,255,255,.5);margin-top:12px">HALLUCINATION RATE</div></div>
  </div>
</section>

<section style="position:relative;background:#050605;padding:clamp(56px,6vw,88px) clamp(20px,4vw,56px);border-top:1px solid rgba(255,255,255,.08);border-bottom:1px solid rgba(255,255,255,.08)">
  <div style="max-width:1280px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;gap:10px">
    <span class="ms-mono" style="font-size:11.5px;letter-spacing:.18em;color:rgba(255,255,255,.4);margin-right:14px">COMPLIANCE</span>${complianceStrip}
  </div>
</section>

<section style="position:relative;background:#050605;padding:clamp(72px,9vw,132px) clamp(20px,4vw,56px)">
  <div style="max-width:1280px;margin:0 auto">
    <h2 data-reveal class="ms-serif" style="margin:0;font-weight:400;font-size:clamp(36px,5.4vw,68px);line-height:1.02;letter-spacing:-0.03em">From the doctors using it</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px;margin-top:44px">${quotes}</div>
  </div>
</section>

<section id="pricing" style="position:relative;background:#050605;padding:clamp(72px,9vw,132px) clamp(20px,4vw,56px)">
  <div style="max-width:1280px;margin:0 auto">
    <h2 data-reveal class="ms-serif" style="margin:0;font-weight:400;font-size:clamp(36px,5.4vw,68px);line-height:1.02;letter-spacing:-0.03em">Pricing</h2>
    <p data-reveal data-delay="80" style="margin:14px 0 0;font-size:17px;color:rgba(255,255,255,.6)">Rural primary care never pays. It is the same platform either way.</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:20px;margin-top:44px;align-items:start">
      <div data-reveal data-delay="80" class="ms-lift" style="min-width:0;border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:32px">
        <div class="ms-mono" style="font-size:11.5px;letter-spacing:.16em;color:rgba(255,255,255,.5)">RURAL PHC</div>
        <div style="display:flex;align-items:baseline;gap:8px;margin-top:16px"><span class="ms-serif" style="font-size:52px;letter-spacing:-0.03em">₹0</span><span style="font-size:14px;color:rgba(255,255,255,.55)">/month</span></div>
        <div style="display:flex;flex-direction:column;gap:11px;margin-top:24px">
          <div style="font-size:14.5px;line-height:1.6;color:rgba(255,255,255,.85)">Differential diagnosis, full 8 agents</div>
          <div style="font-size:14.5px;line-height:1.6;color:rgba(255,255,255,.85)">Works offline, works on 2G</div>
          <div style="font-size:14.5px;line-height:1.6;color:rgba(255,255,255,.85)">Voice input in 12 Indian languages</div>
          <div style="font-size:14.5px;line-height:1.6;color:rgba(255,255,255,.85)">NLEM drug availability checks</div>
        </div>
        <button type="button" data-nav="/demo" class="ms-btn" style="width:100%;margin-top:28px;padding:14px;border:1px solid rgba(255,255,255,.3);border-radius:999px;background:transparent;color:#fff;font-size:14.5px">Register your PHC</button>
      </div>
      <div data-reveal data-delay="160" class="ms-lift" style="min-width:0;border:1px solid rgba(232,96,28,.85);border-radius:16px;padding:32px;background:rgba(255,255,255,.03);animation:msBorderPulse 4s ease-in-out infinite">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <span class="ms-mono" style="font-size:11.5px;letter-spacing:.16em;color:rgba(255,255,255,.5)">CLINIC</span>
          <span class="ms-mono" style="font-size:10.5px;letter-spacing:.12em;color:#E8601C">MOST POPULAR</span>
        </div>
        <div style="display:flex;align-items:baseline;gap:8px;margin-top:16px"><span class="ms-serif" style="font-size:52px;letter-spacing:-0.03em">₹4,999</span><span style="font-size:14px;color:rgba(255,255,255,.55)">/month</span></div>
        <div style="display:flex;flex-direction:column;gap:11px;margin-top:24px">
          <div style="font-size:14.5px;line-height:1.6;color:rgba(255,255,255,.85)">Everything in Rural, plus operations</div>
          <div style="font-size:14.5px;line-height:1.6;color:rgba(255,255,255,.85)">Reception, timeline, document vault</div>
          <div style="font-size:14.5px;line-height:1.6;color:rgba(255,255,255,.85)">Three doctors included, audit trail</div>
          <div style="font-size:14.5px;line-height:1.6;color:rgba(255,255,255,.85)">Analytics with IDSP outbreak correlation</div>
        </div>
        <button type="button" data-nav="/demo" class="ms-btn" style="width:100%;margin-top:28px;padding:14px;border:none;border-radius:999px;background:#E8601C;color:#fff;font-size:14.5px">Start with a demo</button>
      </div>
      <div data-reveal data-delay="240" class="ms-lift" style="min-width:0;border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:32px">
        <div class="ms-mono" style="font-size:11.5px;letter-spacing:.16em;color:rgba(255,255,255,.5)">ENTERPRISE</div>
        <div style="display:flex;align-items:baseline;gap:8px;margin-top:16px"><span class="ms-serif" style="font-size:52px;letter-spacing:-0.03em">Custom</span></div>
        <div style="display:flex;flex-direction:column;gap:11px;margin-top:24px">
          <div style="font-size:14.5px;line-height:1.6;color:rgba(255,255,255,.85)">FHIR R4 export and EHR integration</div>
          <div style="font-size:14.5px;line-height:1.6;color:rgba(255,255,255,.85)">Real-time vitals and sepsis scoring</div>
          <div style="font-size:14.5px;line-height:1.6;color:rgba(255,255,255,.85)">Beds, OT scheduling, pharmacy inventory</div>
          <div style="font-size:14.5px;line-height:1.6;color:rgba(255,255,255,.85)">ICMR research data export</div>
          <div style="font-size:14.5px;line-height:1.6;color:rgba(255,255,255,.85)">99.9% SLA, dedicated data residency</div>
        </div>
        <button type="button" data-nav="/demo" class="ms-btn" style="width:100%;margin-top:28px;padding:14px;border:1px solid rgba(255,255,255,.3);border-radius:999px;background:transparent;color:#fff;font-size:14.5px">Talk to us</button>
      </div>
    </div>
  </div>
</section>

<section style="position:relative;overflow:hidden;background:#163D2B;padding:clamp(88px,10vw,160px) clamp(20px,4vw,56px);text-align:center">
  <div style="position:absolute;inset:-120px;z-index:0;opacity:.35;background-image:radial-gradient(rgba(255,255,255,.14) 1px,transparent 1px),radial-gradient(rgba(232,96,28,.18) 1px,transparent 1px);background-size:34px 34px,62px 62px;animation:msMesh 22s linear infinite alternate"></div>
  <div class="ms-orb" style="z-index:1;width:640px;height:640px;top:50%;left:50%;margin:-320px 0 0 -320px;background:radial-gradient(circle,rgba(232,96,28,.34),transparent 66%);animation:msFloatA 24s ease-in-out infinite;opacity:.6"></div>
  <div style="position:relative;z-index:10;max-width:1280px;margin:0 auto">
    <h2 data-reveal class="ms-serif" style="margin:0;font-weight:400;font-size:clamp(40px,6.6vw,88px);line-height:.98;letter-spacing:-0.035em">Operational AI for <span style="font-style:italic;color:rgba(255,255,255,.6)">Indian medicine.</span></h2>
    <p data-reveal data-delay="100" style="margin:22px auto 0;font-size:17px;line-height:1.7;color:rgba(255,255,255,.72);max-width:56ch">Works on 2G. Works in Hindi. Works offline. Ranked differential in under 90 seconds, constrained to ICD-11.</p>
    <div data-reveal data-delay="180" style="display:flex;flex-wrap:wrap;gap:14px;justify-content:center;margin-top:38px">
      <button type="button" data-nav="/demo" class="ms-btn" style="border:none;border-radius:999px;padding:16px 40px;font-size:15px;font-weight:500;background:#fff;color:#163D2B">Build your demo</button>
      <button type="button" data-scroll="#research" class="ms-btn" style="border:1px solid rgba(255,255,255,.4);border-radius:999px;padding:16px 34px;font-size:15px;font-weight:500;background:transparent;color:#fff">Read the paper</button>
    </div>
  </div>
</section>

<footer style="position:relative;overflow:hidden;background:#050605;display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));min-height:400px">
  <div style="position:relative;min-height:300px"><video muted loop playsinline autoplay preload="auto" src="${V.footer}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.75"></video></div>
  <div style="display:flex;flex-direction:column;justify-content:space-between;gap:40px;padding:clamp(36px,5vw,64px)">
    <div>
      <div style="display:flex;align-items:center;gap:9px">
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="6" fill="rgba(255,255,255,.8)"></rect><rect x="10.6" y="5.5" width="2.8" height="13" rx="1.4" fill="#050605"></rect><rect x="5.5" y="10.6" width="13" height="2.8" rx="1.4" fill="#050605"></rect></svg>
        <span style="font-size:14.5px;font-weight:500;color:rgba(255,255,255,.75);letter-spacing:-0.01em">MediSync AI</span>
      </div>
      <p style="margin:22px 0 0;font-size:14.5px;line-height:1.7;color:rgba(255,255,255,.42);max-width:42ch">Clinical decision support built for Indian hospitals — from a single-doctor primary health centre on 2G to a 500-bed tertiary ICU running Epic.</p>
      <div style="display:flex;flex-wrap:wrap;gap:22px;margin-top:28px">
        <a href="#pipeline" style="font-size:13.5px;color:rgba(255,255,255,.55)">Pipeline</a>
        <a href="#platform" style="font-size:13.5px;color:rgba(255,255,255,.55)">Platform</a>
        <a href="#tiers" style="font-size:13.5px;color:rgba(255,255,255,.55)">Tiers</a>
        <a href="#research" style="font-size:13.5px;color:rgba(255,255,255,.55)">Research</a>
        <a href="#pricing" style="font-size:13.5px;color:rgba(255,255,255,.55)">Pricing</a>
      </div>
    </div>
    <div>
      <div style="display:flex;flex-wrap:wrap;gap:8px">${complianceFoot}</div>
      <div class="ms-mono" style="font-size:11.5px;color:rgba(255,255,255,.28);margin-top:28px">© 2026 MEDISYNC AI · DATA RESIDENT IN INDIA · DPDPA COMPLIANT</div>
    </div>
  </div>
</footer>
`
}

const HTML = buildHTML()

export default function LandingPage() {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches
    const cleanups: Array<() => void> = []

    // Fonts (runtime <link>, so a slow build-time font fetch can never block this page)
    const fontHref =
      'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Instrument+Serif:ital@0;1&family=Space+Mono:wght@400;700&display=swap'
    if (!document.querySelector(`link[data-ms-fonts]`)) {
      const l = document.createElement('link')
      l.rel = 'stylesheet'
      l.href = fontHref
      l.setAttribute('data-ms-fonts', '1')
      document.head.appendChild(l)
    }

    // Keep the page background dark so there is no white gutter behind the sections.
    const prevBg = document.body.style.background
    document.body.style.background = '#050605'
    cleanups.push(() => {
      document.body.style.background = prevBg
    })

    // Keep every background video playing. Browsers pause muted autoplay for
    // off-screen videos, so resume each one whenever it loads, scrolls into
    // view, the tab regains focus, or the user interacts. (This is what fixes
    // the mid-page and footer videos freezing after you scroll to them.)
    const videos = Array.from(root.querySelectorAll('video'))
    const playVid = (v: HTMLVideoElement) => {
      v.muted = true
      v.playsInline = true
      const pr = v.play()
      if (pr && typeof pr.catch === 'function') pr.catch(() => {})
    }
    const kickAll = () => videos.forEach(playVid)
    videos.forEach((v) => {
      playVid(v)
      const onLoaded = () => playVid(v)
      v.addEventListener('loadeddata', onLoaded)
      v.addEventListener('canplay', onLoaded)
      cleanups.push(() => {
        v.removeEventListener('loadeddata', onLoaded)
        v.removeEventListener('canplay', onLoaded)
      })
    })
    window.addEventListener('pointerdown', kickAll)
    const onVis = () => {
      if (!document.hidden) kickAll()
    }
    document.addEventListener('visibilitychange', onVis)
    cleanups.push(() => window.removeEventListener('pointerdown', kickAll))
    cleanups.push(() => document.removeEventListener('visibilitychange', onVis))
    if ('IntersectionObserver' in window) {
      const vio = new IntersectionObserver(
        (entries) => entries.forEach((en) => en.isIntersecting && playVid(en.target as HTMLVideoElement)),
        { threshold: 0.05 },
      )
      videos.forEach((v) => vio.observe(v))
      cleanups.push(() => vio.disconnect())
    }
    const t1 = window.setTimeout(kickAll, 1500)
    const t2 = window.setTimeout(kickAll, 4000)
    cleanups.push(() => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    })

    // Wire the CTA buttons to real routes / in-page anchors.
    const onNav = (e: Event) => {
      const el = (e.target as HTMLElement).closest('[data-nav],[data-scroll]') as HTMLElement | null
      if (!el) return
      const nav = el.getAttribute('data-nav')
      const scroll = el.getAttribute('data-scroll')
      if (nav) {
        window.location.href = nav
      } else if (scroll) {
        root.querySelector(scroll)?.scrollIntoView({ behavior: 'smooth' })
      }
    }
    root.addEventListener('click', onNav)
    cleanups.push(() => root.removeEventListener('click', onNav))

    // ── Scroll reveals ─────────────────────────────────────────
    const revealEls = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (reduce) {
      revealEls.forEach((el) => (el.style.opacity = '1'))
    } else if ('IntersectionObserver' in window) {
      const EASE = 'cubic-bezier(.22,1,.28,1)'
      revealEls.forEach((el) => {
        el.style.opacity = '0'
        el.style.transform = 'translateY(30px)'
        el.style.filter = 'blur(10px)'
        el.style.willChange = 'opacity, transform, filter'
        el.style.transition = `opacity 1.05s ${EASE}, transform 1.05s ${EASE}, filter 1.05s ${EASE}`
      })
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (!en.isIntersecting) return
            const el = en.target as HTMLElement
            const d = parseInt(el.getAttribute('data-delay') || '0', 10)
            el.style.transitionDelay = `${d}ms`
            el.style.opacity = '1'
            el.style.transform = 'none'
            el.style.filter = 'blur(0)'
            io.unobserve(el)
          })
        },
        { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
      )
      revealEls.forEach((el) => io.observe(el))
      cleanups.push(() => io.disconnect())
    }

    // ── One-shot triggers: line draw, research bars, counters ──
    const line = root.querySelector<HTMLElement>('#ms-line')
    const researchSection = root.querySelector<HTMLElement>('[data-research]')
    const statsSection = root.querySelector<HTMLElement>('[data-stats]')
    let countTimer = 0
    const runCounters = () => {
      if (countTimer) return
      let i = 0
      const stTime = root.querySelector<HTMLElement>('#ms-st-time')
      const stAgents = root.querySelector<HTMLElement>('#ms-st-agents')
      const stPath = root.querySelector<HTMLElement>('#ms-st-path')
      countTimer = window.setInterval(() => {
        i += 1
        const p = Math.min(1, i / 30)
        const ease = 1 - Math.pow(1 - p, 3)
        if (stTime) stTime.innerHTML = `&lt; ${Math.max(90, Math.round(180 - 90 * ease))}s`
        if (stAgents) stAgents.textContent = String(Math.round(8 * ease))
        if (stPath) stPath.textContent = String(Math.round(49 * ease))
        if (i >= 30) {
          window.clearInterval(countTimer)
          countTimer = 0
        }
      }, 40)
    }
    const fillResearch = () => {
      const set = (id: string, v: string) => {
        const el = root.querySelector<HTMLElement>('#' + id)
        if (el) el.textContent = v
      }
      const bar = (id: string, w: string) => {
        const el = root.querySelector<HTMLElement>('#' + id)
        if (el) el.style.width = w
      }
      set('ms-rds', '−0.231')
      set('ms-calib', '27.4')
      set('ms-hard', '15.8')
      bar('ms-barA', '23%')
      bar('ms-barB', '74%')
      bar('ms-barC', '58%')
    }
    if (reduce) {
      if (line) line.style.transform = 'scaleX(1)'
      fillResearch()
      const stTime = root.querySelector<HTMLElement>('#ms-st-time')
      const stAgents = root.querySelector<HTMLElement>('#ms-st-agents')
      const stPath = root.querySelector<HTMLElement>('#ms-st-path')
      if (stTime) stTime.innerHTML = '&lt; 90s'
      if (stAgents) stAgents.textContent = '8'
      if (stPath) stPath.textContent = '49'
    } else if ('IntersectionObserver' in window) {
      const io2 = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (!en.isIntersecting) return
            if (line && en.target === line.parentElement) line.style.transform = 'scaleX(1)'
            if (en.target === researchSection) fillResearch()
            if (en.target === statsSection) runCounters()
            io2.unobserve(en.target)
          })
        },
        { threshold: 0.25 },
      )
      if (line && line.parentElement) io2.observe(line.parentElement)
      if (researchSection) io2.observe(researchSection)
      if (statsSection) io2.observe(statsSection)
      cleanups.push(() => io2.disconnect())
    }
    cleanups.push(() => {
      if (countTimer) window.clearInterval(countTimer)
    })

    // ── Tier tabs ──────────────────────────────────────────────
    const tierGrid = root.querySelector<HTMLElement>('#ms-tier')
    const tabButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('.ms-tab'))
    let flip = 0
    const onTab = (e: Event) => {
      const btn = e.currentTarget as HTMLButtonElement
      const i = parseInt(btn.getAttribute('data-tier') || '0', 10)
      tabButtons.forEach((b) => b.classList.toggle('ms-tab-on', b === btn))
      if (tierGrid) {
        flip = 1 - flip
        // rebuild with alternating slide direction so successive taps re-animate
        tierGrid.innerHTML = tierPanels(i).replace(/msSlideA|msSlideB/g, flip ? 'msSlideB' : 'msSlideA')
      }
    }
    tabButtons.forEach((b) => {
      b.addEventListener('click', onTab)
      cleanups.push(() => b.removeEventListener('click', onTab))
    })

    // ── Mouse spotlight over the pipeline section ──────────────
    const spot = root.querySelector<HTMLElement>('[data-spot]')
    const spotReveal = root.querySelector<HTMLElement>('[data-spot-reveal]')
    const grid = root.querySelector<HTMLElement>('[data-grid]')
    let raf = 0
    // NOTE: intentionally not gated behind `reduce` — this reveal only moves in
    // response to the user's own cursor, so it should work even with macOS
    // "Reduce motion" enabled (which was disabling it entirely).
    if (spot && spotReveal) {
      const SPOT_R = 260
      const canvas = document.createElement('canvas')
      const mouse = { x: -9999, y: -9999 }
      const smooth = { x: -9999, y: -9999 }
      const par = { x: 0, y: 0 }
      const size = () => {
        canvas.width = Math.max(1, Math.round(spot.offsetWidth))
        canvas.height = Math.max(1, Math.round(spot.offsetHeight))
      }
      size()
      const onMove = (e: MouseEvent) => {
        const r = spot.getBoundingClientRect()
        mouse.x = e.clientX - r.left
        mouse.y = e.clientY - r.top
      }
      const onResize = () => size()
      window.addEventListener('mousemove', onMove)
      window.addEventListener('resize', onResize)
      cleanups.push(() => window.removeEventListener('mousemove', onMove))
      cleanups.push(() => window.removeEventListener('resize', onResize))
      const paint = () => {
        smooth.x += (mouse.x - smooth.x) * 0.1
        smooth.y += (mouse.y - smooth.y) * 0.1
        if (canvas.width > 1 && canvas.height > 1) {
          const ctx = canvas.getContext('2d')
          if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height)
            const g = ctx.createRadialGradient(smooth.x, smooth.y, 0, smooth.x, smooth.y, SPOT_R)
            g.addColorStop(0, 'rgba(255,255,255,1)')
            g.addColorStop(0.4, 'rgba(255,255,255,1)')
            g.addColorStop(0.6, 'rgba(255,255,255,0.75)')
            g.addColorStop(0.75, 'rgba(255,255,255,0.4)')
            g.addColorStop(0.88, 'rgba(255,255,255,0.12)')
            g.addColorStop(1, 'rgba(255,255,255,0)')
            ctx.fillStyle = g
            ctx.beginPath()
            ctx.arc(smooth.x, smooth.y, SPOT_R, 0, Math.PI * 2)
            ctx.fill()
            const url = 'url(' + canvas.toDataURL() + ')'
            spotReveal.style.setProperty('-webkit-mask-image', url)
            spotReveal.style.setProperty('mask-image', url)
          }
        }
        if (grid) {
          const tx = ((smooth.x - canvas.width / 2) / canvas.width) * 16
          const ty = ((smooth.y - canvas.height / 2) / canvas.height) * 16
          par.x += (tx - par.x) * 0.06
          par.y += (ty - par.y) * 0.06
          grid.style.transform = `translate(${par.x.toFixed(2)}px,${par.y.toFixed(2)}px)`
        }
        raf = requestAnimationFrame(paint)
      }
      raf = requestAnimationFrame(paint)
      cleanups.push(() => cancelAnimationFrame(raf))
    }

    // ── Scroll progress + video parallax ───────────────────────
    const progress = root.querySelector<HTMLElement>('#ms-progress')
    const parallaxNodes = Array.from(root.querySelectorAll<HTMLElement>('[data-parallax]'))
    let smoothScroll = window.scrollY || 0
    let sraf = 0
    const scrollTick = () => {
      const sy = window.scrollY || 0
      smoothScroll += (sy - smoothScroll) * 0.14
      const max = document.documentElement.scrollHeight - window.innerHeight || 1
      const p = Math.min(1, Math.max(0, smoothScroll / max))
      if (progress) progress.style.transform = `scaleX(${p.toFixed(4)})`
      if (!reduce) {
        parallaxNodes.forEach((el) => {
          const f = parseFloat(el.getAttribute('data-parallax') || '0') || 0
          if (!f) return
          const r = el.getBoundingClientRect()
          const centre = r.top + r.height / 2 - window.innerHeight / 2
          const off = -centre * f
          el.style.transform = `translate3d(0,${off.toFixed(1)}px,0) scale(1.14)`
        })
      }
      sraf = requestAnimationFrame(scrollTick)
    }
    sraf = requestAnimationFrame(scrollTick)
    cleanups.push(() => cancelAnimationFrame(sraf))

    // ── Card tilt + glow (desktop pointers only) ───────────────
    if (canHover && !reduce) {
      const cards = Array.from(root.querySelectorAll<HTMLElement>('.ms-card'))
      cards.forEach((el) => {
        const original = el.style.boxShadow
        const base = 'transform .16s ease-out, box-shadow .4s cubic-bezier(.16,1,.3,1)'
        const onMove = (e: PointerEvent) => {
          const r = el.getBoundingClientRect()
          const px = (e.clientX - r.left) / r.width
          const py = (e.clientY - r.top) / r.height
          const rx = (0.5 - py) * 5.5
          const ry = (px - 0.5) * 7.5
          el.style.transition = base
          el.style.transform = `perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-5px)`
        }
        const onEnter = () => {
          el.style.zIndex = '6'
          el.style.boxShadow = (original ? original + ', ' : '') + '0 28px 60px -30px rgba(0,0,0,.95), 0 0 46px -20px rgba(232,96,28,.6)'
        }
        const onLeave = () => {
          el.style.transition = 'transform .65s cubic-bezier(.16,1,.3,1), box-shadow .5s ease'
          el.style.transform = 'none'
          el.style.boxShadow = original
          el.style.zIndex = ''
        }
        el.addEventListener('pointermove', onMove)
        el.addEventListener('pointerenter', onEnter)
        el.addEventListener('pointerleave', onLeave)
        cleanups.push(() => {
          el.removeEventListener('pointermove', onMove)
          el.removeEventListener('pointerenter', onEnter)
          el.removeEventListener('pointerleave', onLeave)
        })
      })
    }

    return () => cleanups.forEach((fn) => fn())
  }, [])

  return <div ref={rootRef} className="ms-root" dangerouslySetInnerHTML={{ __html: HTML }} />
}
