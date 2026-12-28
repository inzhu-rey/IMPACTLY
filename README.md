# IMPACTLY
FTC Impact Management Platform 

# IMPACTLY

**Every action. Every proof. Every impact.**

A React + TypeScript FTC impact-management MVP with Supabase authentication, PostgreSQL, team-scoped Row Level Security, evidence storage, AI-assisted reporting, and PDF export.

## Stack
- React 18, TypeScript, Vite
- Supabase Auth, Postgres, Storage, Edge Functions
- i18next: English, Kazakh, Russian
- jsPDF for downloadable reports

## 1. Run locally
```bash
npm install
cp .env.example .env
npm run dev
```
Add your Supabase project URL and anon key to `.env`. The anon key is designed for client use with RLS enabled. **Never add the service-role key or AI API key to frontend environment variables.**

## 2. Configure Supabase
1. Create a Supabase project.
2. Open SQL Editor and run `supabase/migrations/0001_impactly.sql`.
3. In Authentication → URL Configuration, set your local and production Site URLs.
4. Enable email confirmations. Configure SMTP for reliable delivery.
5. Create a redirect URL for password recovery that points to your deployed app.
6. The migration creates a private `impact-evidence` bucket with team-folder policies.

## 3. Configure AI
Install the Supabase CLI and link your project, then:
```bash
supabase secrets set AI_API_KEY=your_server_side_provider_key
supabase secrets set AI_MODEL=gpt-4o-mini
supabase functions deploy analyze-impact
```
The AI key is stored only in Edge Function secrets. The analyzer currently uses activity fields and evidence metadata; it does **not** extract text from PDF or image bytes. The generated report labels missing data and must be reviewed by the team.

## 4. GitHub
Create a repository named `impactly`, then upload/push this project:
```bash
git init
git add .
git commit -m "Build IMPACTLY FTC impact platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/impactly.git
git push -u origin main
```

## Security notes
- Enable and retain the included RLS policies.
- Team creation and joining use authenticated database functions.
- Evidence bucket is private; files are team-scoped.
- Evidence object paths are stored as metadata in the private bucket. The UI requests short-lived signed URLs when a member opens a file; never make the bucket public.
- Invite codes should be shared only with intended team members. Add rate limiting / CAPTCHA at the edge if the app is opened to the public.
- The AI endpoint checks the authenticated user and team membership, and uses server-side secrets.
- Review Supabase Auth rate limits, SMTP, backups, and allowed redirect URLs before production.

## Current MVP coverage
- Email signup, login, logout, password recovery
- Create/join team workspace
- Live dashboard metrics from saved records
- Activity create/edit/delete, search and category filter
- Evidence upload metadata and team-scoped storage policies
- AI report generation through a server-side Supabase Edge Function
- Editable report sections and PDF export
- English / Қазақша / Русский interface

## Production hardening still recommended
- Add signed evidence URL retrieval and secure preview UI.
- Add date-range filters and richer analytics.
- Add persisted report list/detail/edit/regenerate-section workflows.
- Add actual PDF/image text extraction (OCR/PDF parser) in a secure server-side pipeline.
- Add audit log, invite-code rotation, membership management and role-based admin UI.
- Add integration tests, E2E tests, accessibility checks, and deployment CI.
