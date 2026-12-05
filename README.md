# Tariq Hussain — Portfolio

Personal portfolio with an admin panel for projects, certificates, skills, experience and contact messages.

| Layer | Tech |
|---|---|
| Frontend | Next.js 16 (App Router, Cache Components), Tailwind CSS 4 |
| Hosting | Vercel |
| Database / Auth / Storage | Supabase project `tariq-portfolio` (`noneidhbmogecelsnkvu`, Singapore) |
| Server logic | Supabase Edge Function `contact` (stores messages + emails via Resend) |

## How it works

- **Public pages** (`/`, `/projects`, `/projects/[slug]`, `/certificates`, `/about`, `/contact`) read published rows with the publishable key and are cached (tag `content`, 1 h).
- **Admin** (`/admin`) signs in with Supabase Auth. Only users listed in `public.admins` can write (enforced by RLS, not just the UI). Every save calls a server action that re-checks admin rights and refreshes the cached pages instantly.
- **Files** go to the public `portfolio` storage bucket (images + PDFs, 20 MB max). Only the admin can upload or delete.
- **Contact form** posts to the `contact` edge function: validation, honeypot, 3 messages/hour per IP, saved to `messages`, emailed to you.

## Local development

```bash
cp .env.example .env.local   # fill in values (already done on this machine)
npm install
npm run dev                  # http://localhost:3000
```

## One-time Supabase setup (dashboard)

1. **Create your admin login** — Authentication → Users → *Add user* → *Create new user* with your email + password, tick *Auto confirm*. Then run in SQL editor:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'YOUR_EMAIL';
   ```
2. **Disable public sign-ups** — Authentication → Sign In / Providers → turn off *Allow new users to sign up*.
3. **URLs** — Authentication → URL Configuration: *Site URL* = your Vercel URL; *Redirect URLs* = `http://localhost:3000/**` and `https://YOUR-SITE.vercel.app/**`.
4. **Resend** — create an API key at resend.com, then Edge Functions → Secrets:
   - `RESEND_API_KEY` = the key
   - `CONTACT_TO_EMAIL` = inbox that receives notifications
   - `ALLOWED_ORIGINS` = `https://YOUR-SITE.vercel.app,http://localhost:3000` (optional, restricts CORS)
   - `CONTACT_FROM` = `Portfolio <noreply@yourdomain.com>` (only after verifying a domain in Resend)
5. **Auth emails through Resend** (password reset / email change) — Authentication → Emails → SMTP Settings: host `smtp.resend.com`, port `465`, user `resend`, password = Resend API key, sender `onboarding@resend.dev` (or your verified domain).

## Deploy to Vercel

1. Push this folder to a **private GitHub repo**.
2. vercel.com → *Add New Project* → import the repo (framework auto-detected).
3. Environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL` (the production URL).
4. Deploy. Every push to `main` redeploys; pull requests get preview URLs.
5. Update the Supabase URL configuration (step 3 above) with the final domain.

## Keeping the free Supabase project awake

Free projects pause after ~7 days with no activity. Normal visits keep it awake; the GitHub Action in `.github/workflows/keepalive.yml` pings the API every 3 days as a safety net. Add repository secrets `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` for it.

## Database changes

Migrations live in `supabase/migrations`. The edge function lives in `supabase/functions/contact`.
