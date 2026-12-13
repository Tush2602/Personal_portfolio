# Tushar Joshi — Portfolio

Next.js 16 (App Router, TypeScript) · SCSS Modules · Lenis + GSAP ScrollTrigger · Three.js (custom GLSL) · Framer Motion.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (pages are static; /api/contact is the only server route)
npm start          # serve the production build
npm test           # unit tests for the contact backend (Node's built-in runner)
```

> Keep the project **outside OneDrive/Dropbox** (e.g. `C:\dev\portfolio_web`). Sync tools lock files and break the dev server.

## Routes

| Route | What it is |
| --- | --- |
| `/` | Homepage — hero (WebGL halftone portrait), sections 01–07, interlude |
| `/work` | Filterable archive of core projects + experiments |
| `/work/[slug]` | Case studies (5, statically generated) |
| `/about` | Academic profile, story, skills matrix, interests & targets |
| `/contact` | Copy-email, social cards, validated contact form |
| `/ask` | "Ask about Tushar" AI assistant (Gemini), answers only from `src/data` |
| `/admin` | Private: inbox, counters, security log — GitHub sign-in, owner only (not indexed) |
| `/api/contact`, `/api/chat`, `/api/track`, `/api/admin/*` | Backend routes (see below) |
| `/llms.txt` | Markdown profile for AI crawlers (generated from `src/data`) |
| `/sitemap.xml`, `/robots.txt`, `/opengraph-image`, `/icon.svg` | SEO |

## Structure

```
src/
  app/                 routes, SEO routes (robots, sitemap, llms.txt, OG image)
  styles/              _tokens.scss · _mixins.scss · _core.scss · globals.scss
  data/                profile.ts (VERIFIED) · site.ts · projects.ts · experiments.ts · navigation.ts
  context/             MotionContext — global MOTION ON/OFF
  hooks/               useScrambleText · useInView · useMediaQuery · useAnchorNavigation
  components/layout/   AppProviders · SmoothScrollProvider · FloatingNavbar · Footer · PageHeader
  components/ui/       RollLink · ScrambleText/Cta · MotionToggle · SectionHeader · ArrowLink · Reveal ·
                       PerspectiveSwitcher · ProjectFrame · previews/ · CopyEmail · ContactForm
  components/canvas/   HeroPortrait(+Shader) · PerspectiveCanvas/Scene · formations · shaders/
  components/sections/ Hero · HeroMetrics · Person · Work · Thinking · Foundations · Experiments ·
                       Direction · Interlude · NextChapter · WorkArchive
```

---

## ✅ Go-live checklist

Search the code for `EDITABLE PLACEHOLDER` to find every item below.

### Content status (Dec 2026)

All copy, numbers, projects and links come from Tushar's questionnaire. Still **pending** (search the code for `PENDING`):

1. **Resume PDF** → `public/resume/Tushar-Joshi-Resume.pdf`, then `socials.resume.placeholder = false` in `src/data/site.ts`
2. **Kaggle, Hugging Face, X URLs** → `src/data/site.ts` (each is hidden until its URL is filled and `placeholder: false`)
3. **Project links** → `links[].href` in `src/data/projects.ts` (buttons appear automatically once a URL is set; until then a "More on GitHub" button links to the profile)
4. **Project screenshots** → `screenshot` in `src/data/projects.ts` (16:10 works best; otherwise the built-in diagram shows)
5. **Experiment links** → `href` in `src/data/experiments.ts` (cards link to the GitHub profile until set)
6. **Section 06 banner photo** (optional) → `BANNER_IMAGE` in `src/components/sections/DirectionSection.tsx`
7. **Contact form email keys** → environment variables (see below). Until they are set the form opens the visitor's email app.

### Contact form backend

`src/app/api/contact/route.ts` checks the request origin, content type and size, validates the fields
(same rules as the browser, `src/lib/contact/validate.ts`), rate-limits (3/hour per visitor, 50/day in total),
verifies Cloudflare Turnstile when configured, and emails the message through Resend with
**Reply-To set to the visitor**. Nothing the visitor types is stored or logged.

Setup: copy `.env.example` to `.env.local` (local) and add the same keys in **Vercel → Settings → Environment
Variables** (production), then redeploy. Minimum to send: `RESEND_API_KEY` + `CONTACT_TO_EMAIL`. Recommended for
production: `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (shared rate limit) and both Turnstile keys.
Note: Resend's test sender `onboarding@resend.dev` only delivers to the email the Resend account was created
with — sign up with tush2602@gmail.com, or verify a domain. Auto-reply (`CONTACT_AUTOREPLY=true`) needs a verified domain.

### Deploy on Vercel

1. Push to a GitHub repository (the `.gitignore` already excludes `node_modules` / `.next` / `.env`)
2. vercel.com → **Add New → Project** → import the repo → framework auto-detects **Next.js** → add the contact-form environment variables → **Deploy**
3. Copy the production URL into `siteConfig.url`, commit, push (Vercel redeploys automatically)
4. Optional: add a custom domain in Vercel → Settings → Domains, then update `siteConfig.url` again
5. Submit `https://<your-domain>/sitemap.xml` in Google Search Console

### Other backend features

All keys are listed in `.env.example`. Each feature switches itself off cleanly when its keys are missing.

- **AI assistant (`/ask`, `/api/chat`)** — Google Gemini, streamed. Knowledge is generated from `src/data`
  (`src/lib/profileMarkdown.ts`, shared with `/llms.txt`), so it can't know anything the site doesn't say.
  Model fallback chain via `GEMINI_MODELS`. Limits: 20 questions/hour and 60/day per visitor, 800/day total.
  Free-tier Gemini may use conversations to improve Google's products — the page tells visitors this.
- **Analytics** — Vercel Web Analytics (cookieless). Enable it in the Vercel dashboard after deploying.
- **Private counters** — case-study views and résumé downloads (unique per visitor per day), contact messages
  and AI questions. Stored in Upstash; no cookies, no IPs stored. Shown only on `/admin`.
- **Live GitHub stats** — stars, forks, language and last update appear on a case study automatically once its
  `links[]` contains a GitHub repository URL (cached for 1 hour). Optional `GITHUB_TOKEN`.
- **Admin (`/admin`)** — "Sign in with GitHub" (OAuth + PKCE), only `ADMIN_GITHUB_LOGIN` may enter. 8-hour
  revocable sessions, security log, inbox with read/delete. Contact messages are kept 90 days, then expire.
  Needs Upstash in production. Create a GitHub OAuth App per environment (callback `<site>/api/admin/callback`).
