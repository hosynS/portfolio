# Hussain S. — Data & ML Engineer Portfolio

## Live Demo

**[hosyns.github.io/portfolio](https://hosyns.github.io/portfolio/)**

## Overview

Personal engineering portfolio for **Hussain S.** (Data & ML Engineer), built with **React 18**, **TypeScript**, **Three.js / React Three Fiber**, **GSAP**, **Lenis**, **Framer Motion**, and **Tailwind CSS**.

### Key Sections & Features
- **Hero**: Generative WebGL dot-matrix noise-wave shader (`HeroWave`) layered with an interactive 3D desktop setup (`ComputersCanvas`).
- **About**: Engineering background across Data Engineering, MLOps, and Full-Stack development with scroll-synced parallax.
- **Tech Skills**: Interactive orbital spider-web skill network with drag-to-spin inertia and hover/pin inspection (and a responsive grid on mobile).
- **Projects**: 3D curved cylindrical project carousel with wheel/drag/keyboard navigation, detail modal, video demos, and GitHub source links.
- **Contact**: EmailJS contact form (with input validation, honeypot, and submit cooldown), one-click email copy, LinkedIn/Discord links, and an interactive 3D Earth + starfield.
- **Resilience & SEO**: Error boundaries and WebGL fallbacks on all 3D canvases so the site stays usable if WebGL is unavailable, plus JSON-LD `Person` structured data, Open Graph/Twitter tags, `robots.txt`, and `sitemap.xml`.

<details><summary><b>Project Structure</b></summary>

```text
reactjs18-3d-portfolio/
├── .github/workflows/deploy.yml   # GitHub Pages CI/CD
├── public/
│   ├── desktop_pc/                # 3D desktop GLTF model
│   ├── planet/                    # 3D Earth GLTF model
│   ├── logo.svg / logo.png
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── App.tsx                    # Root shell, Lenis smooth scroll, ErrorBoundary
│   ├── main.tsx
│   ├── globals.css
│   ├── assets/                    # Project images, tech icons, demo videos
│   ├── components/
│   │   ├── atoms/                 # ErrorBoundary, Header, ProjectShowcase, CursorEffect, ReactBits, SpotlightCard
│   │   ├── canvas/                # Computers, Earth, HeroWave, Stars, Ball
│   │   ├── layout/                # Navbar, Loader
│   │   └── sections/              # Hero, About, Tech, Experience (Projects), Contact
│   ├── constants/                 # config.ts, styles.ts, index.ts
│   ├── hoc/                       # SectionWrapper
│   ├── hooks/                     # useIsTouchDevice
│   ├── types/                     # TypeScript declarations
│   └── utils/                     # gsap.ts, motion.ts
├── index.html                     # SEO metadata, JSON-LD, noscript fallback
├── package.json
└── vite.config.js                 # Base path: /portfolio/
```

</details>

## Tech Stack

- **Core**: React 18, TypeScript, Vite
- **3D & Shaders**: Three.js, `@react-three/fiber`, `@react-three/drei`, `maath`
- **Animation & Scroll**: GSAP (`ScrollTrigger`), Lenis, Framer Motion
- **Styling**: Tailwind CSS, PostCSS
- **Contact**: `@emailjs/browser`
- **Quality**: ESLint, Prettier, `tsc --noEmit`

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm
- Git

### Installation & Local Development

```bash
git clone https://github.com/hosynS/portfolio.git
cd portfolio/reactjs18-3d-portfolio
npm install
npm run dev
```

Vite is configured with `base: "/portfolio/"`, so the local dev server serves at `http://localhost:5173/portfolio/`.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check (`tsc`) and build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint with zero warnings allowed |
| `npm run ts:check` | Run TypeScript type-checking (`tsc --noEmit`) |

## Environment Variables

Create `reactjs18-3d-portfolio/.env` for local development:

```env
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_ACCESS_TOKEN=your_public_key
```

## Deployment

Pushes to `main` trigger [.github/workflows/deploy.yml](.github/workflows/deploy.yml), which builds `dist/` and deploys to GitHub Pages at **https://hosyns.github.io/portfolio/**.

For the contact form to work in production, add `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, and `VITE_EMAILJS_ACCESS_TOKEN` under **GitHub → Settings → Secrets and variables → Actions → Repository secrets**.

## Contact

- **Email**: [shosyn@outlook.com](mailto:shosyn@outlook.com)
- **LinkedIn**: [linkedin.com/in/hosyn](https://www.linkedin.com/in/hosyn/)
- **GitHub**: [github.com/hosynS](https://github.com/hosynS)
