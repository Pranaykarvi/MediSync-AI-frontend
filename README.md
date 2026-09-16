# MediSync AI — Frontend

Clinician-facing web application for the MediSync AI platform. It presents the
multi-agent diagnostic workspace, patient and case management, real-time critical
alerts, analytics, telemedicine, voice intake, hospital operations, community-health
field work, and organization administration. The application serves two clinical
contexts from one codebase: rural primary health centres and urban multi-specialty
hospitals.

- Framework: Next.js 15 (App Router), React 19, TypeScript (strict)
- Styling: Tailwind CSS v4 with a token-driven design system
- Data: TanStack Query v5 (server state) and Zustand (client state)
- Auth: Clerk
- Transport: Axios client against the backend at `NEXT_PUBLIC_API_BASE_URL`

The backend and its Supabase database are required. There is no mock data fallback;
if the API is unreachable, queries surface their error and empty states.

---

## Table of Contents

1. [Application Architecture](#1-application-architecture)
2. [Technology Stack](#2-technology-stack)
3. [Repository Layout](#3-repository-layout)
4. [Routing Model](#4-routing-model)
5. [Authentication and Middleware](#5-authentication-and-middleware)
6. [Data Flow and the API Client](#6-data-flow-and-the-api-client)
7. [State Management](#7-state-management)
8. [Component System](#8-component-system)
9. [The Diagnostic Workspace](#9-the-diagnostic-workspace)
10. [Design System](#10-design-system)
11. [Environment Variables](#11-environment-variables)
12. [Local Development](#12-local-development)

---

## 1. Application Architecture

The application is a Next.js App Router project. A root layout mounts the provider
stack; a public route group serves marketing and unauthenticated flows; the protected
`/app` segment renders the authenticated workspace inside an application shell.
Server state is fetched through typed hooks that wrap an Axios client, and transient UI
state lives in Zustand stores.

```mermaid
flowchart TB
    subgraph Browser
        RL["Root layout (fonts, metadata)"]
        PROV["Providers: Clerk, QueryClient, ApiAuthBridge, AlertsBootstrap, Sonner"]
        PUBG["(public) route group"]
        APPG["/app protected segment + AppShell"]
    end

    subgraph Client_State["Client state"]
        Z["Zustand stores"]
        Q["TanStack Query cache"]
    end

    HOOKS["Typed hooks (useCases, usePatients, ...)"]
    API["Axios client (src/lib/api/client.ts)"]
    BE["MediSync Backend /api/v1"]
    CLERK["Clerk"]

    RL --> PROV
    PROV --> PUBG
    PROV --> APPG
    APPG --> HOOKS
    HOOKS --> Q
    HOOKS --> API
    API --> BE
    PROV --> CLERK
    API -. Bearer token .-> CLERK
    APPG --> Z
```

---

## 2. Technology Stack

| Concern | Choice | Version |
|---|---|---|
| Framework | Next.js (App Router) | 15.5.20 |
| UI runtime | React | 19.2.7 |
| Language | TypeScript (strict) | 5.x |
| Styling | Tailwind CSS | 4.x |
| Auth | @clerk/nextjs | 6.12.12 |
| Server state | @tanstack/react-query | 5.68.0 |
| Client state | zustand | 5.0.3 |
| HTTP | axios | 1.8.4 |
| Forms | react-hook-form + zod | 7.54.2 / 3.24.2 |
| Animation | framer-motion | 12.6.5 |
| Headless UI | @radix-ui/* | 1.1–2.1 |
| Icons | lucide-react | 0.475.0 |
| Charts | recharts | 2.15.1 |
| Rich text | @tiptap/react | 2.11.5 |
| 3D | three, @react-three/fiber, @react-three/drei | 0.185.1 / 9.6.1 / 10.7.7 |
| Voice | ultravox-client | 0.5.0 |
| Toasts | sonner | 2.0.1 |
| Dates | date-fns | 4.1.0 |

### Scripts

| Command | Action |
|---|---|
| `npm run dev` | Start the dev server on `http://localhost:3000` |
| `npm run build` | Production build to `.next/` |
| `npm run start` | Serve the production build |
| `npm run type-check` | Type-check without emitting (`tsc --noEmit`) |

---

## 3. Repository Layout

```
src/
├── app/                  # App Router: routes, layouts, route groups
│   ├── (public)/         # Unauthenticated routes (landing, sign-in, demo, request-demo, reset-password)
│   ├── app/              # Protected workspace (dashboard, cases, patients, alerts, analytics, ...)
│   ├── voice/intake/[token]/  # Public patient intake call (no account)
│   ├── force-reset-password/  # Authenticated forced password reset
│   ├── globals.css       # Design tokens (CSS custom properties)
│   └── layout.tsx        # Root layout and provider mount
├── components/           # ~85 components across 20 domains (clinical, forms, charts, layout, ui, landing, ...)
├── hooks/                # TanStack Query hooks, one per domain (useCases, usePatients, useAlerts, ...)
├── lib/
│   ├── api/              # Axios client and 20+ typed API modules
│   ├── fonts.ts          # Inter, JetBrains Mono, Libre Baskerville
│   ├── permissions.ts    # Role-based UI gating
│   └── utils.ts          # Formatting and className helpers
├── store/                # Zustand stores (case, patient, UI, alerts)
└── types/                # Shared domain types (case, patient, user, alert, agent, analytics, ...)
```

---

## 4. Routing Model

Routes divide cleanly into a public group and the protected `/app` workspace. Dynamic
segments carry entity identifiers (case id, patient id, telemedicine session id, voice
intake token).

```mermaid
flowchart TD
    ROOT["/"] --> LAND["Landing page"]
    ROOT --> AUTH["/sign-in, /reset-password"]
    ROOT --> DEMO["/demo (fixture walkthrough)"]
    ROOT --> RD["/request-demo (lead form)"]
    ROOT --> VI["/voice/intake/[token] (public patient call)"]

    ROOT --> APP["/app (protected)"]
    APP --> DASH["/app/dashboard"]
    APP --> CASES["/app/cases"]
    CASES --> CNEW["/app/cases/new"]
    CASES --> CID["/app/cases/[id]"]
    CID --> CPRINT["/app/cases/[id]/print"]
    APP --> PAT["/app/patients"]
    PAT --> PID["/app/patients/[id]"]
    PID --> PV["/app/patients/[id]/vitals"]
    APP --> ALERTS["/app/alerts"]
    APP --> AN["/app/analytics"]
    APP --> AUD["/app/audit-log"]
    APP --> TM["/app/telemedicine"]
    TM --> TMID["/app/telemedicine/[sessionId]"]
    APP --> RX["/app/prescriptions"]
    RX --> RXNEW["/app/prescriptions/new"]
    APP --> CH["/app/community-health"]
    APP --> OPS["/app/operations"]
    APP --> RES["/app/research"]
    APP --> RECEP["/app/reception"]
    APP --> SET["/app/settings"]
    SET --> SORG["/app/settings/organization"]
```

Public routes: `/`, `/sign-in`, `/demo`, `/request-demo`, `/reset-password`, and
`/voice/intake/[token]`. `/sign-up` redirects to `/sign-in` because access is
invite-only through admin approval of a demo request.

---

## 5. Authentication and Middleware

`src/middleware.ts` gates access with Clerk. A public-route matcher lets marketing and
intake flows through; everything else requires an authenticated session. Authenticated
users who land on an auth-entry route are redirected into the workspace.

```mermaid
flowchart TD
    REQ["Incoming navigation"] --> SU{"Path starts with /sign-up?"}
    SU -- yes --> RSI["Redirect to /sign-in (invite-only)"]
    SU -- no --> CLERK{"Clerk configured?"}
    CLERK -- no --> NEXT["Continue"]
    CLERK -- yes --> PUB{"Public route?"}
    PUB -- yes --> AUTHED{"Signed in and on / or /sign-in?"}
    AUTHED -- yes --> DASH["Redirect to /app/dashboard"]
    AUTHED -- no --> NEXT
    PUB -- no --> PROT["auth.protect() -> require session"]
    PROT --> NEXT
```

Public matcher entries: `/`, `/demo(.*)`, `/request-demo(.*)`, `/sign-in(.*)`,
`/reset-password`, and `/voice/intake(.*)`. The forced-reset flow
(`/force-reset-password`) requires a session and then finalizes the temporary password
through the backend.

---

## 6. Data Flow and the API Client

All server communication goes through a single Axios instance
(`src/lib/api/client.ts`). Its base URL is `NEXT_PUBLIC_API_BASE_URL` (default
`http://localhost:8000/api/v1`). A request interceptor attaches the Clerk bearer token
supplied by `ApiAuthBridge`; a response interceptor surfaces network and server errors
as toasts. Typed modules under `src/lib/api/` wrap each backend domain and are consumed
by TanStack Query hooks.

```mermaid
sequenceDiagram
    participant UI as Component
    participant Hook as useCases (TanStack Query)
    participant Mod as lib/api/cases.ts
    participant AX as Axios client
    participant Clerk as Clerk token getter
    participant BE as Backend /api/v1

    UI->>Hook: useCases()
    Hook->>Mod: fetchCases()
    Mod->>AX: GET /cases
    AX->>Clerk: get session token
    Clerk-->>AX: Bearer JWT
    AX->>BE: GET /cases + Authorization
    BE-->>AX: 200 JSON
    AX-->>Mod: data
    Mod-->>Hook: typed cases
    Hook-->>UI: cache + render
```

### API modules

The client layer includes typed modules for cases, patients, users, org, alerts,
analytics, audit, telemedicine, prescriptions, voice (and public voice), agents,
operations, community health, reception, research, the patient document vault, and the
public demo-request form. Each module maps to the corresponding backend route group and
returns strongly typed results. Representative call surfaces:

| Module | Example endpoints |
|---|---|
| `cases.ts` | `GET/POST /cases`, `POST /cases/{id}/pipeline/trigger`, `POST /cases/{id}/labs`, `POST /cases/{id}/documents`, `GET /cases/{id}/fhir` |
| `patients.ts` | `GET/POST /patients`, `GET /patients/{id}/health-timeline`, `GET /patients/abha/{abhaId}` |
| `org.ts` | `GET /org/members`, `GET /org/crdl-threshold`, `PATCH /org/crdl-threshold` |
| `analytics.ts` | `GET /analytics/accuracy`, `/calibration`, `/agent-disagreement`, `/case-volume` |
| `voice.ts` | `POST /voice/sessions`, `GET /voice/preflight/{caseId}`, `POST /voice/intake-links` |
| `agents.ts` | `GET /cases/{id}/agents/status`, `POST /cases/{id}/agents/{agentId}/retrigger` |
| `public.ts` | `POST /public/demo-requests` |

---

## 7. State Management

The application separates server state from client state. Server state is owned by
TanStack Query, configured in the provider stack with a conservative default
(`staleTime` of about a minute, a single retry, and no refetch on window focus).
Transient client state lives in small Zustand stores.

```mermaid
flowchart LR
    subgraph Server_State["Server state (TanStack Query)"]
        QC["QueryClient cache"]
        H1["useCases / usePatients / useAlerts / useAnalytics / ..."]
    end
    subgraph Client_State["Client state (Zustand)"]
        CS["useCaseStore: activeCaseId, activePipelines"]
        PS["usePatientStore: activePatient"]
        US["useUIStore: sidebar, modals, loading"]
        AS["useAlertStore: unread critical count"]
    end
    H1 --> QC
    AS -. hydrated on mount .- BOOT["AlertsBootstrap"]
```

Providers mounted at the root: `ClerkProvider` (when keys are set), `QueryClientProvider`,
`ApiAuthBridge` (registers the Clerk token getter for Axios), `AlertsBootstrap` (loads
alerts into the alert store on mount), and the Sonner toast portal.

---

## 8. Component System

Roughly 85 components are organized by domain. The signature elements visualize the
multi-agent pipeline and its output.

```mermaid
flowchart TD
    COMP["src/components"] --> CLIN["clinical/"]
    COMP --> FORMS["forms/"]
    COMP --> CHARTS["charts/"]
    COMP --> LAYOUT["layout/"]
    COMP --> UI["ui/"]
    COMP --> LAND["landing/"]
    COMP --> ADMIN["admin/"]
    COMP --> SETTINGS["settings/"]
    COMP --> PROV["providers/"]

    CLIN --> APR["AgentPulseRing (8 orbital rings)"]
    CLIN --> DC["DiagnosisCard (ranked differential)"]
    CLIN --> CG["ConfidenceGauge (circular meter)"]
    CLIN --> ADP["agent-debate-panel"]
    CLIN --> ET["evidence-trail"]
    CLIN --> RSP["risk-score-panel"]
    FORMS --> LPF["lab-panel-form"]
    FORMS --> FUZ["file-upload-zone"]
    UI --> MV["MonoValue (JetBrains Mono numerics)"]
    ADMIN --> CRDL["CRDLThresholdCard"]
```

Notable components:

- `AgentPulseRing` — the signature animation: eight colored orbital rings, one per
  agent, around a central core. It has hero, dashboard, and workspace scales, animated
  activity dots, an error state, and respects reduced-motion preferences.
- `DiagnosisCard` — a ranked differential candidate showing confidence, evidence chips,
  contradicting factors, drug warnings, and accept/reject/modify controls.
- `ConfidenceGauge` — an SVG circular meter, color-graded by confidence band.
- `MonoValue` — wraps clinical numerics in JetBrains Mono with tabular figures for
  column alignment.
- `agent-debate-panel`, `evidence-trail`, `risk-score-panel`, `lab-results-table`,
  `vitals-grid`, `TriageBadge` — the case workspace clinical surface.
- `lab-panel-form`, `file-upload-zone`, `drug-search`, `voice-input-button` — data entry.
- `CRDLThresholdCard` — organization control for the adaptive debate flag rate.
- Charts (Recharts): diagnostic accuracy, confidence calibration, agent disagreement,
  case-volume heatmap, vitals trend, and lab sparklines.

---

## 9. The Diagnostic Workspace

Creating a case and running the pipeline is the core clinician flow. The workspace
triggers the backend pipeline and then polls status, animating the agent rings and
rendering the ranked differential as it completes.

```mermaid
sequenceDiagram
    participant D as Doctor
    participant W as Case workspace
    participant API as lib/api/cases + agents
    participant BE as Backend

    D->>W: Create case, enter vitals / labs, upload documents
    W->>API: POST /cases, POST /cases/{id}/labs, POST /cases/{id}/documents
    D->>W: Trigger pipeline
    W->>API: POST /cases/{id}/pipeline/trigger
    loop poll until complete
        W->>API: GET /cases/{id}/pipeline-status
        API->>BE: status
        BE-->>API: agent progress, RDS, differential
        API-->>W: update AgentPulseRing + DiagnosisCards
    end
    D->>W: Accept / reject / modify a candidate
    W->>API: PATCH /cases/{id}/diagnosis/{dxId}
```

An AI-assistance disclaimer is rendered in the application shell; the differential is a
decision-support aid, and the clinician records the final decision.

---

## 10. Design System

The design system is token-driven. Tokens are defined as CSS custom properties in
`src/app/globals.css` and surfaced through Tailwind v4. Typography uses Inter for the
interface, JetBrains Mono for all clinical and numeric data (with tabular figures), and
Libre Baskerville as a display face on the marketing surface. The public landing
experience uses a vivid dark navy theme (base `#0A0F1E`) scoped to its own root so it
does not leak into the application shell.

### Agent color spectrum

Each agent has a fixed hue, used consistently across the pulse ring, agent cards, and
left-border accents.

| Agent | Hue |
|---|---|
| NLP | violet (`#8B5CF6`) |
| Hypothesis | blue (`#3B82F6`) |
| Lab | cyan (`#06B6D4`) |
| Drug | amber (`#F59E0B`) |
| Temporal | emerald (`#10B981`) |
| Evidence | pink (`#EC4899`) |
| Imaging | orange (`#F97316`) |
| Epidemiological | indigo (`#6366F1`) |

### Triage scale

Four triage levels map to a consistent semantic palette: green (routine), yellow
(urgent), orange (semi-urgent), and red (critical). Semantic colors cover success,
warning, danger, and info states. Token groups also define surface and text layers,
borders, radii, spacing (including sidebar and topbar dimensions), and transition
durations.

---

## 11. Environment Variables

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Backend base URL (required), for example `http://localhost:8000/api/v1` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk public key |
| `CLERK_SECRET_KEY` | Clerk secret key (server only) |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Sign-in path (`/sign-in`) |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Sign-up path (redirected to sign-in) |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | Post-auth destination (`/app/dashboard`) |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FORCE_REDIRECT_URL` | Forced post-auth destination |
| `NEXT_PUBLIC_APP_ENV` | `development` or `production` |
| `NEXT_PUBLIC_UNSPLASH_ACCESS_KEY` | Optional imagery key |

`next.config.ts` enables React strict mode, hides the dev indicator, restricts remote
image hosts to Unsplash, and points TypeScript at the project `tsconfig.json`. Absolute
imports use the `@/*` path alias.

---

## 12. Local Development

Prerequisites: Node.js 20+, the MediSync backend running and reachable, and Clerk keys.

```bash
npm install

# Provide environment variables (see the table above); at minimum:
#   NEXT_PUBLIC_API_BASE_URL, NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY, CLERK_SECRET_KEY

npm run dev        # http://localhost:3000
```

The backend must be running; the frontend has no offline data path. If the API is
unreachable, pages render their error and empty states and a connectivity toast is
shown. The only bundled fixture is the public `/demo` walkthrough data.
