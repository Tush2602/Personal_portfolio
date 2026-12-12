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

### Must do

1. **`src/data/site.ts`**
   - `url` → your real domain, e.g. `https://tusharjoshi.vercel.app` (used by sitemap, canonical URLs, OG tags, llms.txt)
   - `socials.linkedin.href`, `socials.github.href`, `socials.email.href` → real values, and set each `placeholder: false`
     (placeholder links are automatically hidden from JSON-LD and `/llms.txt` until you do)
2. **Resume** → put your PDF at `public/resume/Tushar-Joshi-Resume.pdf` (or change `socials.resume.href`), set `placeholder: false`
3. **Portrait** → `public/images/tushar-portrait.png` ✔ already added

### Should do

4. **`src/data/projects.ts`** for each of the 5 projects:
   - `links.github` / `links.demo` → URLs (buttons say "coming soon" until set)
   - `stack` → confirm the exact libraries (marked `// VERIFY`)
   - `context` / `approach` → expand with real specifics (data, decisions, results you can back up).
     Smart Traffic and JOSAA have `EDITABLE PLACEHOLDER` comments where detail is needed
   - `screenshot` → e.g. `"/images/projects/cinemate.png"` (16:10 works best); otherwise the built-in diagram shows
5. **`src/data/experiments.ts`** → set `href` for cards 1–3; replace or delete placeholder cards 4–6
6. **Contact form backend** (optional) → `contactFormEndpoint` in `site.ts`
   - Formspree: create a form, paste `https://formspree.io/f/<id>` — done
   - Without it, the form opens the visitor's email app with the message pre-filled
7. **Direction banner photo** (optional) → `BANNER_IMAGE` in `src/components/sections/DirectionSection.tsx`

### Deploy on Vercel

1. Push to a GitHub repository (the `.gitignore` already excludes `node_modules` / `.next`)
2. vercel.com → **Add New → Project** → import the repo → framework auto-detects **Next.js** → **Deploy**
3. Copy the production URL into `siteConfig.url`, commit, push (Vercel redeploys automatically)
4. Optional: add a custom domain in Vercel → Settings → Domains, then update `siteConfig.url` again
5. Submit `https://<your-domain>/sitemap.xml` in Google Search Console
