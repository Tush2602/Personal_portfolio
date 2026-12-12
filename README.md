# Tushar Joshi — Portfolio

Next.js 16 (App Router, TypeScript) · SCSS Modules · Lenis + GSAP ScrollTrigger · Three.js (custom GLSL) · Framer Motion.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (all 16 routes are static)
npm start          # serve the production build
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
7. **Contact form backend** (optional) → `contactFormEndpoint` in `src/data/site.ts`

### Deploy on Vercel

1. Push to a GitHub repository (the `.gitignore` already excludes `node_modules` / `.next`)
2. vercel.com → **Add New → Project** → import the repo → framework auto-detects **Next.js** → **Deploy**
3. Copy the production URL into `siteConfig.url`, commit, push (Vercel redeploys automatically)
4. Optional: add a custom domain in Vercel → Settings → Domains, then update `siteConfig.url` again
5. Submit `https://<your-domain>/sitemap.xml` in Google Search Console
