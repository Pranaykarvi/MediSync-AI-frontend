# MediSync AI — Frontend

## What this is
B2B SaaS clinical intelligence platform. Multi-agent AI system for differential diagnosis support. Serves rural PHC doctors (mobile, offline-first, multilingual) and urban hospital doctors (full EHR integration, real-time vitals, specialist network).

## Stack
- Next.js 15, App Router, React 19, TypeScript strict
- Tailwind CSS v4
- Framer Motion for animation
- Zustand for global state
- TanStack Query v5 for server state
- Clerk for auth
- Radix UI for headless primitives
- Recharts for all data visualization
- TipTap for rich text clinical notes editor
- Sonner for toast notifications
- React Hook Form + Zod for forms

## Design system
Dark-only. Deep navy base (#0A0F1E). Clinical blue primary (#3B82F6). JetBrains Mono for all numeric/clinical data. Inter for all UI text. No white backgrounds. No light mode. See `src/app/globals.css` for full token set.

## Auth
Clerk. All /app/* routes protected via middleware. Unauthenticated users redirect to /sign-in.

## API
Base: NEXT_PUBLIC_API_BASE_URL. All calls via `src/lib/api/client.ts` (Axios instance).
The backend (and its Supabase database) is REQUIRED — there is no mock fallback.
If the API is unreachable, queries error and pages show their error/empty states
(plus a "backend not running" toast). The only fixture data left is
`src/app/(public)/demo/demo-case.ts`, which powers the public /demo walkthrough.

## Agent IDs
nlp | hypothesis | lab | drug | temporal | evidence | imaging | epidemiological

## Key components
- AgentPulseRing: signature animation, 8 colored orbital rings, Framer Motion
- DiagnosisCard: ranked differential output card
- ConfidenceGauge: circular gauge for % confidence
- MonoValue: wrapper for JetBrains Mono on clinical numeric data

## Routes
Public: / | /demo | /sign-in | /sign-up
App: /app/dashboard | /app/cases | /app/cases/new | /app/cases/[id] | /app/cases/[id]/print | /app/patients | /app/patients/[id] | /app/patients/[id]/vitals | /app/analytics | /app/alerts | /app/telemedicine | /app/telemedicine/[sessionId] | /app/prescriptions | /app/prescriptions/new | /app/community-health | /app/operations | /app/audit-log | /app/research | /app/settings | /app/settings/organization
