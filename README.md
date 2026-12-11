# DevOps & Cloud Engineering Portfolio

Personal portfolio website for **Vanuja Karunaratne**, built with Next.js 16 (App Router), React 19, and Tailwind CSS v4. It showcases engineering experience, featured projects, verified certifications, live streamed GitHub/LeetCode metrics, and a hardened contact pipeline.

---

## Tech Stack

* **Framework**: [Next.js 16](https://nextjs.org/) (App Router, Turbopack, ISR, Server Components)
* **UI**: [React 19](https://react.dev/) & [Tailwind CSS v4](https://tailwindcss.com/)
* **Notifications**: [Sileo](https://github.com/hiaaryan/sileo) morphing toasts (lazy-loaded on interaction)
* **Email Delivery**: [Nodemailer](https://nodemailer.com/) via iCloud+ custom domain SMTP (`STARTTLS`)

---

## Key Features

1. **Interactive DevOps Terminal (Desktop) & Typographic Hero (Mobile)**
   * Desktop hero dynamically loads an interactive terminal supporting `help`, `whoami`, `about`, `skills`, `projects`, `contact`, `open <section>`, `secret`, `clear`, `Tab` autocomplete, command history (`Up`/`Down`), `Ctrl+L`, and `Esc` blur.
2. **Server-Streamed GitHub & LeetCode Metrics**
   * Fetched server-side with 5-minute ISR caching (`src/lib/github.js`, `src/lib/leetcode.js`), streamed behind `<Suspense>` boundaries, and refreshed on viewport entry via `/api/github` and `/api/leetcode`.
   * Includes an interactive 36-week GitHub contribution heatmap (hover, touch tap, and arrow-key accessible) and multi-segment LeetCode donut chart.
3. **Floating Pill Navigation & Instant Theme Toggle**
   * Scroll-shrinking glass navbar with active-section scrollspy, 2×3 mobile bento drawer, and a single-click light/dark toggle with FOUC-free head initialization.
4. **Hardened Contact Form (`/api/contact`)**
   * Origin allowlisting, sliding-window rate limiting, honeypot field, form-load timing check, strict payload validation, HTML escaping, decoupled admin/auto-reply delivery, and backscatter-safe auto-replies.
5. **SEO, Security & Accessibility**
   * `metadataBase`, canonical tags, OpenGraph/Twitter cards, `Person` + `WebSite` JSON-LD, `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, generated `apple-icon`, custom `not-found` and `error` boundaries, and HTTP security headers + CSP in `next.config.mjs`.
   * Skip-to-content link, portaled focus-trapped modals, `prefers-reduced-motion` support, and WCAG AA contrast.

---

## Project Structure

```text
portfolio/
├── public/                    # Static assets (profile photo, project images, certificates, PDFs)
└── src/
    ├── app/
    │   ├── api/               # /api/contact, /api/github, /api/leetcode route handlers
    │   ├── apple-icon.js      # Generated 180x180 Apple touch icon
    │   ├── error.js           # Custom runtime error boundary
    │   ├── globals.css        # Tailwind v4 theme, dot grid, scrollbars, reduced-motion
    │   ├── icon.svg           # SVG site icon
    │   ├── layout.js          # Root layout, fonts, metadata, viewport, JSON-LD
    │   ├── manifest.js        # Web app manifest
    │   ├── not-found.js       # Custom terminal-styled 404 page
    │   ├── page.js            # Main ISR page with Suspense streaming
    │   ├── robots.js          # Robots directives
    │   └── sitemap.js         # XML sitemap
    ├── components/
    │   ├── modals/            # Shared Modal portal primitive + About, Legal, OfflineDemo modals
    │   └── *.js               # Header, Hero, About, Experience, Projects, Certificates, CodingStats, Skills, Contact, Footer
    ├── data/
    │   └── portfolio.js       # Single source of truth for profile, bio, social links, experience & skills
    └── lib/                   # GitHub/LeetCode data fetchers, rate limiter, modal focus-trap hook
```

---

## Local Development

### Prerequisites
* [Node.js](https://nodejs.org/) v20+ recommended

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env.local` and fill in your credentials (only required if testing the contact form or authenticated GitHub GraphQL locally):
```bash
cp .env.example .env.local
```

### 3. Run the development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser. `next.config.mjs` automatically allows local Wi-Fi IPv4 origins for mobile testing on the same network.

### 4. Lint & Production Build
```bash
npm run lint
npm run build
npm run start
```

---

## License

This project is open-source under the [MIT License](https://opensource.org/licenses/MIT).
