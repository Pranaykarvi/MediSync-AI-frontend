import type { AgentOutput } from '@/types/agent'
import { AGENT_IDS } from '@/types/agent'
import type {
  Case,
  CaseListItem,
  DiagnosisCandidate,
  LabResult,
  Vitals,
} from '@/types/case'

const ts = (minutesAgo: number) =>
  new Date(Date.now() - minutesAgo * 60_000).toISOString()

function buildAgentOutputs(
  summaries: Record<(typeof AGENT_IDS)[number], { summary: string; confidence: number; raw: Record<string, unknown> }>,
  baseMinutesAgo: number
): AgentOutput[] {
  return AGENT_IDS.map((agentId, idx) => ({
    agentId,
    status: 'complete' as const,
    confidence: summaries[agentId].confidence,
    summary: summaries[agentId].summary,
    rawOutput: summaries[agentId].raw,
    sourcesUsed: ['Clinical notes', 'Lab reports', 'Regional surveillance data'],
    startedAt: ts(baseMinutesAgo + 8 - idx),
    completedAt: ts(baseMinutesAgo + 7 - idx),
    durationMs: 1200 + idx * 180,
  }))
}

// ─── Case 1: Rajesh Kumar — Dengue / Malaria differential (82% agreement) ──

const case1Agents = buildAgentOutputs(
  {
    nlp: {
      confidence: 0.91,
      summary:
        'Extracted: high-grade fever 5 days, cyclical rigors, headache, myalgia, nausea. Farming occupation in Jaipur rural. Known HTN and T2DM. No cough, rash, or bleeding yet.',
      raw: {
        entities: ['fever', 'rigors', 'headache', 'myalgia'],
        negations: ['cough', 'rash', 'bleeding'],
        occupation: 'agriculture',
      },
    },
    hypothesis: {
      confidence: 0.85,
      summary:
        'Ranked: P. falciparum malaria (76%), Dengue fever (68%), Typhoid (41%), Leptospirosis (26%). Monsoon season in endemic Rajasthan block.',
      raw: { ranked: ['1F40.0', '1D2Z', '1A07.0', '1C10'] },
    },
    lab: {
      confidence: 0.88,
      summary:
        'Platelets 62,000/µL (critical low), WBC 3,400/µL (leukopenia), Hb 10.2 g/dL. Peripheral smear and NS1 pending.',
      raw: { platelets: 62000, wbc: 3400, haemoglobin: 10.2 },
    },
    drug: {
      confidence: 0.93,
      summary:
        'Artemether-Lumefantrine (NLEM) first-line for malaria. NSAIDs contraindicated until dengue excluded. Quinine + Glibenclamide hypoglycaemia risk.',
      raw: { nlem: ['Artemether', 'Lumefantrine'], contraindications: ['NSAIDs'] },
    },
    temporal: {
      confidence: 0.82,
      summary:
        'Day 5 illness — platelet nadir window for dengue (Days 4–6). 24–48h window for deterioration without treatment.',
      raw: { dayOfIllness: 5, criticalWindow: '24-48h' },
    },
    evidence: {
      confidence: 0.87,
      summary:
        'WHO 2023 malaria guidelines support presumptive ACT in endemic areas. Lancet 2022: malaria-dengue co-infection 6–8% in Rajasthan monsoon.',
      raw: { citations: ['WHO Malaria Guidelines 2023', 'Lancet 2022'] },
    },
    imaging: {
      confidence: 0.62,
      summary:
        'No imaging yet. Bedside USG abdomen recommended for splenomegaly and splenic rupture risk screening.',
      raw: { recommendation: 'USG abdomen' },
    },
    epidemiological: {
      confidence: 0.91,
      summary:
        'Jaipur rural: malaria API 1.8, active dengue cluster (38 cases this week). Peak vector season July–August.',
      raw: { malariaApi: 1.8, dengueCases: 38, outbreak: true },
    },
  },
  60
)

const case1Differential: DiagnosisCandidate[] = [
  {
    id: 'DIAG-001-01',
    rank: 1,
    diagnosisName: 'Plasmodium falciparum malaria',
    icdCode: '1F40.0',
    confidence: 0.76,
    supportingEvidence: [
      {
        id: 'EV-001-01',
        source: 'CBC — Platelets 62,000/µL',
        sourceType: 'lab',
        qualityLevel: 'high',
        excerpt: 'Thrombocytopenia with cyclical fever in malaria-endemic Jaipur rural area',
      },
      {
        id: 'EV-001-02',
        source: 'NVBDCP — Jaipur rural API 1.8',
        sourceType: 'history',
        qualityLevel: 'high',
        excerpt: 'Endemic zone with monsoon peak transmission',
      },
    ],
    contradictingFactors: ['Peripheral smear pending', 'NS1 antigen pending'],
    drugWarnings: [
      {
        id: 'DW-001-01',
        severity: 'moderate',
        drug1: 'Quinine',
        drug2: 'Glibenclamide',
        description: 'Enhanced hypoglycaemia risk in T2DM patient on sulfonylurea',
        recommendation: 'Prefer Artemether-Lumefantrine; monitor capillary glucose q4h if Quinine used',
      },
    ],
    recommendedTests: ['Peripheral smear (stat)', 'Malaria RDT', 'NS1 antigen', 'G6PD assay'],
    doctorDecision: 'pending',
    agentAgreementScore: 0.84,
  },
  {
    id: 'DIAG-001-02',
    rank: 2,
    diagnosisName: 'Dengue fever',
    icdCode: '1D2Z',
    confidence: 0.68,
    supportingEvidence: [
      {
        id: 'EV-001-03',
        source: 'CBC — Leukopenia WBC 3,400/µL + thrombocytopenia',
        sourceType: 'lab',
        qualityLevel: 'high',
        excerpt: 'Classic dengue haematological pattern',
      },
    ],
    contradictingFactors: ['NS1 result pending', 'No rash documented'],
    drugWarnings: [
      {
        id: 'DW-001-02',
        severity: 'critical',
        drug1: 'NSAIDs',
        drug2: 'Suspected dengue',
        description: 'NSAIDs increase haemorrhagic risk in thrombocytopenic dengue',
        recommendation: 'Use paracetamol only; strict fluid monitoring',
      },
    ],
    recommendedTests: ['NS1 antigen', 'Dengue IgM/IgG', 'Haematocrit q6h'],
    doctorDecision: 'pending',
    agentAgreementScore: 0.79,
  },
  {
    id: 'DIAG-001-03',
    rank: 3,
    diagnosisName: 'Typhoid fever',
    icdCode: '1A07.0',
    confidence: 0.41,
    supportingEvidence: [
      {
        id: 'EV-001-04',
        source: 'Prolonged fever >5 days',
        sourceType: 'history',
        qualityLevel: 'medium',
        excerpt: 'Enteric fever possible with contaminated water exposure',
      },
    ],
    contradictingFactors: ['Tachycardia without relative bradycardia', 'Leukopenia atypical for early typhoid'],
    drugWarnings: [],
    recommendedTests: ['Typhidot IgM', 'Blood culture ×2'],
    doctorDecision: 'pending',
    agentAgreementScore: 0.72,
  },
]

const case1Labs: LabResult[] = [
  {
    id: 'LAB-001-01',
    name: 'Platelet count',
    value: 62000,
    unit: '/µL',
    referenceMin: 150000,
    referenceMax: 400000,
    status: 'critical',
    recordedAt: ts(58),
  },
  {
    id: 'LAB-001-02',
    name: 'WBC count',
    value: 3400,
    unit: '/µL',
    referenceMin: 4000,
    referenceMax: 11000,
    status: 'low',
    recordedAt: ts(58),
  },
  {
    id: 'LAB-001-03',
    name: 'Haemoglobin',
    value: 10.2,
    unit: 'g/dL',
    referenceMin: 13,
    referenceMax: 17,
    status: 'low',
    recordedAt: ts(58),
  },
  {
    id: 'LAB-001-04',
    name: 'Random blood glucose',
    value: 198,
    unit: 'mg/dL',
    referenceMin: 70,
    referenceMax: 140,
    status: 'high',
    recordedAt: ts(58),
  },
]

const case1Vitals: Vitals[] = [
  {
    id: 'VIT-001-01',
    patientId: 'PAT-001',
    caseId: 'CASE-001',
    recordedAt: ts(59),
    bpSystolic: 102,
    bpDiastolic: 68,
    heartRate: 108,
    respiratoryRate: 20,
    temperatureCelsius: 39.1,
    spo2: 97,
    weightKg: 68,
    heightCm: 170,
    bmi: 23.5,
    recordedBy: 'Staff Nurse Kavita',
  },
]

// ─── Case 2: Mohammad Salim — Critical COPD / Pneumonia + Sepsis ───────────

const case2Agents = buildAgentOutputs(
  {
    nlp: {
      confidence: 0.94,
      summary:
        'Extracted: worsening dyspnoea 3 days, purulent sputum, fever, confusion. Known COPD ×12 years, HTN. 40 pack-year history, quit 5 years ago.',
      raw: { entities: ['dyspnoea', 'purulent sputum', 'fever', 'confusion'], copd: true },
    },
    hypothesis: {
      confidence: 0.89,
      summary:
        'Community-acquired pneumonia with COPD exacerbation (82%). Sepsis secondary to pneumonia (71%). Pulmonary embolism lower probability (18%).',
      raw: { ranked: ['CA40.0', '1G40', 'BD30'] },
    },
    lab: {
      confidence: 0.92,
      summary:
        'WBC 18,400/µL with left shift, CRP 186 mg/L, procalcitonin 2.8 ng/mL, lactate 3.2 mmol/L. ABG: pH 7.32, PaCO2 58, PaO2 54 on RA.',
      raw: { wbc: 18400, lactate: 3.2, pao2: 54 },
    },
    drug: {
      confidence: 0.90,
      summary:
        'Azithromycin + Ceftriaxone (NLEM) for CAP. Avoid beta-blockers (allergy). Theophylline + fluoroquinolone interaction flagged.',
      raw: { regimen: ['Azithromycin', 'Ceftriaxone'], contraindications: ['Beta-blockers'] },
    },
    temporal: {
      confidence: 0.88,
      summary:
        'Acute deterioration over 72h. qSOFA 2/3. Without IV antibiotics, ICU escalation probability 78% within 24h.',
      raw: { qsofa: 2, deterioration24h: 0.78 },
    },
    evidence: {
      confidence: 0.86,
      summary:
        'GOLD 2024: CAP in COPD requires antibiotics + systemic steroids short course. Surviving Sepsis 2021: lactate-guided resuscitation.',
      raw: { guidelines: ['GOLD 2024', 'Surviving Sepsis 2021'] },
    },
    imaging: {
      confidence: 0.91,
      summary:
        'CXR: right lower lobe consolidation with air bronchograms. Hyperinflated lungs consistent with COPD. No pneumothorax.',
      raw: { cxr: 'RLL consolidation', copd: 'hyperinflation' },
    },
    epidemiological: {
      confidence: 0.83,
      summary:
        'Lucknow semi-urban: CAP incidence 4.2/1000 in elderly COPD. Seasonal influenza co-circulation — consider oseltamivir if within 48h.',
      raw: { capIncidence: 4.2, influenzaSeason: true },
    },
  },
  35
)

const case2Differential: DiagnosisCandidate[] = [
  {
    id: 'DIAG-002-01',
    rank: 1,
    diagnosisName: 'Community-acquired pneumonia with COPD exacerbation',
    icdCode: 'CA40.0',
    confidence: 0.82,
    supportingEvidence: [
      {
        id: 'EV-002-01',
        source: 'CXR — right lower lobe consolidation',
        sourceType: 'imaging',
        qualityLevel: 'high',
        excerpt: 'Consolidation with air bronchograms diagnostic of lobar pneumonia',
      },
      {
        id: 'EV-002-02',
        source: 'WBC 18,400/µL + CRP 186 mg/L',
        sourceType: 'lab',
        qualityLevel: 'high',
        excerpt: 'Marked inflammatory response consistent with bacterial pneumonia',
      },
    ],
    contradictingFactors: ['Blood culture results pending'],
    drugWarnings: [
      {
        id: 'DW-002-01',
        severity: 'moderate',
        drug1: 'Ciprofloxacin',
        drug2: 'Theophylline',
        description: 'Fluoroquinolones inhibit theophylline metabolism raising toxicity risk',
        recommendation: 'Prefer Azithromycin-based regimen given theophylline use',
      },
    ],
    recommendedTests: ['Blood culture ×2', 'Sputum Gram stain and culture', 'Repeat ABG after NIV'],
    doctorDecision: 'accepted',
    doctorNote: 'IV Ceftriaxone + Azithromycin started. NIV initiated.',
    agentAgreementScore: 0.86,
  },
  {
    id: 'DIAG-002-02',
    rank: 2,
    diagnosisName: 'Sepsis due to pneumonia',
    icdCode: '1G40',
    confidence: 0.71,
    supportingEvidence: [
      {
        id: 'EV-002-03',
        source: 'Lactate 3.2 mmol/L + qSOFA 2/3',
        sourceType: 'lab',
        qualityLevel: 'high',
        excerpt: 'Elevated lactate with organ dysfunction criteria meets sepsis definition',
      },
    ],
    contradictingFactors: ['Blood cultures pending for organism identification'],
    drugWarnings: [],
    recommendedTests: ['Lactate repeat at 2h and 6h', 'Procalcitonin trend'],
    doctorDecision: 'accepted',
    agentAgreementScore: 0.81,
  },
]

const case2Labs: LabResult[] = [
  {
    id: 'LAB-002-01',
    name: 'WBC count',
    value: 18400,
    unit: '/µL',
    referenceMin: 4000,
    referenceMax: 11000,
    status: 'high',
    recordedAt: ts(33),
  },
  {
    id: 'LAB-002-02',
    name: 'C-reactive protein',
    value: 186,
    unit: 'mg/L',
    referenceMin: 0,
    referenceMax: 5,
    status: 'critical',
    recordedAt: ts(33),
  },
  {
    id: 'LAB-002-03',
    name: 'Lactate',
    value: 3.2,
    unit: 'mmol/L',
    referenceMin: 0.5,
    referenceMax: 2.0,
    status: 'high',
    recordedAt: ts(33),
  },
  {
    id: 'LAB-002-04',
    name: 'Procalcitonin',
    value: 2.8,
    unit: 'ng/mL',
    referenceMin: 0,
    referenceMax: 0.1,
    status: 'critical',
    recordedAt: ts(33),
  },
]

const case2Vitals: Vitals[] = [
  {
    id: 'VIT-002-01',
    patientId: 'PAT-003',
    caseId: 'CASE-002',
    recordedAt: ts(34),
    bpSystolic: 96,
    bpDiastolic: 58,
    heartRate: 118,
    respiratoryRate: 32,
    temperatureCelsius: 38.9,
    spo2: 88,
    weightKg: 58,
    heightCm: 162,
    bmi: 22.1,
    recordedBy: 'Staff Nurse Imran',
  },
]

// ─── Case 3: Priya Iyer — Closed Migraine ────────────────────────────────────

const case3Agents = buildAgentOutputs(
  {
    nlp: {
      confidence: 0.93,
      summary:
        'Unilateral throbbing headache 6 hours, photophobia, phonophobia, nausea. No focal neurology. Prior similar episodes ×3/year.',
      raw: { entities: ['headache', 'photophobia', 'phonophobia', 'nausea'], focalDeficit: false },
    },
    hypothesis: {
      confidence: 0.91,
      summary:
        'Migraine without aura (88%). Tension-type headache (42%). SAH excluded by normal CT. Meningitis unlikely (no neck stiffness/fever).',
      raw: { ranked: ['8A80.Z', '8A81', '8B00'] },
    },
    lab: {
      confidence: 0.78,
      summary: 'CBC, RBS, and basic metabolic panel within normal limits. No acute abnormalities.',
      raw: { allNormal: true },
    },
    drug: {
      confidence: 0.92,
      summary:
        'Sumatriptan 50 mg + Metoclopramide for acute attack. Propranolol 40 mg BD for prophylaxis (NLEM). Codeine allergy noted — avoid opioid analgesics.',
      raw: { acute: ['Sumatriptan', 'Metoclopramide'], prophylaxis: ['Propranolol'] },
    },
    temporal: {
      confidence: 0.85,
      summary:
        'Episodic pattern over 3 years, 3–4 attacks/year, each lasting 4–24h. No progressive change — low secondary headache risk.',
      raw: { attacksPerYear: 3.5, durationHours: '4-24' },
    },
    evidence: {
      confidence: 0.89,
      summary:
        'IHS ICHD-3 criteria met for migraine without aura. NICE NG150: triptans first-line if simple analgesics fail.',
      raw: { criteria: 'ICHD-3', guideline: 'NICE NG150' },
    },
    imaging: {
      confidence: 0.95,
      summary: 'Non-contrast CT head: normal. No subarachnoid blood, mass, or midline shift.',
      raw: { ctHead: 'normal' },
    },
    epidemiological: {
      confidence: 0.72,
      summary:
        'Migraine prevalence 25% in Indian urban women aged 30–40. Chennai urban cohort — no regional outbreak pattern.',
      raw: { prevalence: 0.25 },
    },
  },
  200
)

const case3Differential: DiagnosisCandidate[] = [
  {
    id: 'DIAG-003-01',
    rank: 1,
    diagnosisName: 'Migraine without aura',
    icdCode: '8A80.Z',
    confidence: 0.88,
    supportingEvidence: [
      {
        id: 'EV-003-01',
        source: 'Clinical history — unilateral throbbing + photophobia + phonophobia',
        sourceType: 'history',
        qualityLevel: 'high',
        excerpt: 'Meets IHS ICHD-3 criteria for migraine without aura',
      },
      {
        id: 'EV-003-02',
        source: 'CT head — normal',
        sourceType: 'imaging',
        qualityLevel: 'high',
        excerpt: 'Secondary causes excluded by normal neuroimaging',
      },
    ],
    contradictingFactors: [],
    drugWarnings: [
      {
        id: 'DW-003-01',
        severity: 'moderate',
        drug1: 'Sumatriptan',
        drug2: 'Codeine (allergy)',
        description: 'Patient allergic to codeine — avoid opioid-containing combination analgesics',
        recommendation: 'Use triptan + antiemetic; avoid codeine-containing preparations',
      },
    ],
    recommendedTests: [],
    doctorDecision: 'accepted',
    doctorNote: 'Responded to Sumatriptan 50 mg. Propranolol prophylaxis initiated.',
    agentAgreementScore: 0.91,
  },
]

const case3Vitals: Vitals[] = [
  {
    id: 'VIT-003-01',
    patientId: 'PAT-002',
    caseId: 'CASE-003',
    recordedAt: ts(210),
    bpSystolic: 118,
    bpDiastolic: 76,
    heartRate: 72,
    respiratoryRate: 16,
    temperatureCelsius: 36.8,
    spo2: 99,
    weightKg: 62,
    heightCm: 160,
    bmi: 24.2,
    recordedBy: 'Staff Nurse Anitha',
  },
]

// ─── Case 4: Sunita Devi — Pre-eclampsia pending review ──────────────────────

const case4Agents = buildAgentOutputs(
  {
    nlp: {
      confidence: 0.90,
      summary:
        'Primigravida 32 weeks: headache, blurring of vision, epigastric pain, reduced fetal movements. BP elevated on ANC visit today.',
      raw: { gestation: '32 weeks', symptoms: ['headache', 'epigastric pain', 'visual disturbance'] },
    },
    hypothesis: {
      confidence: 0.87,
      summary:
        'Pre-eclampsia with severe features (79%). Gestational hypertension without proteinuria (35%). HELLP syndrome (28% — platelets borderline).',
      raw: { ranked: ['JA24.3', 'JA20', 'JA24.4'] },
    },
    lab: {
      confidence: 0.91,
      summary:
        'BP 168/112, proteinuria 3+ (ACR 420 mg/g), platelets 98,000/µL, AST 68 U/L, LDH 380 U/L. Urine output adequate.',
      raw: { bp: '168/112', acr: 420, platelets: 98000 },
    },
    drug: {
      confidence: 0.94,
      summary:
        'Magnesium sulphate loading + Labetalol IV (NLEM). Avoid ACE inhibitors/ARBs in pregnancy. Methyldopa alternative if Labetalol unavailable.',
      raw: { loading: 'MgSO4 4g IV', antihypertensive: 'Labetalol' },
    },
    temporal: {
      confidence: 0.86,
      summary:
        'BP rose from 148/96 to 168/112 over 4 hours. At 32 weeks, delivery may be required if features persist despite 48h stabilisation.',
      raw: { bpTrend: 'rising', deliveryThreshold: '48h' },
    },
    evidence: {
      confidence: 0.88,
      summary:
        'WHO 2018 pre-eclampsia guidelines: MgSO4 for severe features. FIGO: delivery definitive treatment if maternal/fetal compromise.',
      raw: { guidelines: ['WHO 2018', 'FIGO'] },
    },
    imaging: {
      confidence: 0.84,
      summary:
        'Obstetric USG: single live fetus, cephalic, EFW 1.72 kg (appropriate for GA). AF index 8 cm. Doppler UA PI elevated.',
      raw: { efw: 1720, afi: 8, doppler: 'UA PI elevated' },
    },
    epidemiological: {
      confidence: 0.76,
      summary:
        'Bihar pre-eclampsia incidence 8.2% (NFHS-5). Rural Patna — limited ICU access; tele-obstetric consult arranged.',
      raw: { incidence: 0.082, teleconsult: true },
    },
  },
  50
)

const case4Differential: DiagnosisCandidate[] = [
  {
    id: 'DIAG-004-01',
    rank: 1,
    diagnosisName: 'Pre-eclampsia with severe features',
    icdCode: 'JA24.3',
    confidence: 0.79,
    supportingEvidence: [
      {
        id: 'EV-004-01',
        source: 'BP 168/112 + proteinuria 3+ (ACR 420 mg/g)',
        sourceType: 'lab',
        qualityLevel: 'high',
        excerpt: 'Hypertension with significant proteinuria after 20 weeks meets pre-eclampsia criteria',
      },
      {
        id: 'EV-004-02',
        source: 'Symptoms — headache, epigastric pain, visual disturbance',
        sourceType: 'history',
        qualityLevel: 'high',
        excerpt: 'Severe features present per WHO/FIGO criteria',
      },
    ],
    contradictingFactors: ['Senior obstetric review pending', 'Platelets borderline — monitor for HELLP'],
    drugWarnings: [],
    recommendedTests: ['LDH repeat q12h', 'Peripheral smear for schistocytes', 'Daily fetal monitoring'],
    doctorDecision: 'pending',
    agentAgreementScore: 0.83,
  },
  {
    id: 'DIAG-004-02',
    rank: 2,
    diagnosisName: 'HELLP syndrome',
    icdCode: 'JA24.4',
    confidence: 0.28,
    supportingEvidence: [
      {
        id: 'EV-004-03',
        source: 'AST 68 U/L + LDH 380 U/L + platelets 98,000/µL',
        sourceType: 'lab',
        qualityLevel: 'medium',
        excerpt: 'Partial laboratory criteria for HELLP — platelets not yet <100,000 sustained',
      },
    ],
    contradictingFactors: ['Platelets still above 100,000 on repeat needed', 'No haemolysis on smear yet'],
    drugWarnings: [],
    recommendedTests: ['Peripheral smear', 'Bilirubin', 'Haptoglobin'],
    doctorDecision: 'pending',
    agentAgreementScore: 0.68,
  },
]

const case4Labs: LabResult[] = [
  {
    id: 'LAB-004-01',
    name: 'Urine albumin:creatinine ratio',
    value: 420,
    unit: 'mg/g',
    referenceMin: 0,
    referenceMax: 30,
    status: 'critical',
    recordedAt: ts(48),
  },
  {
    id: 'LAB-004-02',
    name: 'Platelet count',
    value: 98000,
    unit: '/µL',
    referenceMin: 150000,
    referenceMax: 400000,
    status: 'low',
    recordedAt: ts(48),
  },
  {
    id: 'LAB-004-03',
    name: 'AST',
    value: 68,
    unit: 'U/L',
    referenceMin: 10,
    referenceMax: 40,
    status: 'high',
    recordedAt: ts(48),
  },
  {
    id: 'LAB-004-04',
    name: 'LDH',
    value: 380,
    unit: 'U/L',
    referenceMin: 140,
    referenceMax: 280,
    status: 'high',
    recordedAt: ts(48),
  },
]

const case4Vitals: Vitals[] = [
  {
    id: 'VIT-004-01',
    patientId: 'PAT-004',
    caseId: 'CASE-004',
    recordedAt: ts(49),
    bpSystolic: 168,
    bpDiastolic: 112,
    heartRate: 92,
    respiratoryRate: 20,
    temperatureCelsius: 37.0,
    spo2: 98,
    weightKg: 64,
    heightCm: 155,
    bmi: 26.6,
    recordedBy: 'Staff Nurse Rekha',
  },
]

// ─── Case 5: Arjun Mehta — TB vs Lymphoma ────────────────────────────────────

const case5Agents = buildAgentOutputs(
  {
    nlp: {
      confidence: 0.88,
      summary:
        '6-week low-grade fever, 7 kg weight loss, drenching night sweats, dry cough. No haemoptysis. IT professional, Mumbai.',
      raw: { bSymptoms: true, weightLossKg: 7, durationWeeks: 6 },
    },
    hypothesis: {
      confidence: 0.84,
      summary:
        'Pulmonary TB (68%). Hodgkin lymphoma (54%). Sarcoidosis (22%). HIV-associated lymphoma lower prior without risk factors (12%).',
      raw: { ranked: ['CA22.0', '2B30.0', '4B20'] },
    },
    lab: {
      confidence: 0.86,
      summary:
        'Hb 9.8 g/dL, ESR 92 mm/hr, LDH 420 U/L, ALP 180 U/L. GeneXpert sputum pending. TB Gold IGRA sent.',
      raw: { esr: 92, ldh: 420, haemoglobin: 9.8 },
    },
    drug: {
      confidence: 0.80,
      summary:
        'No empirical anti-TB until tissue diagnosis. Supportive care only. If TB confirmed: 2HRZE/4HR (NTEP, NLEM). If lymphoma: oncology referral.',
      raw: { empiricalTb: false, ntepRegimen: '2HRZE/4HR' },
    },
    temporal: {
      confidence: 0.82,
      summary:
        'Subacute 6-week course. Without diagnosis within 2 weeks, 68% predicted clinical deterioration. EBUS-TBNA scheduled urgently.',
      raw: { weeksSinceOnset: 6, deteriorationRisk: 0.68 },
    },
    evidence: {
      confidence: 0.87,
      summary:
        'India TB Report 2025: Mumbai incidence 210/100,000. Ann Oncol 2023: mediastinal mass + B-symptoms — TB and lymphoma are leading differentials.',
      raw: { tbIncidence: 210, citations: ['India TB Report 2025'] },
    },
    imaging: {
      confidence: 0.93,
      summary:
        'CT chest: 4.2 cm mediastinal mass, bilateral hilar lymphadenopathy, no cavitation. PET-CT recommended for staging if lymphoma confirmed.',
      raw: { massSizeCm: 4.2, hilarNodes: true, cavitation: false },
    },
    epidemiological: {
      confidence: 0.85,
      summary:
        'Mumbai urban TB burden high. No known TB contact. Age 42 — Hodgkin lymphoma peak incidence bimodal; second peak 40–55 years.',
      raw: { tbBurden: 'high', hlAgePeak: '40-55' },
    },
  },
  100
)

const case5Differential: DiagnosisCandidate[] = [
  {
    id: 'DIAG-005-01',
    rank: 1,
    diagnosisName: 'Pulmonary tuberculosis',
    icdCode: 'CA22.0',
    confidence: 0.68,
    supportingEvidence: [
      {
        id: 'EV-005-01',
        source: 'ESR 92 mm/hr + subacute fever + weight loss',
        sourceType: 'lab',
        qualityLevel: 'medium',
        excerpt: 'Constitutional symptoms with elevated ESR consistent with TB',
      },
      {
        id: 'EV-005-02',
        source: 'Mumbai TB incidence 210/100,000',
        sourceType: 'history',
        qualityLevel: 'medium',
        excerpt: 'High regional TB burden increases pre-test probability',
      },
    ],
    contradictingFactors: ['GeneXpert pending', 'No cavitation on CT', 'No documented TB contact'],
    drugWarnings: [],
    recommendedTests: ['GeneXpert MTB/RIF', 'TB Gold IGRA', 'EBUS-TBNA', 'HIV PITC'],
    doctorDecision: 'pending',
    agentAgreementScore: 0.74,
  },
  {
    id: 'DIAG-005-02',
    rank: 2,
    diagnosisName: 'Hodgkin lymphoma',
    icdCode: '2B30.0',
    confidence: 0.54,
    supportingEvidence: [
      {
        id: 'EV-005-03',
        source: 'CT — 4.2 cm mediastinal mass + bilateral hilar nodes',
        sourceType: 'imaging',
        qualityLevel: 'high',
        excerpt: 'Mediastinal lymphadenopathy with B-symptoms highly suspicious for lymphoma',
      },
      {
        id: 'EV-005-04',
        source: 'LDH 420 U/L — elevated',
        sourceType: 'lab',
        qualityLevel: 'medium',
        excerpt: 'LDH elevation supports lymphoproliferative disorder',
      },
    ],
    contradictingFactors: ['Tissue diagnosis required — not yet obtained'],
    drugWarnings: [],
    recommendedTests: ['EBUS-TBNA / mediastinoscopy', 'PET-CT', 'Bone marrow biopsy if indicated'],
    doctorDecision: 'pending',
    agentAgreementScore: 0.71,
  },
  {
    id: 'DIAG-005-03',
    rank: 3,
    diagnosisName: 'Sarcoidosis',
    icdCode: '4B20',
    confidence: 0.22,
    supportingEvidence: [
      {
        id: 'EV-005-05',
        source: 'Bilateral hilar lymphadenopathy on CT',
        sourceType: 'imaging',
        qualityLevel: 'medium',
        excerpt: 'Bilateral hilar adenopathy is classic for sarcoidosis stage I',
      },
    ],
    contradictingFactors: ['Significant weight loss and fever less typical', 'ACE level not yet tested'],
    drugWarnings: [],
    recommendedTests: ['Serum ACE', 'Tissue biopsy for non-caseating granulomas'],
    doctorDecision: 'pending',
    agentAgreementScore: 0.58,
  },
]

const case5Labs: LabResult[] = [
  {
    id: 'LAB-005-01',
    name: 'ESR',
    value: 92,
    unit: 'mm/hr',
    referenceMin: 0,
    referenceMax: 20,
    status: 'high',
    recordedAt: ts(98),
  },
  {
    id: 'LAB-005-02',
    name: 'LDH',
    value: 420,
    unit: 'U/L',
    referenceMin: 140,
    referenceMax: 280,
    status: 'high',
    recordedAt: ts(98),
  },
  {
    id: 'LAB-005-03',
    name: 'Haemoglobin',
    value: 9.8,
    unit: 'g/dL',
    referenceMin: 13,
    referenceMax: 17,
    status: 'low',
    recordedAt: ts(98),
  },
  {
    id: 'LAB-005-04',
    name: 'Alkaline phosphatase',
    value: 180,
    unit: 'U/L',
    referenceMin: 44,
    referenceMax: 147,
    status: 'high',
    recordedAt: ts(98),
  },
]

const case5Vitals: Vitals[] = [
  {
    id: 'VIT-005-01',
    patientId: 'PAT-005',
    caseId: 'CASE-005',
    recordedAt: ts(99),
    bpSystolic: 112,
    bpDiastolic: 72,
    heartRate: 96,
    respiratoryRate: 18,
    temperatureCelsius: 37.6,
    spo2: 97,
    weightKg: 64,
    heightCm: 175,
    bmi: 20.9,
    recordedBy: 'Staff Nurse Priya',
  },
]

// ─── Assembled cases ─────────────────────────────────────────────────────────

export const mockCases: Case[] = [
  {
    id: 'CASE-001',
    patientId: 'PAT-001',
    patientName: 'Rajesh Kumar',
    status: 'active',
    triageLevel: 'yellow',
    chiefComplaint: 'High-grade fever with rigors for 5 days',
    clinicalNotes:
      '54-year-old male from Jaipur rural with 5-day high-grade fever (39.1°C), cyclical rigors, headache, and myalgia. Known HTN and T2DM. Platelets 62,000/µL. Malaria-dengue differential in monsoon season.',
    language: 'Hindi',
    department: 'Internal Medicine',
    assignedDoctorId: 'DOC-003',
    assignedDoctorName: 'Dr. Suresh Agarwal',
    pipelineStatus: 'complete',
    differential: case1Differential,
    agentOutputs: case1Agents,
    interAgentAgreementScore: 0.82,
    conflicts: [
      {
        id: 'CONF-001-01',
        agent1Id: 'hypothesis',
        agent2Id: 'epidemiological',
        conflictType: 'prior_adjustment',
        agent1Claim: 'Malaria ranked #1 at 76% confidence',
        agent2Claim: 'Active dengue cluster raises dengue prior to co-equal with malaria',
        resolution: 'Orchestrator weighted both equally pending NS1 and smear results',
        resolvedByOrchestrator: true,
      },
    ],
    riskScores: { deterioration24h: 0.71, readmission30d: 0.38, icuEscalation: 0.55 },
    vitals: case1Vitals,
    labResults: case1Labs,
    uploadedDocuments: [
      {
        id: 'DOC-001-01',
        fileName: 'cbc_report_rajesh.pdf',
        fileType: 'pdf',
        url: '/mock/documents/cbc_report_rajesh.pdf',
        uploadedAt: ts(58),
        uploadedBy: 'Lab Technician Ramesh',
      },
    ],
    notes: [
      {
        id: 'NOTE-001-01',
        caseId: 'CASE-001',
        authorId: 'DOC-003',
        authorName: 'Dr. Suresh Agarwal',
        content: 'Presumptive malaria treatment discussed pending smear. Avoid NSAIDs.',
        language: 'Hindi',
        createdAt: ts(10),
        updatedAt: ts(10),
      },
    ],
    collaborators: ['DOC-003', 'NURSE-KAVITA'],
    createdAt: ts(60),
    updatedAt: ts(5),
  },
  {
    id: 'CASE-002',
    patientId: 'PAT-003',
    patientName: 'Mohammad Salim',
    status: 'critical',
    triageLevel: 'red',
    chiefComplaint: 'Severe breathlessness with fever for 3 days',
    clinicalNotes:
      '67-year-old male with COPD and HTN presenting with acute dyspnoea, purulent sputum, fever 38.9°C, and confusion. SpO2 88% on room air. CXR shows RLL consolidation. Sepsis alert active.',
    language: 'Hindi/Urdu',
    department: 'Pulmonology',
    assignedDoctorId: 'DOC-006',
    assignedDoctorName: 'Dr. Farhan Siddiqui',
    pipelineStatus: 'complete',
    differential: case2Differential,
    agentOutputs: case2Agents,
    interAgentAgreementScore: 0.86,
    conflicts: [],
    riskScores: { deterioration24h: 0.78, readmission30d: 0.45, icuEscalation: 0.72 },
    vitals: case2Vitals,
    labResults: case2Labs,
    uploadedDocuments: [
      {
        id: 'DOC-002-01',
        fileName: 'cxr_salim.jpg',
        fileType: 'image',
        url: '/mock/documents/cxr_salim.jpg',
        uploadedAt: ts(32),
        uploadedBy: 'Radiographer Ayesha',
      },
    ],
    notes: [
      {
        id: 'NOTE-002-01',
        caseId: 'CASE-002',
        authorId: 'DOC-006',
        authorName: 'Dr. Farhan Siddiqui',
        content: 'NIV started. IV antibiotics given. ICU bed requested.',
        language: 'Hindi/Urdu',
        createdAt: ts(20),
        updatedAt: ts(18),
      },
    ],
    collaborators: ['DOC-006', 'DOC-ICU-01', 'NURSE-IMRAN'],
    createdAt: ts(35),
    updatedAt: ts(12),
  },
  {
    id: 'CASE-003',
    patientId: 'PAT-002',
    patientName: 'Priya Iyer',
    status: 'closed',
    triageLevel: 'green',
    chiefComplaint: 'Severe unilateral headache for 6 hours',
    clinicalNotes:
      '34-year-old female with recurrent unilateral throbbing headache, photophobia, and nausea. CT head normal. Diagnosed as migraine without aura. Responded to Sumatriptan.',
    language: 'Tamil',
    department: 'Neurology',
    assignedDoctorId: 'DOC-007',
    assignedDoctorName: 'Dr. Lakshmi Venkatesh',
    pipelineStatus: 'complete',
    differential: case3Differential,
    agentOutputs: case3Agents,
    interAgentAgreementScore: 0.91,
    conflicts: [],
    riskScores: { deterioration24h: 0.08, readmission30d: 0.15, icuEscalation: 0.02 },
    vitals: case3Vitals,
    labResults: [],
    uploadedDocuments: [
      {
        id: 'DOC-003-01',
        fileName: 'ct_head_priya.pdf',
        fileType: 'pdf',
        url: '/mock/documents/ct_head_priya.pdf',
        uploadedAt: ts(205),
        uploadedBy: 'Radiologist Dr. Menon',
      },
    ],
    notes: [
      {
        id: 'NOTE-003-01',
        caseId: 'CASE-003',
        authorId: 'DOC-007',
        authorName: 'Dr. Lakshmi Venkatesh',
        content: 'Migraine without aura confirmed. Propranolol prophylaxis started.',
        language: 'Tamil',
        createdAt: ts(190),
        updatedAt: ts(190),
      },
    ],
    collaborators: ['DOC-007'],
    createdAt: ts(220),
    updatedAt: ts(180),
    closedAt: ts(175),
    finalDiagnosis: 'Migraine without aura',
    outcome: 'Discharged home with abortive and prophylactic therapy. Follow-up in 4 weeks.',
  },
  {
    id: 'CASE-004',
    patientId: 'PAT-004',
    patientName: 'Sunita Devi',
    status: 'pending_review',
    triageLevel: 'orange',
    chiefComplaint: 'Headache and swelling at 32 weeks pregnancy',
    clinicalNotes:
      '28-year-old primigravida at 32 weeks with headache, visual blurring, epigastric pain. BP 168/112, proteinuria 3+. Pre-eclampsia with severe features suspected. Awaiting senior obstetric review.',
    language: 'Bhojpuri/Hindi',
    department: 'Obstetrics & Gynaecology',
    assignedDoctorId: 'DOC-008',
    assignedDoctorName: 'Dr. Ananya Mishra',
    pipelineStatus: 'complete',
    differential: case4Differential,
    agentOutputs: case4Agents,
    interAgentAgreementScore: 0.83,
    conflicts: [
      {
        id: 'CONF-004-01',
        agent1Id: 'lab',
        agent2Id: 'hypothesis',
        conflictType: 'diagnosis_ranking',
        agent1Claim: 'Platelets 98,000 — borderline, HELLP criteria partially met',
        agent2Claim: 'Pre-eclampsia with severe features is primary diagnosis at 79%',
        resolution: 'Orchestrator maintained pre-eclampsia as #1 with HELLP as #2 pending repeat labs',
        resolvedByOrchestrator: true,
      },
    ],
    riskScores: { deterioration24h: 0.62, readmission30d: 0.55, icuEscalation: 0.48 },
    vitals: case4Vitals,
    labResults: case4Labs,
    uploadedDocuments: [
      {
        id: 'DOC-004-01',
        fileName: 'obstetric_usg_sunita.pdf',
        fileType: 'pdf',
        url: '/mock/documents/obstetric_usg_sunita.pdf',
        uploadedAt: ts(47),
        uploadedBy: 'Sonographer Meena',
      },
    ],
    notes: [
      {
        id: 'NOTE-004-01',
        caseId: 'CASE-004',
        authorId: 'DOC-008',
        authorName: 'Dr. Ananya Mishra',
        content: 'MgSO4 loading initiated. Tele-obstetric consult scheduled. Pending senior review.',
        language: 'Hindi',
        createdAt: ts(42),
        updatedAt: ts(40),
      },
    ],
    collaborators: ['DOC-008', 'DOC-OBS-SENIOR', 'NURSE-REKHA'],
    createdAt: ts(50),
    updatedAt: ts(35),
  },
  {
    id: 'CASE-005',
    patientId: 'PAT-005',
    patientName: 'Arjun Mehta',
    status: 'active',
    triageLevel: 'orange',
    chiefComplaint: 'Prolonged fever and weight loss for 6 weeks',
    clinicalNotes:
      '42-year-old male from Mumbai with 6-week low-grade fever, 7 kg weight loss, night sweats, and dry cough. CT chest: 4.2 cm mediastinal mass with bilateral hilar lymphadenopathy. TB vs lymphoma differential.',
    language: 'Marathi/English',
    department: 'Internal Medicine',
    assignedDoctorId: 'DOC-009',
    assignedDoctorName: 'Dr. Rajesh Patil',
    pipelineStatus: 'complete',
    differential: case5Differential,
    agentOutputs: case5Agents,
    interAgentAgreementScore: 0.74,
    conflicts: [
      {
        id: 'CONF-005-01',
        agent1Id: 'hypothesis',
        agent2Id: 'imaging',
        conflictType: 'diagnosis_ranking',
        agent1Claim: 'TB ranked #1 at 68% given regional epidemiology',
        agent2Claim: 'Mediastinal mass morphology favours lymphoma over TB (no cavitation)',
        resolution: 'Orchestrator flagged as high-disagreement case — tissue diagnosis mandatory',
        resolvedByOrchestrator: false,
      },
    ],
    riskScores: { deterioration24h: 0.45, readmission30d: 0.68, icuEscalation: 0.22 },
    vitals: case5Vitals,
    labResults: case5Labs,
    uploadedDocuments: [
      {
        id: 'DOC-005-01',
        fileName: 'ct_chest_arjun.pdf',
        fileType: 'pdf',
        url: '/mock/documents/ct_chest_arjun.pdf',
        ocrText: '4.2 cm mediastinal mass, bilateral hilar lymphadenopathy, no cavitation',
        uploadedAt: ts(97),
        uploadedBy: 'Radiologist Dr. Shah',
      },
    ],
    notes: [
      {
        id: 'NOTE-005-01',
        caseId: 'CASE-005',
        authorId: 'DOC-009',
        authorName: 'Dr. Rajesh Patil',
        content: 'EBUS-TBNA scheduled. GeneXpert and TB Gold sent. Oncology referral parallel.',
        language: 'English',
        createdAt: ts(90),
        updatedAt: ts(85),
      },
    ],
    collaborators: ['DOC-009', 'DOC-ONC-01'],
    createdAt: ts(100),
    updatedAt: ts(75),
  },
]

export const mockCaseListItems: CaseListItem[] = mockCases.map((c) => {
  const patient = {
    'PAT-001': { age: 54, gender: 'male' as const },
    'PAT-002': { age: 34, gender: 'female' as const },
    'PAT-003': { age: 67, gender: 'male' as const },
    'PAT-004': { age: 28, gender: 'female' as const },
    'PAT-005': { age: 42, gender: 'male' as const },
  }[c.patientId] ?? { age: 0, gender: 'other' as const }

  const top = c.differential[0]
  return {
    id: c.id,
    patientId: c.patientId,
    patientName: c.patientName ?? '',
    patientAge: patient.age,
    patientGender: patient.gender,
    status: c.status,
    triageLevel: c.triageLevel,
    chiefComplaint: c.chiefComplaint,
    topDiagnosis: top?.diagnosisName,
    topDiagnosisConfidence: top?.confidence,
    assignedDoctorName: c.assignedDoctorName,
    department: c.department,
    pipelineStatus: c.pipelineStatus,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  }
})

/** @deprecated Use mockCaseListItems */
export const mockCaseList = mockCaseListItems

export function getCaseById(id: string): Case | undefined {
  return mockCases.find((c) => c.id === id)
}

export const mockCase = mockCases[0]
export const mockAgentOutputs = mockCases[0].agentOutputs
export const mockVitals: Vitals[] = mockCases.flatMap((c) => c.vitals)
