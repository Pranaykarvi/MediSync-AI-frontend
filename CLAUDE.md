# MediSync AI Frontend

## Project Overview
MediSync AI is a full-stack B2B SaaS clinical intelligence platform for healthcare providers across rural and urban India. This is the frontend application.

## Stack
- **Framework**: Next.js 15 (App Router, server components where appropriate)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4 with design tokens in `app/globals.css` and `tailwind.config.ts`
- **Animations**: Framer Motion
- **State (global)**: Zustand (`store/`)
- **State (server)**: TanStack Query v5 / React Query
- **Charts**: Recharts
- **Icons**: Lucide React
- **Auth**: Clerk
- **Forms**: React Hook Form + Zod
- **UI Primitives**: Radix UI (headless, styled with Tailwind)
- **Date**: date-fns
- **Notifications**: Sonner
- **Rich Text**: TipTap (clinical notes editor)
- **HTTP**: Axios with interceptors (`lib/api/client.ts`)
- **Image placeholders**: Unsplash free tier — `https://source.unsplash.com/` and `https://images.unsplash.com/` during development

## API
- Base URL: `http://localhost:8000/api/v1` (development)
- All API calls live in `lib/api/` — stub methods return realistic mock data when the backend is unavailable

## Design System
Colors, typography, and spacing are defined as CSS custom properties in `app/globals.css`.
- Background: `#0A0F1E` (base), `#111827` (surface), `#1A2235` (elevated)
- Primary: `#3B82F6` (clinical blue)
- Accent: `#06B6D4` (cyan, vitals/data)
- Danger: `#EF4444`, Warning: `#F59E0B`, Success: `#10B981`
- Text: `#F1F5F9` (primary), `#94A3B8` (secondary), `#475569` (muted)
- Agent colors: NLP=#8B5CF6, Hypo=#3B82F6, Lab=#06B6D4, Drug=#F59E0B, Temporal=#10B981, Evidence=#EC4899, Imaging=#F97316, Epi=#6366F1
- Font: Inter (UI), JetBrains Mono (clinical data, numeric values, ICD codes, agent outputs, timestamps)
- Dark mode only — no light mode
- Sidebar: 240px desktop, collapsible to 64px icon-only, bottom nav on mobile ≤768px
- Signature element: **Agent Pulse Ring** (`components/clinical/agent-pulse-ring.tsx`)

## Routes

### Public (unauthenticated)
- `/` — Landing page
- `/sign-in` — Clerk sign in (custom styled)
- `/sign-up` — Clerk sign up (custom styled)
- `/demo` — Interactive demo (static, no auth)

### Authenticated `/app/*`
- `/app/dashboard` — Main dashboard with pipeline indicator
- `/app/cases` — Cases list with filters
- `/app/cases/new` — Multi-step case creation (6 steps)
- `/app/cases/[id]` — Case workspace (differential, evidence, agents)
- `/app/cases/[id]/print` — Printable case summary
- `/app/patients` — Patient registry
- `/app/patients/[id]` — Patient profile
- `/app/patients/[id]/vitals` — Vitals history charts
- `/app/analytics` — Analytics dashboard
- `/app/alerts` — Alerts center
- `/app/telemedicine` — Telemedicine hub
- `/app/telemedicine/[sessionId]` — Video consultation workspace
- `/app/prescriptions` — Prescription management
- `/app/prescriptions/new` — Prescription builder
- `/app/community-health` — Community health worker dashboard
- `/app/operations` — Hospital operations
- `/app/settings` — Settings hub
- `/app/settings/organization` — Organization settings (admin)
- `/app/audit-log` — Immutable audit log viewer
- `/app/research` — Research data export

## Component Architecture
```
components/
  layout/       — AppShell, Sidebar, TopBar, PageHeader, UserMenu
  clinical/     — AgentPulseRing, AgentCard, DiagnosisCard, TriageBadge,
                  ConfidenceGauge, InterAgentConsensus, VitalsGrid,
                  LabResultsTable, RiskScorePanel, ConflictHighlight, EvidenceTrail
  patient/      — PatientHeader, PatientCard, HealthTimeline
  charts/       — Recharts wrappers for analytics and vitals
  forms/        — VoiceInputButton, LanguageSelector, DrugSearch,
                  LabPanelForm, FileUploadZone
  ui/           — StatusBadge, MonoValue, CriticalAlert, EmptyState,
                  LoadingSkeleton, ConfirmDialog, PrintLayout
```

## State Management
### Zustand (`store/`)
- `useCaseStore` — active case data, pipeline status, agent outputs
- `useUIStore` — sidebar collapsed state, active modal, global loading
- `usePatientStore` — active patient context
- `useAlertStore` — active critical alerts, unread count

### React Query
- All API calls (cases, patients, analytics, prescriptions, etc.)
- Cache invalidation on mutations

## Environment
Copy `.env.local.example` to `.env.local` and fill in Clerk keys for auth-protected routes.
Without Clerk keys, `/app/*` routes remain accessible for local UI development.
