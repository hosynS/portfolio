<div align="center">

# Hussain S. — 3D Portfolio

Interactive engineering portfolio showcasing Data Engineering, MLOps, and Full-Stack projects with custom WebGL shaders, 3D scenes, and physics-driven motion.

[![Live Demo](https://img.shields.io/badge/Live_Demo-hosyns.github.io%2Fportfolio-C7FC63?style=for-the-badge&labelColor=010302)](https://hosyns.github.io/portfolio/)
[![React 18](https://img.shields.io/badge/React-18-141D18?style=for-the-badge&logo=react&logoColor=C7FC63)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-141D18?style=for-the-badge&logo=typescript&logoColor=C7FC63)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-R3F-141D18?style=for-the-badge&logo=threedotjs&logoColor=C7FC63)](https://threejs.org/)

</div>

---

## Highlights

- **Hero & Custom GLSL Shader**: Domain-warped FBM simplex-noise LED dot-matrix background (`HeroWave`) layered beneath an interactive 3D desktop setup (`ComputersCanvas`) with scroll-linked GSAP parallax.
- **About**: Engineering profile across Data Engineering, MLOps, and Full-Stack development with scroll-synced portrait parallax.
- **Orbital Skill Network**: Interactive 2D/3D spider-web skill constellation with drag-to-spin inertia, hover/pin inspection on desktop, and a responsive grid on mobile.
- **3D Curved Project Gallery**: Symmetrical 3D perspective carousel featuring curved canvas-glass cards, GSAP-damped wheel/drag/keyboard navigation, an expanded detail modal, demo videos, and source links.
- **Contact & 3D Earth**: Validated EmailJS contact form (with honeypot, submit cooldown, and `mailto:` fallback), one-click email copy, social links, and an interactive 3D Earth + starfield canvas.
- **Resilience, Accessibility & SEO**: `ErrorBoundary` and WebGL fallbacks on all 3D canvases, `prefers-reduced-motion` support, JSON-LD `Person` structured data, Open Graph/Twitter metadata, `robots.txt`, and `sitemap.xml`.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Core** | React 18, TypeScript, Vite |
| **3D & Shaders** | Three.js, `@react-three/fiber`, `@react-three/drei`, `maath`, custom GLSL |
| **Motion & Scroll** | GSAP (`ScrollTrigger` + `ticker`), Lenis, Framer Motion |
| **Styling** | Tailwind CSS, PostCSS |
| **Contact** | `@emailjs/browser` |
| **Tooling** | ESLint, Prettier, `tsc --noEmit` |

---

## Project Structure

<details>
<summary><b>Browse directory layout</b></summary>

```text
reactjs18-3d-portfolio/
├── .github/workflows/deploy.yml   # GitHub Pages CI/CD pipeline
├── public/
│   ├── desktop_pc/                # 3D desktop GLTF model & textures
│   ├── planet/                    # 3D Earth GLTF model & textures
│   ├── logo.png                   # Site favicon
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── App.tsx                    # Root shell, Lenis smooth scroll, ErrorBoundary
│   ├── main.tsx
│   ├── globals.css
│   ├── assets/                    # Project media, tech icons, demo videos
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
├── tailwind.config.cjs
└── vite.config.js                 # Configured with base: "/portfolio/"
```

</details>

---s

## Local Development

### Prerequisites
- **Node.js** v18+
- **npm**
- **Git**

### Setup

```bash
git clone https://github.com/hosynS/portfolio.git
cd portfolio/reactjs18-3d-portfolio
npm install
npm run dev
```

Because `vite.config.js` sets `base: "/portfolio/"`, the local dev server is served at:
`http://localhost:5173/portfolio/`

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check (`tsc`) and build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint with `--max-warnings 0` |
| `npm run ts:check` | Run TypeScript type-checking (`tsc --noEmit`) |

---

## Environment Variables

Create `reactjs18-3d-portfolio/.env` for local EmailJS testing:

```env
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_ACCESS_TOKEN=your_public_key
```

---

## Deployment

Pushing to `main` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which builds `dist/` and deploys to GitHub Pages at **[hosyns.github.io/portfolio](https://hosyns.github.io/portfolio/)**.

For the contact form to work in production, configure `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, and `VITE_EMAILJS_ACCESS_TOKEN` under **GitHub → Settings → Secrets and variables → Actions → Repository secrets**.

---

## Contact

- **Email**: [shosyn@outlook.com](mailto:shosyn@outlook.com)
- **LinkedIn**: [linkedin.com/in/hosyn](https://www.linkedin.com/in/hosyn/)
- **GitHub**: [github.com/hosynS](https://github.com/hosynS)
