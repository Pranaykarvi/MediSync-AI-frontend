import type { Case, CaseListItem, AgentOutput, DiagnosisCandidate } from '@/types/case'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ts = (minutesAgo: number) =>
  new Date(Date.now() - minutesAgo * 60_000).toISOString()

// ─── Case 1: Prasad Raghunathan — Malaria/Dengue ─────────────────────────────

const case1AgentOutputs: AgentOutput[] = [
  {
    agentId: 'nlp',
    agentName: 'NLP Processor',
    status: 'complete',
    confidence: 0.91,
    summary:
      'Extracted key symptoms: high-grade fever (5 days), cyclical rigors, headache, myalgia, nausea. No cough, no rash, no bleeding symptoms. Travel history: rural Barmer district near seasonal water body. Farming occupation confirmed.',
    rawOutput: {
      entities: ['fever', 'rigors', 'headache', 'myalgia', 'nausea'],
      negations: ['cough', 'rash', 'bleeding'],
      temporality: { fever: '5 days', rigors: '3 days' },
      occupation: 'Farming',
      waterExposure: true,
    },
    sourcesUsed: ['Clinical notes', 'Patient interview (Hindi)'],
    completedAt: ts(12),
    durationMs: 1840,
  },
  {
    agentId: 'hypothesis',
    agentName: 'Hypothesis Generator',
    status: 'complete',
    confidence: 0.85,
    summary:
      'Primary hypothesis: P. falciparum malaria given cyclical fever pattern, Barmer geography (high API), and thrombocytopenia. Dengue fever is a strong co-differential — NS1 pending. Typhoid less likely (no relative bradycardia, no rose spots). Leptospirosis possible given occupational water exposure.',
    rawOutput: {
      ranked: [
        { diagnosis: 'P. falciparum malaria', prior: 0.78 },
        { diagnosis: 'Dengue hemorrhagic fever', prior: 0.65 },
        { diagnosis: 'Typhoid fever', prior: 0.42 },
        { diagnosis: 'Leptospirosis', prior: 0.28 },
      ],
    },
    sourcesUsed: ['Clinical notes', 'Epidemiological database', 'WHO endemic zone maps'],
    completedAt: ts(11),
    durationMs: 2310,
  },
  {
    agentId: 'lab',
    agentName: 'Lab Interpreter',
    status: 'complete',
    confidence: 0.88,
    summary:
      'Critical: Platelets 65,000/µL (ref 150,000–400,000) — severe thrombocytopenia. WBC 3,200/µL (leukopenia). Haemoglobin 9.8 g/dL (mild anaemia). ALT 78 U/L (mild hepatic involvement). NS1 antigen: pending. Peripheral smear sent urgently for malaria parasites.',
    rawOutput: {
      labs: {
        platelets: { value: 65000, unit: '/µL', refRange: '150000–400000', status: 'critical' },
        wbc: { value: 3200, unit: '/µL', refRange: '4000–11000', status: 'low' },
        haemoglobin: { value: 9.8, unit: 'g/dL', refRange: '13–17', status: 'low' },
        alt: { value: 78, unit: 'U/L', refRange: '7–56', status: 'high' },
        ns1Antigen: { value: 'pending' },
        peripheralSmear: { value: 'pending', urgency: 'stat' },
      },
    },
    sourcesUsed: ['CBC report', 'LFT report', 'Lab information system'],
    completedAt: ts(10),
    durationMs: 1560,
  },
  {
    agentId: 'drug',
    agentName: 'Drug Safety Agent',
    status: 'complete',
    confidence: 0.93,
    summary:
      'Artemether-Lumefantrine (AL) is first-line for uncomplicated P. falciparum malaria (NLEM 2022). Patient has T2DM — monitor for hypoglycaemia if Quinine used. G6PD status unavailable — Primaquine deferred until G6PD result obtained. NSAIDs contraindicated if dengue not excluded.',
    rawOutput: {
      recommendedRegimen: 'Artemether 20mg + Lumefantrine 120mg — 6-dose over 3 days',
      contraindications: ['Primaquine (G6PD unknown)', 'Aspirin/NSAIDs (dengue not excluded)'],
      interactions: ['Quinine + Glibenclamide → enhanced hypoglycaemia (moderate)'],
      nlemDrugs: ['Artemether', 'Lumefantrine', 'Artesunate'],
    },
    sourcesUsed: ['NLEM 2022', 'WHO Malaria Treatment Guidelines 2023', 'Micromedex'],
    completedAt: ts(9),
    durationMs: 1320,
  },
  {
    agentId: 'temporal',
    agentName: 'Temporal Reasoner',
    status: 'complete',
    confidence: 0.82,
    summary:
      'Day 5 of febrile illness. Platelet nadir in dengue typically occurs Days 4–6, suggesting concurrent dengue cannot be excluded. Risk of progression to cerebral malaria or dengue shock syndrome within 24–48h without treatment. Urgent smear result and empirical treatment are critical.',
    rawOutput: {
      timeline: [
        { day: 1, event: 'Fever onset, rigors begin' },
        { day: 3, event: 'Rigors intensify, headache worsens' },
        { day: 5, event: 'Presents to facility — thrombocytopenia detected' },
      ],
      predictedCourse: 'Deterioration likely within 24–48h if untreated',
      criticalWindow: 'Immediate',
    },
    sourcesUsed: ['Clinical notes', 'WHO dengue timeline data'],
    completedAt: ts(8),
    durationMs: 2100,
  },
  {
    agentId: 'evidence',
    agentName: 'Evidence Retriever',
    status: 'complete',
    confidence: 0.87,
    summary:
      'NEJM 2019: Platelets <100k in malaria associated with severe disease in 34% of cases. WHO 2023: Artemisinin-based combination therapy is gold standard for falciparum malaria. Lancet 2022: Malaria–dengue co-infection in Rajasthan endemic zones occurs in 8.3% of febrile presentations.',
    rawOutput: {
      citations: [
        { pmid: '31189040', title: 'Severe malaria thrombocytopenia', journal: 'NEJM 2019' },
        { title: 'WHO Malaria Treatment Guidelines 2023', source: 'WHO' },
        { pmid: '35598622', title: 'Malaria-dengue co-infection rates — India', journal: 'Lancet 2022' },
      ],
    },
    sourcesUsed: ['PubMed', 'WHO guidelines repository', 'Cochrane database'],
    completedAt: ts(7),
    durationMs: 3450,
  },
  {
    agentId: 'imaging',
    agentName: 'Imaging Analyst',
    status: 'complete',
    confidence: 0.62,
    summary:
      'No imaging ordered. Bedside USG abdomen recommended to screen for splenomegaly and assess splenic rupture risk (a known complication of malaria). Chest X-ray has low yield in this presentation. Imaging adds limited value compared to lab and smear results.',
    rawOutput: {
      imagingOrdered: false,
      recommendation: 'Bedside USG abdomen — splenomegaly, splenic rupture screen',
      cxrYield: 'Low in current presentation',
    },
    sourcesUsed: ['Radiology order system'],
    completedAt: ts(6),
    durationMs: 890,
  },
  {
    agentId: 'epidemiological',
    agentName: 'Epidemiological Agent',
    status: 'complete',
    confidence: 0.91,
    summary:
      'Barmer district, Rajasthan: Annual Parasite Index (API) > 2 — high-endemicity zone for P. falciparum. NVBDCP reports active dengue outbreak in Western Rajasthan (July 2026). Monsoon season — peak Anopheles and Aedes vector activity. Community risk: high. Leptospirosis also seasonal with water body exposure.',
    rawOutput: {
      malariaApi: 2.3,
      dengueCasesThisWeek: 47,
      district: 'Barmer, Rajasthan',
      season: 'Monsoon — peak vector season',
      outbreakAlert: true,
      leptospirosisSeasonal: true,
    },
    sourcesUsed: ['NVBDCP 2026 data', 'IDSP weekly bulletin', 'Rajasthan State Health Dept'],
    completedAt: ts(5),
    durationMs: 1780,
  },
]

const case1Differential: DiagnosisCandidate[] = [
  {
    id: 'DIAG-001-01',
    rank: 1,
    diagnosisName: 'Plasmodium falciparum malaria',
    icdCode: '1F40.0',
    confidence: 0.78,
    supportingEvidence: [
      {
        source: 'CBC — Platelets 65,000/µL (severe thrombocytopenia)',
        sourceType: 'lab',
        qualityLevel: 'high',
        excerpt: 'Severe thrombocytopenia strongly associated with P. falciparum in endemic zones',
      },
      {
        source: 'Epidemiological — Barmer district (API > 2), monsoon season',
        sourceType: 'history',
        qualityLevel: 'high',
        excerpt: 'High-endemicity zone with peak vector activity',
      },
      {
        source: 'WHO Malaria Treatment Guidelines 2023',
        sourceType: 'guideline',
        qualityLevel: 'high',
        excerpt:
          'Cyclical fever + rigors + thrombocytopenia in endemic area: presumptive malaria treatment indicated pending smear result',
        url: 'https://www.who.int/publications/i/item/9789240086173',
      },
    ],
    contradictingFactors: ['Peripheral smear result pending', 'NS1 antigen pending — dengue not excluded'],
    drugWarnings: [
      {
        severity: 'moderate',
        drug1: 'Quinine',
        drug2: 'Glibenclamide',
        description:
          'Enhanced hypoglycaemia risk in diabetic patient — monitor blood glucose every 4 hours if Quinine is used',
      },
    ],
    recommendedTests: [
      'Thick and thin peripheral smear (stat)',
      'Malaria RDT (HRP2 + pLDH)',
      'G6PD quantitative assay (before Primaquine)',
      'NS1 antigen + IgM/IgG dengue serology',
      'Blood culture × 2 (aerobic)',
      'Widal (Typhidot IgM)',
    ],
    doctorDecision: 'pending',
  },
  {
    id: 'DIAG-001-02',
    rank: 2,
    diagnosisName: 'Dengue hemorrhagic fever',
    icdCode: '1D2Z',
    confidence: 0.65,
    supportingEvidence: [
      {
        source: 'CBC — Platelets 65,000/µL + WBC 3,200/µL (leukopenia)',
        sourceType: 'lab',
        qualityLevel: 'high',
        excerpt: 'Leukopenia + thrombocytopenia: hallmark haematological pattern of dengue fever',
      },
      {
        source: 'NVBDCP outbreak alert — July 2026, Western Rajasthan',
        sourceType: 'history',
        qualityLevel: 'medium',
        excerpt: '47 dengue cases reported in district this week — active outbreak',
      },
    ],
    contradictingFactors: ['NS1 antigen result pending', 'No rash documented', 'No positive tourniquet test'],
    drugWarnings: [
      {
        severity: 'critical',
        drug1: 'Aspirin / NSAIDs',
        drug2: 'Dengue (suspected)',
        description:
          'All NSAIDs strictly contraindicated in suspected dengue — increases haemorrhagic risk significantly',
      },
    ],
    recommendedTests: [
      'NS1 antigen (Day 1–5 sensitivity: 98%)',
      'IgM/IgG dengue serology',
      'Haematocrit q6h',
      'Tourniquet test',
    ],
    doctorDecision: 'pending',
  },
  {
    id: 'DIAG-001-03',
    rank: 3,
    diagnosisName: 'Typhoid fever',
    icdCode: '1A07.0',
    confidence: 0.42,
    supportingEvidence: [
      {
        source: 'Duration of fever > 5 days + rural water source',
        sourceType: 'history',
        qualityLevel: 'medium',
        excerpt: 'Prolonged fever in area with potential contaminated water supply',
      },
    ],
    contradictingFactors: [
      'No relative bradycardia (HR 110 bpm)',
      'No rose spots documented',
      'No hepatosplenomegaly on examination',
      'Leukopenia atypical in early typhoid',
    ],
    drugWarnings: [],
    recommendedTests: ['Widal (Typhidot IgM)', 'Blood culture (Salmonella typhi)', 'Urine culture'],
    doctorDecision: 'pending',
  },
  {
    id: 'DIAG-001-04',
    rank: 4,
    diagnosisName: 'Leptospirosis',
    icdCode: '1C10',
    confidence: 0.28,
    supportingEvidence: [
      {
        source: 'Occupational water body exposure during monsoon (farming)',
        sourceType: 'history',
        qualityLevel: 'medium',
        excerpt: 'Wading in stagnant water — Leptospira interrogans exposure risk',
      },
      {
        source: 'ALT 78 U/L — mild hepatic involvement',
        sourceType: 'lab',
        qualityLevel: 'medium',
        excerpt: 'Transaminase elevation occurs in Weil disease (hepatic leptospirosis)',
      },
    ],
    contradictingFactors: [
      'No conjunctival suffusion',
      'No jaundice',
      'Calf muscle tenderness not documented',
    ],
    drugWarnings: [],
    recommendedTests: ['Leptospira IgM ELISA (Leptocheck)', 'MAT serology', 'Urine microscopy', 'RFT'],
    doctorDecision: 'pending',
  },
]

// ─── Case 2: Meena Krishnamurthy — STEMI ──────────────────────────────────────

const case2AgentOutputs: AgentOutput[] = [
  {
    agentId: 'nlp',
    agentName: 'NLP Processor',
    status: 'complete',
    confidence: 0.97,
    summary:
      'Extracted critical keywords: crushing chest pain (2 hours, onset at rest), diaphoresis, nausea, radiation to left arm and jaw. Risk factors: "BP tablets 10 years", "cholesterol medicine". Presentation in Tamil — auto-translated for processing.',
    rawOutput: {
      entities: ['chest pain', 'diaphoresis', 'nausea', 'jaw pain', 'left arm radiation'],
      onset: '2 hours at rest',
      riskFactors: ['hypertension', 'dyslipidaemia', 'female 45y', 'obesity'],
    },
    sourcesUsed: ['Clinical notes', 'Tamil→English translation layer'],
    completedAt: ts(8),
    durationMs: 980,
  },
  {
    agentId: 'hypothesis',
    agentName: 'Hypothesis Generator',
    status: 'complete',
    confidence: 0.96,
    summary:
      'STEMI overwhelmingly likely: ST-elevation ECG + massively elevated troponin + diaphoresis. NSTEMI and UA represent the broader ACS differential. GERD is extremely unlikely in this acute presentation. Immediate cath lab activation is warranted.',
    rawOutput: {
      ranked: [
        { diagnosis: 'STEMI', prior: 0.91 },
        { diagnosis: 'NSTEMI', prior: 0.74 },
        { diagnosis: 'Unstable Angina', prior: 0.55 },
        { diagnosis: 'GERD / Oesophageal spasm', prior: 0.18 },
      ],
    },
    sourcesUsed: ['ECG interpretation', 'Troponin result', 'Clinical notes'],
    completedAt: ts(7),
    durationMs: 1120,
  },
  {
    agentId: 'lab',
    agentName: 'Lab Interpreter',
    status: 'complete',
    confidence: 0.98,
    summary:
      'CRITICAL: hs-Troponin I 4,280 pg/mL (ref <52 pg/mL) — 82× ULN, confirming myocardial necrosis. CK-MB: 78 U/L (ref <25). ECG: ST elevation V1–V4, reciprocal depression II/III/aVF — anterior STEMI. RBS: 14.2 mmol/L (hyperglycaemia — metabolic stress response).',
    rawOutput: {
      labs: {
        hsTroponinI: { value: 4280, unit: 'pg/mL', refRange: '<52', status: 'critical' },
        ckMb: { value: 78, unit: 'U/L', refRange: '<25', status: 'high' },
        ecgInterpretation: 'ST elevation V1–V4; reciprocal depression II/III/aVF — anterior STEMI',
        rbs: { value: 14.2, unit: 'mmol/L', refRange: '3.9–7.8', status: 'high' },
        inr: { value: 1.1, unit: '', refRange: '0.8–1.2', status: 'normal' },
      },
    },
    sourcesUsed: ['Troponin report', 'ECG system', 'CBC + coagulation profile'],
    completedAt: ts(6),
    durationMs: 1450,
  },
  {
    agentId: 'drug',
    agentName: 'Drug Safety Agent',
    status: 'complete',
    confidence: 0.94,
    summary:
      'Dual antiplatelet loading: Aspirin 325 mg + Ticagrelor 180 mg (preferred over Clopidogrel per PLATO trial). UFH 5000 IU IV bolus. High-intensity statin: Atorvastatin 80 mg. Tenecteplase if primary PCI unavailable within 120 min (NLEM 2022). No thrombolytic contraindications identified.',
    rawOutput: {
      acuteRegimen: [
        'Aspirin 325 mg oral stat',
        'Ticagrelor 180 mg oral stat',
        'UFH 5000 IU IV bolus',
        'Atorvastatin 80 mg oral',
        'Tenecteplase (if PCI unavailable >120 min)',
      ],
      contraindications: ['None identified'],
      nlemDrugs: ['Aspirin', 'Tenecteplase', 'Heparin', 'Atorvastatin'],
    },
    sourcesUsed: ['NLEM 2022', 'ACC/AHA ACS Guidelines 2022', 'Micromedex'],
    completedAt: ts(5),
    durationMs: 1230,
  },
  {
    agentId: 'temporal',
    agentName: 'Temporal Reasoner',
    status: 'complete',
    confidence: 0.95,
    summary:
      'Symptom onset 2 hours ago — within the 12-hour reperfusion window. Door-to-balloon (D2B) target is <90 min. Cath lab notified: estimated D2B 45 minutes. Every 30-minute delay increases mortality by ~7.5%. Myocardial salvage potential: high if reperfusion achieved promptly.',
    rawOutput: {
      symptomOnsetHours: 2,
      reperfusionWindowRemaining: '10 hours',
      d2bTargetMinutes: 90,
      estimatedD2bMinutes: 45,
      mortalityRiskPerDelay: '7.5% per 30 min',
    },
    sourcesUsed: ['Clinical notes', 'TIMI risk calculator', 'ACC/AHA D2B guidelines'],
    completedAt: ts(4),
    durationMs: 1890,
  },
  {
    agentId: 'evidence',
    agentName: 'Evidence Retriever',
    status: 'complete',
    confidence: 0.96,
    summary:
      'PLATO (NEJM 2009): Ticagrelor superior to Clopidogrel — 16% RRR in CV death/MI/stroke. STREAM (Lancet 2013): Fibrinolysis non-inferior to primary PCI when transport >60 min. Indian Heart Journal 2024: Women with STEMI present atypically in 38% of cases.',
    rawOutput: {
      citations: [
        { pmid: '19717846', title: 'PLATO trial — Ticagrelor vs Clopidogrel', journal: 'NEJM 2009' },
        { pmid: '23473396', title: 'STREAM trial — Fibrinolysis strategy', journal: 'Lancet 2013' },
        { title: 'Atypical STEMI presentation in Indian women', journal: 'Indian Heart Journal 2024' },
      ],
    },
    sourcesUsed: ['PubMed', 'Cochrane', 'Indian Heart Journal archive'],
    completedAt: ts(3),
    durationMs: 2870,
  },
  {
    agentId: 'imaging',
    agentName: 'Imaging Analyst',
    status: 'complete',
    confidence: 0.88,
    summary:
      'Bedside echo: Regional wall motion abnormality in anterior wall (LAD territory), EF estimated 38% (reduced). No pericardial effusion. CXR: mild cardiomegaly, early pulmonary venous congestion with Kerley B lines. Cath lab imaging will be definitive.',
    rawOutput: {
      echo: {
        rwma: 'Anterior wall — LAD territory',
        ef: '38%',
        pericardialEffusion: 'absent',
      },
      cxr: 'Mild cardiomegaly; early pulmonary venous congestion, Kerley B lines present',
    },
    sourcesUsed: ['Bedside echo report', 'CXR report'],
    completedAt: ts(2),
    durationMs: 2100,
  },
  {
    agentId: 'epidemiological',
    agentName: 'Epidemiological Agent',
    status: 'complete',
    confidence: 0.84,
    summary:
      'Chennai, Tamil Nadu: STEMI incidence 15.3 per 100,000 (urban). Women aged 45–55 with metabolic syndrome have 3.2× higher ACS risk vs national average. Chennai ACS Registry 2025: 22% of women with STEMI present without classical chest pain.',
    rawOutput: {
      cityStemiIncidence: 15.3,
      femaleMetabolicRiskMultiplier: 3.2,
      atypicalPresentationWomen: '22%',
      registry: 'Chennai ACS Registry 2025',
    },
    sourcesUsed: ['Chennai ACS Registry 2025', 'ICMR CVD burden report', 'State health statistics'],
    completedAt: ts(1),
    durationMs: 1560,
  },
]

const case2Differential: DiagnosisCandidate[] = [
  {
    id: 'DIAG-002-01',
    rank: 1,
    diagnosisName: 'ST-elevation myocardial infarction — anterior (LAD)',
    icdCode: 'BA80',
    confidence: 0.91,
    supportingEvidence: [
      {
        source: 'ECG — ST elevation V1–V4 with reciprocal changes II/III/aVF',
        sourceType: 'lab',
        qualityLevel: 'high',
        excerpt: 'ST elevation ≥2 mm in ≥2 contiguous leads: diagnostic of anterior STEMI (ACC/AHA 2022)',
      },
      {
        source: 'hs-Troponin I 4280 pg/mL — 82× ULN',
        sourceType: 'lab',
        qualityLevel: 'high',
        excerpt: 'Massively elevated troponin confirms significant myocardial necrosis',
      },
      {
        source: 'ACC/AHA 2022 STEMI Guidelines',
        sourceType: 'guideline',
        qualityLevel: 'high',
        excerpt: 'Immediate cath lab activation — door-to-balloon <90 min is the standard of care',
        url: 'https://www.ahajournals.org/doi/10.1161/CIR.0000000000001052',
      },
    ],
    contradictingFactors: ['EF 38% — possible prior LV dysfunction or acute cardiogenic shock'],
    drugWarnings: [
      {
        severity: 'critical',
        drug1: 'Ticagrelor',
        drug2: 'Oral anticoagulants',
        description:
          'Triple therapy (DAPT + OAC) substantially increases bleeding risk — avoid unless AF/VTE indication is mandatory',
      },
    ],
    recommendedTests: [
      'Urgent coronary angiography ± PCI',
      'Serial troponin at 3h and 6h',
      'Post-PCI echocardiogram',
      'Fasting lipid profile',
      'HbA1c (metabolic risk assessment)',
    ],
    doctorDecision: 'accepted',
    doctorNote: 'Cath lab activated. Patient consented for primary PCI. Loading doses given.',
  },
  {
    id: 'DIAG-002-02',
    rank: 2,
    diagnosisName: 'Non-ST-elevation myocardial infarction',
    icdCode: 'BA41',
    confidence: 0.74,
    supportingEvidence: [
      {
        source: 'hs-Troponin elevation + ischaemic symptoms',
        sourceType: 'lab',
        qualityLevel: 'high',
        excerpt: 'Troponin rise indicates myocardial injury consistent with ACS spectrum',
      },
    ],
    contradictingFactors: ['Definitive ST elevation pattern in V1–V4 makes STEMI diagnosis unambiguous'],
    drugWarnings: [],
    recommendedTests: ['Serial ECG every 30 min', 'Repeat troponin at 3h'],
    doctorDecision: 'rejected',
    doctorNote: 'ECG pattern confirms STEMI — not NSTEMI.',
  },
  {
    id: 'DIAG-002-03',
    rank: 3,
    diagnosisName: 'Unstable angina',
    icdCode: 'BA80.1',
    confidence: 0.55,
    supportingEvidence: [
      {
        source: 'Rest chest pain — ACS spectrum feature',
        sourceType: 'history',
        qualityLevel: 'medium',
        excerpt: 'Pain at rest is characteristic of unstable angina within the ACS spectrum',
      },
    ],
    contradictingFactors: [
      'Troponin massively elevated — by definition, UA requires troponin-negative',
      'ST elevation present',
    ],
    drugWarnings: [],
    recommendedTests: [],
    doctorDecision: 'rejected',
  },
  {
    id: 'DIAG-002-04',
    rank: 4,
    diagnosisName: 'Gastroesophageal reflux disease',
    icdCode: 'DA22',
    confidence: 0.18,
    supportingEvidence: [
      {
        source: 'Burning sensation component in chest pain description',
        sourceType: 'history',
        qualityLevel: 'low',
        excerpt: 'Non-cardiac chest pain can mimic ACS — GERD is a common mimic',
      },
    ],
    contradictingFactors: [
      'Diagnostic ECG changes',
      'Critically elevated troponin',
      'Diaphoresis',
      'Jaw and left arm radiation',
    ],
    drugWarnings: [],
    recommendedTests: [],
    doctorDecision: 'rejected',
  },
]

// ─── Case 3: Arjun Singh — Pulmonary TB ───────────────────────────────────────

const case3AgentOutputs: AgentOutput[] = [
  {
    agentId: 'nlp',
    agentName: 'NLP Processor',
    status: 'complete',
    confidence: 0.89,
    summary:
      'Extracted: productive cough (3 weeks), blood-streaked sputum, night sweats, 8 kg weight loss, low-grade evening fever, fatigue. Social history: shared PG accommodation (6 persons/room). Contact history: cousin — confirmed PTB, completed DOTS 2 years ago.',
    rawOutput: {
      entities: ['productive cough', 'haemoptysis', 'night sweats', 'weight loss', 'evening fever'],
      duration: '3 weeks',
      contactHistory: 'Cousin — confirmed PTB (DOTS completed)',
      housingCondition: 'Overcrowded PG — 6 persons per room',
    },
    sourcesUsed: ['Clinical notes', 'Social history interview (Hindi)'],
    completedAt: ts(25),
    durationMs: 1670,
  },
  {
    agentId: 'hypothesis',
    agentName: 'Hypothesis Generator',
    status: 'complete',
    confidence: 0.87,
    summary:
      'Pulmonary TB is the leading hypothesis: classical triad of cough >2 weeks + haemoptysis + weight loss in a high-burden state with TB contact history. Bacterial pneumonia is possible but less likely given the subacute 3-week course. Lung malignancy must be excluded given haemoptysis, even at age 34.',
    rawOutput: {
      ranked: [
        { diagnosis: 'Pulmonary TB', prior: 0.82 },
        { diagnosis: 'Community-acquired bacterial pneumonia', prior: 0.61 },
        { diagnosis: 'Lung malignancy', prior: 0.23 },
      ],
    },
    sourcesUsed: ['Clinical notes', 'NTEP diagnostic algorithm 2023'],
    completedAt: ts(24),
    durationMs: 2230,
  },
  {
    agentId: 'lab',
    agentName: 'Lab Interpreter',
    status: 'complete',
    confidence: 0.86,
    summary:
      'CONFIRMED: Sputum CBNAAT (GeneXpert MTB/RIF): MTB detected, Rifampicin resistance NOT detected — Drug-Sensitive TB. ESR 88 mm/hr (elevated). Mantoux 22 mm (strongly positive >15 mm). WBC 11,200/µL with lymphocytosis. Hb 10.8 g/dL (mild anaemia). LFT normal — pre-treatment baseline established.',
    rawOutput: {
      labs: {
        cbnaat: { value: 'MTB detected, RIF-susceptible', status: 'positive' },
        esr: { value: 88, unit: 'mm/hr', refRange: '0–20', status: 'high' },
        mantoux: { value: 22, unit: 'mm', interpretation: 'Strongly positive' },
        wbc: { value: 11200, unit: '/µL', differential: 'Lymphocytosis' },
        haemoglobin: { value: 10.8, unit: 'g/dL', refRange: '13–17', status: 'low' },
        lfts: 'Normal — pre-treatment baseline established',
      },
    },
    sourcesUsed: ['GeneXpert CBNAAT report', 'Haematology report', 'LFT report'],
    completedAt: ts(23),
    durationMs: 1890,
  },
  {
    agentId: 'drug',
    agentName: 'Drug Safety Agent',
    status: 'complete',
    confidence: 0.92,
    summary:
      'DS-TB: Category I DOTS — 2HRZE/4HR (NTEP 2023). Dosing for 68 kg: Isoniazid 300 mg + Rifampicin 600 mg + Pyrazinamide 1500 mg + Ethambutol 1100 mg daily (intensive phase, 2 months). Pyridoxine 10 mg daily (INH neuropathy prophylaxis). Monthly LFT monitoring mandatory (hepatotoxicity risk).',
    rawOutput: {
      regimen: '2HRZE/4HR (Category I DOTS)',
      intensivePhase: ['Isoniazid 300 mg', 'Rifampicin 600 mg', 'Pyrazinamide 1500 mg', 'Ethambutol 1100 mg'],
      continuationPhase: ['Isoniazid 300 mg', 'Rifampicin 600 mg'],
      adjuvant: 'Pyridoxine 10 mg daily',
      monitoringPlan: 'LFT monthly; visual acuity baseline (Ethambutol); sputum smear at month 2',
      nlemDrugs: ['Isoniazid', 'Rifampicin', 'Pyrazinamide', 'Ethambutol'],
    },
    sourcesUsed: ['NTEP Guidelines 2023', 'NLEM 2022', 'WHO TB Treatment Guidelines 2022'],
    completedAt: ts(22),
    durationMs: 1540,
  },
  {
    agentId: 'temporal',
    agentName: 'Temporal Reasoner',
    status: 'complete',
    confidence: 0.83,
    summary:
      '3-week subacute onset is classical for TB. Sputum smear conversion expected by 2 months of treatment (NTEP milestone). Contact tracing of 6 household contacts is mandatory per NTEP. Patient is infectious until 2 weeks of treatment completion or smear-negative — isolation advice required.',
    rawOutput: {
      treatmentMilestones: [
        { month: 2, action: 'Sputum smear conversion check + LFT review' },
        { month: 5, action: 'Sputum smear + clinical assessment' },
        { month: 6, action: 'End of treatment — declare outcome (Nikshay)' },
      ],
      infectiousPeriod: 'Until 2 weeks of treatment OR smear-negative',
      contactsToScreen: 6,
    },
    sourcesUsed: ['NTEP treatment timeline', 'Clinical notes'],
    completedAt: ts(21),
    durationMs: 1780,
  },
  {
    agentId: 'evidence',
    agentName: 'Evidence Retriever',
    status: 'complete',
    confidence: 0.88,
    summary:
      'GeneXpert reduces time-to-diagnosis vs smear microscopy by 94% (NEJM 2010). Cochrane 2022: 6-month short-course equivalent to longer regimens. India TB Report 2025: Bihar incidence 192/100,000 — among highest in India. NTEP 2023 confirms Category I DOTS as standard of care.',
    rawOutput: {
      citations: [
        { pmid: '21067380', title: 'Xpert MTB/RIF for tuberculosis — NEJM 2010' },
        { title: 'India TB Report 2025', source: 'Central TB Division' },
        { title: 'NTEP National Strategic Plan 2023', source: 'Ministry of Health' },
      ],
    },
    sourcesUsed: ['PubMed', 'NTEP digital library', 'WHO TB database'],
    completedAt: ts(20),
    durationMs: 3120,
  },
  {
    agentId: 'imaging',
    agentName: 'Imaging Analyst',
    status: 'complete',
    confidence: 0.91,
    summary:
      'CXR PA view: right upper lobe infiltrate with early cavitation. Bilateral apical fibrotic stranding. No pleural effusion. Findings highly consistent with pulmonary tuberculosis. CT chest recommended to assess extent and exclude endobronchial lesion if DOTS response is poor at 2 months.',
    rawOutput: {
      cxr: {
        rightUpperLobe: 'Infiltrate with early cavitation',
        bilateralApical: 'Fibrotic stranding',
        pleuralEffusion: 'absent',
        consistency: 'High — consistent with PTB',
      },
      ctChestIndication: 'If poor DOTS response at 2 months',
    },
    sourcesUsed: ['CXR report — Patna Medical College Radiology'],
    completedAt: ts(19),
    durationMs: 2450,
  },
  {
    agentId: 'epidemiological',
    agentName: 'Epidemiological Agent',
    status: 'complete',
    confidence: 0.93,
    summary:
      'Bihar TB incidence: 192/100,000 (India TB Report 2025) — among highest states. Patna urban overcrowded housing is a major transmission amplifier. Age 34M is peak TB incidence cohort. PITC (Provider-Initiated HIV Testing) mandated — HIV co-infection alters treatment protocol.',
    rawOutput: {
      biharIncidence: 192,
      nationalIncidence: 210,
      highRiskFactors: ['Overcrowded housing', 'Close TB contact', 'Male sex', 'Age 25–44'],
      hivTestingMandated: true,
    },
    sourcesUsed: ['India TB Report 2025', 'NTEP district data', 'Census housing data Bihar'],
    completedAt: ts(18),
    durationMs: 1230,
  },
]

const case3Differential: DiagnosisCandidate[] = [
  {
    id: 'DIAG-003-01',
    rank: 1,
    diagnosisName: 'Pulmonary tuberculosis (Drug-Sensitive)',
    icdCode: 'CA22.0',
    confidence: 0.82,
    supportingEvidence: [
      {
        source: 'CBNAAT (GeneXpert) — MTB detected, RIF susceptible',
        sourceType: 'lab',
        qualityLevel: 'high',
        excerpt: 'Microbiological confirmation of M. tuberculosis — diagnostic gold standard per NTEP 2023',
      },
      {
        source: 'CXR — right upper lobe infiltrate with cavitation',
        sourceType: 'lab',
        qualityLevel: 'high',
        excerpt: 'Cavitatory upper lobe lesion: classic pulmonary TB radiological finding',
      },
      {
        source: 'NTEP Diagnostic Algorithm 2023',
        sourceType: 'guideline',
        qualityLevel: 'high',
        excerpt: 'CBNAAT positive = confirmed TB — initiate Category I DOTS immediately, register on Nikshay',
        url: 'https://www.ntep.in/guidelines',
      },
    ],
    contradictingFactors: ['None — microbiologically confirmed'],
    drugWarnings: [
      {
        severity: 'moderate',
        drug1: 'Rifampicin',
        drug2: 'Oral contraceptives / antiretrovirals',
        description:
          'Rifampicin is a potent CYP3A4 inducer — significantly reduces efficacy of OCP and many ARV drugs',
      },
    ],
    recommendedTests: [
      'LFT baseline (pre-treatment — all 4 drugs hepatotoxic)',
      'Visual acuity baseline (Ethambutol)',
      'HIV PITC (mandatory)',
      'Contact tracing × 6 household contacts',
      'Nikshay registration',
    ],
    doctorDecision: 'accepted',
    doctorNote: 'Nikshay ID registered. Category I DOTS initiated. Nutritional support referral made.',
  },
  {
    id: 'DIAG-003-02',
    rank: 2,
    diagnosisName: 'Community-acquired bacterial pneumonia',
    icdCode: 'CA40.00',
    confidence: 0.61,
    supportingEvidence: [
      {
        source: 'WBC 11,200/µL — mild leukocytosis',
        sourceType: 'lab',
        qualityLevel: 'medium',
        excerpt: 'Leukocytosis is consistent with bacterial infection',
      },
    ],
    contradictingFactors: [
      'GeneXpert confirms MTB',
      'Subacute 3-week course atypical for bacterial pneumonia',
      'Upper lobe cavitation highly specific for TB',
    ],
    drugWarnings: [],
    recommendedTests: [],
    doctorDecision: 'rejected',
    doctorNote: 'CBNAAT confirmatory for TB — bacterial pneumonia excluded.',
  },
  {
    id: 'DIAG-003-03',
    rank: 3,
    diagnosisName: 'Lung malignancy (squamous cell carcinoma)',
    icdCode: 'XH3E27',
    confidence: 0.23,
    supportingEvidence: [
      {
        source: 'Haemoptysis + constitutional weight loss',
        sourceType: 'history',
        qualityLevel: 'medium',
        excerpt: 'Constitutional symptoms + haemoptysis: lung malignancy must always be excluded',
      },
    ],
    contradictingFactors: [
      'Age 34 — lung cancer rare in young non-smokers',
      'CBNAAT confirms TB',
      'No smoking history',
    ],
    drugWarnings: [],
    recommendedTests: ['CT chest with contrast (if poor DOTS response at 2 months)', 'Bronchoscopy if indicated'],
    doctorDecision: 'pending',
    doctorNote: 'Low priority now. Reassess only if DOTS response at month 2 is inadequate.',
  },
]

// ─── Case 4: Lakshmi Devi — DM2 / DM Nephropathy ─────────────────────────────

const case4AgentOutputs: AgentOutput[] = [
  {
    agentId: 'nlp',
    agentName: 'NLP Processor',
    status: 'complete',
    confidence: 0.84,
    summary:
      'Extracted (Odia): generalised weakness (2 weeks), polyuria, polydipsia, burning micturition, bilateral ankle oedema. Medication: "sugar tablets" (Glibenclamide 5 mg OD — non-adherent). PHC records show 3 missed follow-up visits.',
    rawOutput: {
      entities: ['weakness', 'polyuria', 'polydipsia', 'burning micturition', 'ankle oedema'],
      language: 'Odia',
      medicationAdherence: 'Poor — 3 missed visits',
    },
    sourcesUsed: ['Clinical notes (Odia)', 'PHC attendance records'],
    completedAt: ts(45),
    durationMs: 1230,
  },
  {
    agentId: 'hypothesis',
    agentName: 'Hypothesis Generator',
    status: 'complete',
    confidence: 0.88,
    summary:
      'T2DM with very poor glycaemic control is the primary driver. Burning micturition + ankle oedema raises concern for diabetic nephropathy with superimposed UTI. Anaemia of chronic disease from CKD is contributing to generalised weakness.',
    rawOutput: {
      ranked: [
        { diagnosis: 'T2DM — poor glycaemic control', prior: 0.88 },
        { diagnosis: 'Diabetic nephropathy (CKD Stage 3b)', prior: 0.64 },
        { diagnosis: 'Complicated UTI', prior: 0.45 },
      ],
    },
    sourcesUsed: ['Clinical notes', 'PHC records', 'Prior lab results'],
    completedAt: ts(44),
    durationMs: 1890,
  },
  {
    agentId: 'lab',
    agentName: 'Lab Interpreter',
    status: 'complete',
    confidence: 0.9,
    summary:
      'RBS 362 mg/dL (severely elevated). HbA1c 11.2% (very poor control — target <7%). Creatinine 2.1 mg/dL (CKD Stage 3b). eGFR 28 mL/min/1.73m² (CKD-EPI). Albuminuria 580 mg/day (severely elevated). Urine R&M: protein 3+, pus cells 25–30/hpf (UTI). Urine culture: pending.',
    rawOutput: {
      labs: {
        rbs: { value: 362, unit: 'mg/dL', refRange: '70–140', status: 'critical' },
        hba1c: { value: 11.2, unit: '%', refRange: '<7', status: 'critical' },
        creatinine: { value: 2.1, unit: 'mg/dL', refRange: '0.6–1.2', status: 'high' },
        egfr: { value: 28, unit: 'mL/min/1.73m²', stage: 'CKD 3b' },
        albuminuria: { value: 580, unit: 'mg/day', refRange: '<30', status: 'critical' },
        urineProtein: '3+',
        urinePusCells: '25–30/hpf',
        urineCulture: 'pending',
      },
    },
    sourcesUsed: ['Lab reports', 'Urine R&M report'],
    completedAt: ts(43),
    durationMs: 1670,
  },
  {
    agentId: 'drug',
    agentName: 'Drug Safety Agent',
    status: 'complete',
    confidence: 0.91,
    summary:
      'CRITICAL: Metformin contraindicated — eGFR 28 mL/min/1.73m² (CKD 3b). Switch from Glibenclamide to Gliclazide MR (lower hypoglycaemia risk in CKD). Add Losartan 50 mg OD for nephroprotection (ARB reduces albuminuria 30–40%). SGLT2i deferred — eGFR borderline <30. Nitrofurantoin contraindicated in CKD — use Ceftriaxone 1 g IV for UTI.',
    rawOutput: {
      contraindications: ['Metformin (eGFR <30)', 'Nitrofurantoin (CKD)', 'Glibenclamide (hypoglycaemia risk in CKD)'],
      recommended: ['Gliclazide MR 60 mg OD', 'Losartan 50 mg OD', 'Ceftriaxone 1 g IV for UTI'],
      sglt2iDeferred: 'Empagliflozin — defer until eGFR ≥30 (nephrology review)',
      nlemDrugs: ['Gliclazide', 'Losartan', 'Ceftriaxone'],
    },
    sourcesUsed: ['NLEM 2022', 'ADA Standards of Care 2026', 'KDIGO CKD Guidelines 2024'],
    completedAt: ts(42),
    durationMs: 1450,
  },
  {
    agentId: 'temporal',
    agentName: 'Temporal Reasoner',
    status: 'complete',
    confidence: 0.79,
    summary:
      'Chronic presentation over 2 weeks. HbA1c 11.2% indicates ~3 months of very poor glycaemic control. CKD Stage 3b with albuminuria 580 mg/day: high risk of progression without ARB + tight glucose/BP control. Acute UTI may further deteriorate renal function if untreated.',
    rawOutput: {
      glycaemicControlDuration: '~3 months (HbA1c 11.2%)',
      ckdProgressionRisk: 'High — eGFR 28, severe albuminuria',
      utiUrgency: 'Treat immediately to protect renal function',
    },
    sourcesUsed: ['CKD progression models', 'Clinical notes'],
    completedAt: ts(41),
    durationMs: 1560,
  },
  {
    agentId: 'evidence',
    agentName: 'Evidence Retriever',
    status: 'complete',
    confidence: 0.86,
    summary:
      'KDIGO 2024: ARB/ACE-I reduces proteinuria progression by 30–40% in DM nephropathy. EMPA-REG 2015: Empagliflozin reduces renal outcomes by 39% in T2DM+CKD when eGFR ≥30. ADA 2026: HbA1c target <8% in elderly with CKD to minimise hypoglycaemia risk.',
    rawOutput: {
      citations: [
        { title: 'KDIGO CKD Guidelines 2024' },
        { pmid: '26378978', title: 'EMPA-REG OUTCOME trial — NEJM 2015' },
        { title: 'ADA Standards of Medical Care in Diabetes 2026' },
      ],
    },
    sourcesUsed: ['PubMed', 'KDIGO', 'ADA guidelines portal'],
    completedAt: ts(40),
    durationMs: 2980,
  },
  {
    agentId: 'imaging',
    agentName: 'Imaging Analyst',
    status: 'complete',
    confidence: 0.75,
    summary:
      'USG abdomen: bilateral kidneys mildly small (R: 9.2 cm, L: 9.0 cm) with increased echogenicity — consistent with chronic diabetic nephropathy. No hydronephrosis, no renal calculi. Bladder: thickened wall — cystitis possible. Findings correlate with CKD Stage 3b.',
    rawOutput: {
      usg: {
        rightKidney: '9.2 cm — mildly reduced, increased echogenicity',
        leftKidney: '9.0 cm — mildly reduced, increased echogenicity',
        hydronephrosis: 'absent',
        calculi: 'absent',
        bladder: 'Thickened wall — cystitis',
      },
    },
    sourcesUsed: ['USG abdomen report — Koraput District Hospital'],
    completedAt: ts(39),
    durationMs: 1890,
  },
  {
    agentId: 'epidemiological',
    agentName: 'Epidemiological Agent',
    status: 'complete',
    confidence: 0.81,
    summary:
      'Koraput, Odisha: Rural tribal area — DM awareness and medication adherence extremely low (ICMR district survey 2024: 34% adherence). Elderly rural women with DM: 67% non-adherent to medications (NPCDCS data). Diabetic retinopathy, neuropathy, and foot screening likely never performed — refer for comprehensive diabetes complication screening.',
    rawOutput: {
      districtDmAdherence: '34%',
      elderlyWomenAdherence: '67% non-adherent',
      complicationScreening: 'Not done per available records',
    },
    sourcesUsed: ['ICMR district survey 2024', 'NPCDCS Koraput data', 'PHC records'],
    completedAt: ts(38),
    durationMs: 1340,
  },
]

const case4Differential: DiagnosisCandidate[] = [
  {
    id: 'DIAG-004-01',
    rank: 1,
    diagnosisName: 'Type 2 diabetes mellitus with poor glycaemic control',
    icdCode: '5A11',
    confidence: 0.88,
    supportingEvidence: [
      {
        source: 'HbA1c 11.2% + RBS 362 mg/dL',
        sourceType: 'lab',
        qualityLevel: 'high',
        excerpt: 'HbA1c 11.2% reflects very poor glycaemic control over the preceding 3 months',
      },
      {
        source: 'PHC non-attendance records — 3 consecutive missed visits',
        sourceType: 'history',
        qualityLevel: 'medium',
        excerpt: 'Treatment non-adherence is clearly documented',
      },
    ],
    contradictingFactors: [],
    drugWarnings: [
      {
        severity: 'critical',
        drug1: 'Metformin',
        drug2: 'CKD Stage 3b (eGFR 28)',
        description:
          'Metformin absolutely contraindicated — risk of potentially fatal lactic acidosis when eGFR <30 mL/min/1.73m²',
      },
    ],
    recommendedTests: [
      'HbA1c repeat at 3 months post-treatment',
      'Fasting lipid profile',
      'Urine albumin:creatinine ratio',
      'Fundoscopy (diabetic retinopathy screening)',
      'Diabetic foot examination',
    ],
    doctorDecision: 'accepted',
  },
  {
    id: 'DIAG-004-02',
    rank: 2,
    diagnosisName: 'Diabetic nephropathy (CKD Stage 3b)',
    icdCode: '5A11.3',
    confidence: 0.64,
    supportingEvidence: [
      {
        source: 'Creatinine 2.1 mg/dL + eGFR 28 + Albuminuria 580 mg/day',
        sourceType: 'lab',
        qualityLevel: 'high',
        excerpt: 'CKD Stage 3b with severely elevated albuminuria — classic diabetic nephropathy pattern',
      },
      {
        source: 'USG — bilateral small echogenic kidneys',
        sourceType: 'lab',
        qualityLevel: 'medium',
        excerpt: 'Bilateral reduced echogenic kidneys on USG: chronic renal parenchymal disease',
      },
    ],
    contradictingFactors: ['Renal biopsy (gold standard) not feasible in this rural setting'],
    drugWarnings: [],
    recommendedTests: [
      'Nephrology referral (teleconsult)',
      'RFT monitoring monthly',
      'Potassium monitoring (ARB use)',
      'RFT before any contrast imaging',
    ],
    doctorDecision: 'accepted',
    doctorNote: 'Losartan 50 mg initiated. Nephrology teleconsult arranged via NHA telemedicine platform.',
  },
  {
    id: 'DIAG-004-03',
    rank: 3,
    diagnosisName: 'Complicated urinary tract infection',
    icdCode: 'GC08',
    confidence: 0.45,
    supportingEvidence: [
      {
        source: 'Urine R&M — pus cells 25–30/hpf + burning micturition',
        sourceType: 'lab',
        qualityLevel: 'high',
        excerpt: 'Pyuria with dysuria confirms UTI; complicated by diabetes and CKD',
      },
    ],
    contradictingFactors: ['Urine culture and sensitivity pending — essential before finalising antibiotic'],
    drugWarnings: [
      {
        severity: 'critical',
        drug1: 'Nitrofurantoin',
        drug2: 'CKD (eGFR 28)',
        description:
          'Nitrofurantoin contraindicated in CKD — toxic metabolite accumulation. Use parenteral Ceftriaxone instead.',
      },
    ],
    recommendedTests: ['Urine culture and sensitivity (MSU)', 'Urine dipstick'],
    doctorDecision: 'accepted',
    doctorNote: 'Ceftriaxone 1 g IV OD started empirically. Awaiting culture.',
  },
]

// ─── Case 5: Ravi Keshavmurthy — Dengue ──────────────────────────────────────

const case5AgentOutputs: AgentOutput[] = [
  {
    agentId: 'nlp',
    agentName: 'NLP Processor',
    status: 'complete',
    confidence: 0.92,
    summary:
      'Extracted (Kannada): sudden-onset high fever (39.8°C, 3 days), maculopapular rash (trunk → extremities, 24 h), severe retro-orbital headache, myalgia ("bone-breaking"), arthralgia. No bleeding. Office building with standing water reported as exposure site.',
    rawOutput: {
      entities: ['fever', 'rash', 'retro-orbital headache', 'myalgia', 'arthralgia'],
      onsetPattern: 'Sudden — Day 3 of illness',
      rash: 'Maculopapular, trunk spreading to extremities',
      bleedingSymptoms: 'None',
      exposureHistory: 'Office building with standing water — Bengaluru',
    },
    sourcesUsed: ['Clinical notes (Kannada)'],
    completedAt: ts(18),
    durationMs: 1120,
  },
  {
    agentId: 'hypothesis',
    agentName: 'Hypothesis Generator',
    status: 'complete',
    confidence: 0.89,
    summary:
      'Dengue is the primary hypothesis — "break-bone fever" (arthralgia + myalgia) + thrombocytopenia + rash in urban Bengaluru during active DENV-2 outbreak is highly characteristic. Chikungunya mimics dengue closely but is separated by serology. Viral exanthem is a less specific alternative.',
    rawOutput: {
      ranked: [
        { diagnosis: 'Dengue fever', prior: 0.85 },
        { diagnosis: 'Chikungunya', prior: 0.72 },
        { diagnosis: 'Viral exanthem (non-specific)', prior: 0.38 },
      ],
    },
    sourcesUsed: ['Clinical notes', 'NVBDCP Karnataka outbreak bulletin July 2026'],
    completedAt: ts(17),
    durationMs: 1980,
  },
  {
    agentId: 'lab',
    agentName: 'Lab Interpreter',
    status: 'complete',
    confidence: 0.91,
    summary:
      'NS1 antigen: POSITIVE (Day 3 — high sensitivity window). Platelets: 92,000/µL (thrombocytopenia). WBC: 2,800/µL (leukopenia). Haematocrit: 48% — haemoconcentration sign (early plasma leakage warning). CHIK IgM: Negative. ALT: 112 U/L (dengue hepatitis). Serial monitoring q6h essential.',
    rawOutput: {
      labs: {
        ns1Antigen: { value: 'Positive', day: 3 },
        platelets: { value: 92000, unit: '/µL', refRange: '150000–400000', status: 'low' },
        wbc: { value: 2800, unit: '/µL', status: 'low' },
        haematocrit: { value: 48, unit: '%', interpretation: 'Haemoconcentration — early plasma leak warning' },
        chikIgm: 'Negative',
        alt: { value: 112, unit: 'U/L', refRange: '7–56', status: 'high' },
      },
    },
    sourcesUsed: ['NS1 report', 'CBC report', 'LFT report'],
    completedAt: ts(16),
    durationMs: 1340,
  },
  {
    agentId: 'drug',
    agentName: 'Drug Safety Agent',
    status: 'complete',
    confidence: 0.95,
    summary:
      'Dengue is self-limiting — supportive management only. Paracetamol 500 mg QID for fever (max 4 g/day). ORS + oral fluids for hydration. CRITICAL: Aspirin, Ibuprofen, Diclofenac, and all NSAIDs strictly CONTRAINDICATED (thrombocytopenia + risk of haemorrhage). Platelet transfusion if <20,000/µL or active bleeding.',
    rawOutput: {
      treatment: 'Supportive only — no antivirals available',
      allowed: ['Paracetamol 500 mg QID', 'ORS (WHO formula)', 'IV Ringer Lactate if oral insufficient'],
      strictContraindications: ['Aspirin', 'Ibuprofen', 'Diclofenac', 'All NSAIDs', 'Corticosteroids'],
      plateletTransfusionThreshold: '<20,000/µL or active bleeding',
      nlemDrugs: ['Paracetamol', 'ORS', 'Ringer Lactate'],
    },
    sourcesUsed: ['NLEM 2022', 'WHO Dengue Guidelines 2024', 'NVBDCP management protocol'],
    completedAt: ts(15),
    durationMs: 1120,
  },
  {
    agentId: 'temporal',
    agentName: 'Temporal Reasoner',
    status: 'complete',
    confidence: 0.86,
    summary:
      'Day 3 of illness — entering the critical phase (Days 3–7). Platelet nadir expected Days 4–6. Rising haematocrit (48%) indicates early plasma leakage — precursor to dengue shock syndrome. Mandatory q6h CBC + haematocrit monitoring. Discharge criteria: platelets rising, haematocrit stable, afebrile >24h.',
    rawOutput: {
      currentDay: 3,
      criticalPhase: 'Days 3–7',
      monitoringSchedule: 'CBC + haematocrit every 6 hours',
      warningSignsWatchFor: [
        'Abdominal pain/tenderness',
        'Persistent vomiting',
        'Mucosal bleeding',
        'Hypotension (SBP <90)',
        'Haematocrit rise >20% from baseline',
      ],
    },
    sourcesUsed: ['WHO Dengue Guidelines 2024', 'Clinical notes'],
    completedAt: ts(14),
    durationMs: 1890,
  },
  {
    agentId: 'evidence',
    agentName: 'Evidence Retriever',
    status: 'complete',
    confidence: 0.9,
    summary:
      'WHO Dengue Guidelines 2024: NS1 antigen sensitivity 98% in Days 1–5. Lancet 2021: Haematocrit rise >20% is the most reliable predictor of dengue shock syndrome. NVBDCP Karnataka 2026: DENV-2 circulating strain associated with higher DHF rates in this outbreak season.',
    rawOutput: {
      citations: [
        { title: 'WHO Dengue Clinical Management Guidelines 2024' },
        { pmid: '33895742', title: 'Haematocrit as dengue shock predictor — Lancet 2021' },
        { title: 'NVBDCP Karnataka Dengue Outbreak Report — July 2026' },
      ],
    },
    sourcesUsed: ['PubMed', 'WHO', 'NVBDCP Karnataka'],
    completedAt: ts(13),
    durationMs: 2780,
  },
  {
    agentId: 'imaging',
    agentName: 'Imaging Analyst',
    status: 'complete',
    confidence: 0.77,
    summary:
      "USG abdomen: mild hepatomegaly (liver span 15 cm), trace free fluid in Morrison's pouch — early plasma leakage sign. No pleural effusion. CXR: clear. These findings support close monitoring. Repeat USG in 24h if clinical deterioration is suspected.",
    rawOutput: {
      usg: {
        liver: '15 cm — mild hepatomegaly',
        freeFluid: "Trace in Morrison's pouch — early plasma leakage",
        pleuralEffusion: 'absent',
      },
      cxr: 'Clear',
      repeatIn: '24 hours if clinical deterioration',
    },
    sourcesUsed: ['Bedside USG report — Bengaluru Medical Trust Hospital'],
    completedAt: ts(12),
    durationMs: 1670,
  },
  {
    agentId: 'epidemiological',
    agentName: 'Epidemiological Agent',
    status: 'complete',
    confidence: 0.93,
    summary:
      'Bengaluru Urban: Active DENV-2 outbreak — 1,247 cases reported this month (NVBDCP Karnataka bulletin July 2026). IT corridor zones (Whitefield, Marathahalli, HSR Layout) are the highest burden areas — Aedes aegypti breeding in construction site water and overhead tanks. Vector control advisory issued.',
    rawOutput: {
      bengaluruDengueCases: 1247,
      dominantSerotype: 'DENV-2',
      highBurdenZones: ['Whitefield', 'Marathahalli', 'HSR Layout'],
      outbreakStatus: 'Active — July 2026',
      vectorControlAdvisory: true,
    },
    sourcesUsed: ['NVBDCP Karnataka July 2026 bulletin', 'BBMP vector control data'],
    completedAt: ts(11),
    durationMs: 1450,
  },
]

const case5Differential: DiagnosisCandidate[] = [
  {
    id: 'DIAG-005-01',
    rank: 1,
    diagnosisName: 'Dengue fever (DENV-2)',
    icdCode: '1D2Z',
    confidence: 0.85,
    supportingEvidence: [
      {
        source: 'NS1 antigen — positive (Day 3)',
        sourceType: 'lab',
        qualityLevel: 'high',
        excerpt: 'NS1 antigen positivity on Day 3 is diagnostic of active dengue viral infection',
      },
      {
        source: 'CBC — Platelets 92,000/µL + WBC 2,800/µL',
        sourceType: 'lab',
        qualityLevel: 'high',
        excerpt: 'Thrombocytopenia + leukopenia: hallmark dengue haematological pattern',
      },
      {
        source: 'NVBDCP Karnataka — Active DENV-2 outbreak July 2026',
        sourceType: 'history',
        qualityLevel: 'high',
        excerpt: '1,247 dengue cases this month in Bengaluru — epidemiological plausibility confirmed',
      },
    ],
    contradictingFactors: ['No haemorrhagic manifestations yet — but Day 3 is the start of critical phase'],
    drugWarnings: [
      {
        severity: 'critical',
        drug1: 'Aspirin / NSAIDs',
        drug2: 'Dengue (thrombocytopenia)',
        description:
          'All NSAIDs are absolutely contraindicated in dengue — risk of fatal haemorrhage in thrombocytopenic patient',
      },
    ],
    recommendedTests: [
      'CBC + haematocrit every 6 hours',
      'Dengue IgM/IgG serology (from Day 5)',
      'USG abdomen daily during critical phase',
      'Strict fluid balance monitoring',
      'Urine output hourly if worsening',
    ],
    doctorDecision: 'accepted',
    doctorNote: 'Admitted for monitoring. Paracetamol + ORS. Family counselled on warning signs.',
  },
  {
    id: 'DIAG-005-02',
    rank: 2,
    diagnosisName: 'Chikungunya fever',
    icdCode: '1D41',
    confidence: 0.72,
    supportingEvidence: [
      {
        source: 'Severe arthralgia + myalgia (break-bone description)',
        sourceType: 'history',
        qualityLevel: 'medium',
        excerpt: 'Chikungunya classically presents with incapacitating arthralgia — same Aedes vector',
      },
    ],
    contradictingFactors: [
      'CHIK IgM negative',
      'NS1 dengue positive — dengue microbiologically confirmed',
      'Leukopenia more characteristic of dengue than chikungunya',
    ],
    drugWarnings: [],
    recommendedTests: ['CHIK IgM repeat at Day 7 if dengue treatment response is poor'],
    doctorDecision: 'rejected',
    doctorNote: 'NS1 confirms dengue. Chikungunya excluded by negative serology.',
  },
  {
    id: 'DIAG-005-03',
    rank: 3,
    diagnosisName: 'Viral exanthem (non-specific)',
    icdCode: '1F05',
    confidence: 0.38,
    supportingEvidence: [
      {
        source: 'Maculopapular rash + fever in young adult',
        sourceType: 'history',
        qualityLevel: 'low',
        excerpt: 'Viral exanthem is a broad non-specific differential for febrile rash',
      },
    ],
    contradictingFactors: [
      'NS1 antigen positive — specific dengue diagnosis confirmed',
      'Degree of thrombocytopenia (92k) inconsistent with simple viral exanthem',
    ],
    drugWarnings: [],
    recommendedTests: [],
    doctorDecision: 'rejected',
  },
]

// ─── Assembled mockCases ──────────────────────────────────────────────────────

export const mockCases: Case[] = [
  {
    id: 'CASE-001',
    patientId: 'PAT-001',
    status: 'active',
    triageLevel: 'yellow',
    chiefComplaint: 'Fever with rigors for 5 days',
    clinicalNotes:
      'Male patient, 52 years, presented with high-grade fever (39.2°C) and cyclical rigors for 5 days. Associated headache, myalgia, and nausea. BP 100/65 mmHg, HR 110 bpm, SpO2 97% on room air. Rural Barmer, farming occupation — wades in seasonal water bodies. Known T2DM and HTN on medications. Platelet count critically low at 65,000/µL. NS1 and peripheral smear sent urgently.',
    language: 'hi',
    createdAt: ts(60),
    updatedAt: ts(5),
    assignedDoctorId: 'DOC-003',
    assignedDoctorName: 'Dr. Suresh Agarwal',
    department: 'Internal Medicine',
    pipelineStatus: 'complete',
    differential: case1Differential,
    riskScores: { deterioration24h: 0.71, readmission30d: 0.38, icuEscalation: 0.55 },
    agentOutputs: case1AgentOutputs,
  },
  {
    id: 'CASE-002',
    patientId: 'PAT-002',
    status: 'critical',
    triageLevel: 'red',
    chiefComplaint: 'Crushing chest pain with diaphoresis for 2 hours',
    clinicalNotes:
      'Female patient, 45 years, sudden-onset crushing chest pain radiating to left arm and jaw with profuse diaphoresis and nausea. Onset at rest, 2 hours ago. BP 90/60 mmHg, HR 108 bpm, SpO2 94% on room air. ECG: ST elevation V1–V4, reciprocal changes II/III/aVF. hs-Troponin I: 4280 pg/mL. Known HTN and dyslipidaemia on Amlodipine + Atorvastatin. STEMI alert issued. Cath lab activated.',
    language: 'ta',
    createdAt: ts(30),
    updatedAt: ts(1),
    assignedDoctorId: 'DOC-001',
    assignedDoctorName: 'Dr. Ramesh Iyer',
    department: 'Cardiology',
    pipelineStatus: 'complete',
    differential: case2Differential,
    riskScores: { deterioration24h: 0.94, readmission30d: 0.62, icuEscalation: 0.89 },
    agentOutputs: case2AgentOutputs,
  },
  {
    id: 'CASE-003',
    patientId: 'PAT-003',
    status: 'active',
    triageLevel: 'orange',
    chiefComplaint: 'Productive cough with blood-streaked sputum for 3 weeks',
    clinicalNotes:
      'Male patient, 34 years, 3-week productive cough with blood-streaked sputum. Associated night sweats, 8 kg weight loss, and evening low-grade fever. Shares PG room with 6 people. Close contact with cousin (confirmed PTB — completed DOTS 2 years ago). CXR: right upper lobe infiltrate with early cavitation. CBNAAT: MTB detected, Rifampicin-susceptible. DS-TB confirmed. Nikshay registration initiated.',
    language: 'hi',
    createdAt: ts(120),
    updatedAt: ts(18),
    assignedDoctorId: 'DOC-004',
    assignedDoctorName: 'Dr. Anjali Sharma',
    department: 'Pulmonology',
    pipelineStatus: 'complete',
    differential: case3Differential,
    riskScores: { deterioration24h: 0.35, readmission30d: 0.52, icuEscalation: 0.18 },
    agentOutputs: case3AgentOutputs,
  },
  {
    id: 'CASE-004',
    patientId: 'PAT-004',
    status: 'active',
    triageLevel: 'green',
    chiefComplaint: 'Generalised weakness and polyuria for 2 weeks',
    clinicalNotes:
      'Female patient, 67 years, 2-week generalised weakness, polyuria, polydipsia, and burning micturition. Bilateral ankle oedema present. Rural Koraput — missed last 3 PHC visits, non-adherent to Glibenclamide. RBS 362 mg/dL, HbA1c 11.2%. Creatinine 2.1 mg/dL (CKD 3b), eGFR 28, albuminuria 580 mg/day. Urine pus cells 25–30/hpf (complicated UTI). Known T2DM × 15 years, CKD Stage 3.',
    language: 'or',
    createdAt: ts(90),
    updatedAt: ts(38),
    assignedDoctorId: 'DOC-005',
    assignedDoctorName: 'Dr. Priya Mohanty',
    department: 'Endocrinology',
    pipelineStatus: 'complete',
    differential: case4Differential,
    riskScores: { deterioration24h: 0.28, readmission30d: 0.74, icuEscalation: 0.14 },
    agentOutputs: case4AgentOutputs,
  },
  {
    id: 'CASE-005',
    patientId: 'PAT-005',
    status: 'active',
    triageLevel: 'yellow',
    chiefComplaint: 'Sudden onset high fever with skin rash for 3 days',
    clinicalNotes:
      'Male patient, 28 years, sudden-onset high fever (39.8°C) for 3 days. Severe retro-orbital headache, intense myalgia and arthralgia ("bone-breaking"). Maculopapular rash appeared 24h ago on trunk, spreading to extremities. No bleeding. IT professional, Bengaluru — office building with standing water. HR 98 bpm, BP 108/72 mmHg, SpO2 99%. NS1 antigen positive. Platelets 92,000/µL. Active DENV-2 outbreak. Admitted for monitoring.',
    language: 'kn',
    createdAt: ts(45),
    updatedAt: ts(11),
    assignedDoctorId: 'DOC-002',
    assignedDoctorName: 'Dr. Kavitha Reddy',
    department: 'Internal Medicine',
    pipelineStatus: 'complete',
    differential: case5Differential,
    riskScores: { deterioration24h: 0.48, readmission30d: 0.22, icuEscalation: 0.31 },
    agentOutputs: case5AgentOutputs,
  },
]

// ─── CaseListItem array for list views ───────────────────────────────────────

export const mockCaseList: CaseListItem[] = [
  {
    id: 'CASE-001',
    patientId: 'PAT-001',
    patientName: 'Prasad Raghunathan',
    patientAge: 52,
    patientGender: 'male',
    status: 'active',
    triageLevel: 'yellow',
    chiefComplaint: 'Fever with rigors for 5 days',
    topDiagnosis: 'P. falciparum malaria',
    topDiagnosisConfidence: 0.78,
    assignedDoctorName: 'Dr. Suresh Agarwal',
    department: 'Internal Medicine',
    createdAt: ts(60),
    updatedAt: ts(5),
  },
  {
    id: 'CASE-002',
    patientId: 'PAT-002',
    patientName: 'Meena Krishnamurthy',
    patientAge: 45,
    patientGender: 'female',
    status: 'critical',
    triageLevel: 'red',
    chiefComplaint: 'Crushing chest pain with diaphoresis for 2 hours',
    topDiagnosis: 'STEMI (anterior)',
    topDiagnosisConfidence: 0.91,
    assignedDoctorName: 'Dr. Ramesh Iyer',
    department: 'Cardiology',
    createdAt: ts(30),
    updatedAt: ts(1),
  },
  {
    id: 'CASE-003',
    patientId: 'PAT-003',
    patientName: 'Arjun Singh',
    patientAge: 34,
    patientGender: 'male',
    status: 'active',
    triageLevel: 'orange',
    chiefComplaint: 'Productive cough with blood-streaked sputum for 3 weeks',
    topDiagnosis: 'Pulmonary tuberculosis (DS-TB)',
    topDiagnosisConfidence: 0.82,
    assignedDoctorName: 'Dr. Anjali Sharma',
    department: 'Pulmonology',
    createdAt: ts(120),
    updatedAt: ts(18),
  },
  {
    id: 'CASE-004',
    patientId: 'PAT-004',
    patientName: 'Lakshmi Devi',
    patientAge: 67,
    patientGender: 'female',
    status: 'active',
    triageLevel: 'green',
    chiefComplaint: 'Generalised weakness and polyuria for 2 weeks',
    topDiagnosis: 'T2DM — poor glycaemic control',
    topDiagnosisConfidence: 0.88,
    assignedDoctorName: 'Dr. Priya Mohanty',
    department: 'Endocrinology',
    createdAt: ts(90),
    updatedAt: ts(38),
  },
  {
    id: 'CASE-005',
    patientId: 'PAT-005',
    patientName: 'Ravi Keshavmurthy',
    patientAge: 28,
    patientGender: 'male',
    status: 'active',
    triageLevel: 'yellow',
    chiefComplaint: 'Sudden onset high fever with skin rash for 3 days',
    topDiagnosis: 'Dengue fever (DENV-2)',
    topDiagnosisConfidence: 0.85,
    assignedDoctorName: 'Dr. Kavitha Reddy',
    department: 'Internal Medicine',
    createdAt: ts(45),
    updatedAt: ts(11),
  },
]

// Legacy export — used by existing components
export const mockAgentOutputs = mockCases[0].agentOutputs
export const mockCase = mockCases[0]
