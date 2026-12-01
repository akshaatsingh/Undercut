# Undercut — PITWALL Interactive Formula 1 Guide

> **Everything about Formula 1 in one interactive web experience** — featuring real 3D constructor cars, an exploded 13-part 3D chassis dissection, a beginner-friendly 8-lesson guide, live current-season championship standings, a Natural Earth 24-circuit world map, interactive tire & steering wheel labs, and team dossiers.

[![CI](https://github.com/akshaatsingh/Undercut/actions/workflows/ci.yml/badge.svg)](https://github.com/akshaatsingh/Undercut/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-0.187-000000?logo=threedotjs&logoColor=white)](https://threejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vitest](https://img.shields.io/badge/Tested%20with-Vitest-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev/)

---

## Visual Tour & Screenshots

### 1. Hero 3D Constructor Showcase
Switch seamlessly between all **10 Formula 1 teams** with live theme adaptation across the HUD, telemetry cards, and dedicated 3D liveries — backed by 5 real `.glb` 3D constructor models (Red Bull RB22, Ferrari SF-25, McLaren MCL39, Mercedes W14, and Sauber C42) plus procedural team variants.

![PITWALL Hero 3D Car Livery Showcase](docs/screenshots/hero-3d-livery.png)

---

### 2. Exploded 3D Car Anatomy & Component Cost Dissection
Inspect **13 interactive car assemblies** (Front Wing, Nose Cone, Halo, Cockpit & Monocoque, Sidepods, Floor & Diffuser, Rear Wing & DRS, Power Unit, Brakes, and more). Selecting any component lifts and illuminates the corresponding 3D assembly while ghosting the surrounding bodywork, accompanied by aerodynamic/mechanical breakdowns, materials, weights, performance impact, and cost estimates. Includes constructor switcher (`Red Bull Racing Car`, `Ferrari`, `McLaren`, `Mercedes`, `Sauber / Audi`) and keyboard arrow navigation.

![Exploded 3D Car Anatomy](docs/screenshots/car-anatomy-3d.png)

---

### 3. New to F1 — 8-Lesson Interactive Beginner Masterclass
Clicking **New to F1** in the top bar opens a dedicated in-page workspace view covering zero-prerequisite fundamentals: *What is Formula 1?* (T-cam identification, WDC vs. WCC), *Inside a Race Weekend*, *Q1/Q2/Q3 Qualifying*, *Race Day*, *Pit Stops & Undercut Strategy*, *Overtaking*, *FIA Flags*, and *How to Read the Live TV Timing Tower* — complete with instant topic search.

![New to F1 Complete Guide](docs/screenshots/new-to-f1-guide.png)

---

### 4. Live Current-Season Championship Standings & Telemetry
Powered by unauthenticated public F1 endpoints (**Jolpica-F1** & **OpenF1**) via the internal `/api/f1` route with 60-second caching and one-click manual refresh (**zero API keys required**). Displays:
- **Next Grand Prix Live Countdown** (circuit, country, days/hours/minutes)
- **Latest Race Classification Podium** (P1–P3 winners, constructors, intervals/times)
- **Drivers' & Constructors' Championship Leaderboards** with wins and progress bars
- **Title Contenders Points Progression Chart** across season rounds

![Live Current-Season Championship Standings](docs/screenshots/live-standings.png)

---

### 5. Natural Earth 24-Circuit World Championship Map
An interactive **Natural Earth geographic projection** spanning 176 territories (`d3-geo` + `world-atlas` + `topojson-client`) with curved great-circle logistics routes, continent filters (*All*, *Europe*, *Americas*, *Middle East*, *Asia-Pacific*), and clickable circuit pins displaying track distance, lap count, corners, lap records, and past winners.

![World Championship Calendar Map](docs/screenshots/world-circuits-map.png)

---

### 6. Constructor & Paddock Team Dossier
Clicking **Team Dossier** in the navbar or hero switches cleanly into a full in-page constructor workspace (`TeamDossierSection`) featuring live team filtering, 10-team pill switching, interactive 3D car preview, HQ/Power Unit specifications, clickable personnel cards (drivers, principals, race engineers), and championship title history.

![Constructor and Paddock Team Dossier](docs/screenshots/team-dossier.png)

---

## Performance & Engineering Highlights

- **Viewport-Aware WebGL Lifecycle (`useViewportActive` + `frameloop`)**: Rather than running multiple Three.js render loops continuously during scroll, each canvas observes viewport intersection and sets `frameloop={isActive ? "always" : "never"}` (`src/hooks/useViewportActive.ts`), dropping off-screen GPU work to zero.
- **Bounded Pixel Ratio & Shadow Baking**: Canvases cap resolution at `dpr={[1, 1.25]}` with `powerPreference: "high-performance"` and single-frame `ContactShadows` (`frames={1}`) to avoid fill-rate bottlenecks on high-DPI displays, wrapped in `WebGLErrorBoundary` (`src/components/three/LazyCanvasShell.tsx`) for graceful fallback.
- **GLB Normalization & Decoder Pipeline (`src/lib/rb22Loader.ts`)**: Configures `MeshoptDecoder` and parses shared geometries/livery templates once per constructor model so switching teams in Hero, Anatomy, or Dossier stays responsive:

| Constructor Asset | File | Size |
| :--- | :--- | ---: |
| McLaren MCL39 | `public/models/mclaren.glb` | 1.85 MB |
| Red Bull RB22 | `public/models/rb22.glb` | 3.83 MB |
| Sauber / Alfa Romeo C42 | `public/models/sauber-audi.glb` | 18.32 MB |
| Mercedes W14 | `public/models/mercedes.glb` | 21.95 MB |
| Ferrari SF-25 | `public/models/ferrari.glb` | 23.45 MB |

- **Resilient Live API & Automated Testing (`src/lib/f1Api.ts`)**: `/api/f1` combines a `60s` server in-memory TTL cache with `Cache-Control: public, s-maxage=60, stale-while-revalidate=120`, strict season parameter sanitization, `?refresh=1` `no-store` bypass, and automatic `SNAPSHOT_FALLBACK` recovery — verified via **10 Vitest unit tests** (`npm test`) plus GitHub Actions CI (`lint`, `test`, `build` on every push).

---

## Key Features

- **In-Page View Switcher & Chapter Navigation**: Stay in flow on the main landing scroll (*Hero*, *F1 in 60s*, *Car Anatomy*) or jump directly into dedicated focused workspaces via the top pill navbar or `Explore` drawer (*New to F1*, *Team Dossier*, *Steering Wheel*, *Tires*, *Tracks*, *Standings*, *Drivers*, *Teams*, *Timeline*, *Present & Future*, *Glossary & Quiz*).
- **Dynamic Constructor Theming (`TeamThemeContext`)**: Selecting any of the 10 teams updates accent colors, CSS theme tokens, active 3D chassis, and contextual stats globally.
- **Dedicated Constructor Dossier Pages (`/teams/[id]`)**: Deep-dive routes per team featuring 3D car inspection (`TeamCarCanvas`), driver profiles, chassis specs, and team history.
- **Zero-Secret Public Architecture**: No private API keys or third-party auth tokens are required to run or host the app. Live standings fetch from public Jolpica-F1 & OpenF1 APIs server-side with automatic fallback resilience.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js `16.4.6` (App Router, `cacheComponents: true`), React `19.3.0`, TypeScript `5` |
| **3D & WebGL** | Three.js `0.187.0`, `@react-three/fiber` `9.8.2`, `@react-three/drei` `10.7.9` |
| **Data Visualization & Maps** | `d3-geo` `3.1.2`, `topojson-client` `3.1.0`, `world-atlas` `2.0.2` |
| **Styling & Motion** | Tailwind CSS `4.3.3`, Framer Motion `14.14.0`, GSAP `3.15.1`, Lucide React |
| **Live F1 Data** | Public Jolpica-F1 (`api.jolpi.ca/ergast/f1`) & OpenF1 (`api.openf1.org/v1`) REST APIs |
| **Testing & CI** | Vitest `3`, ESLint `9`, GitHub Actions (`.github/workflows/ci.yml`) |

---

## Project Structure

```text
f1-guide/
├── .github/workflows/ci.yml      # Automated CI pipeline (lint, test, build)
├── docs/
│   └── screenshots/              # Verified UI screenshots used in documentation
├── public/
│   └── models/                   # 3D GLB assets (rb22, ferrari, mclaren, mercedes, sauber-audi)
├── scripts/
│   └── download-team-models.mjs  # Optional Sketchfab CLI helper (reads process.env.SKETCHFAB_TOKEN)
├── src/
│   ├── app/
│   │   ├── api/f1/route.ts       # Live F1 standings API route (public endpoints, 60s cache + refresh)
│   │   ├── teams/[id]/page.tsx   # Dynamic team dossier route
│   │   ├── globals.css           # Global theme tokens & Tailwind v4 setup
│   │   ├── layout.tsx            # Root shell (Navbar, ChaptersSidebar, ScrollProvider)
│   │   └── page.tsx              # Home page shell
│   ├── components/
│   │   ├── layout/               # Navbar, ChaptersSidebar, TeamThemeContext, HomePageShell
│   │   ├── sections/             # Hero, NewToF1, TeamDossier, CarAnatomy, Standings, Tracks, etc.
│   │   ├── three/                # R3F canvases & 3D car/wheel/tire/powertrain renderers
│   │   └── ui/                   # Modals & social icon helpers
│   ├── data/                     # Curated JSON datasets (car-parts, tracks, teams, drivers, new-to-f1, etc.)
│   ├── hooks/                    # Viewport activity hook for pausing off-screen canvases
│   ├── lib/
│   │   ├── __tests__/            # Vitest suites for f1Api caching/fallback and dataset integrity
│   │   └── ...                   # f1Api live client, rb22Loader model normalization, data loaders
│   └── types/                    # TypeScript interfaces
├── next.config.ts
├── vitest.config.ts
└── package.json
```

---

## Getting Started

### Prerequisites
- **Node.js 20+** and **npm**

### Local Development

```bash
# 1. Clone the repository
git clone https://github.com/akshaatsingh/Undercut.git
cd Undercut

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Tests, Production Build & Lint

```bash
npm run lint
npm test
npm run build
npm run start
```

### Environment Variables & Secrets
- **Running / Hosting the App**: **No `.env` file or API keys are required.** Live standings use unauthenticated public F1 endpoints.
- **Optional Model Downloader (`scripts/download-team-models.mjs`)**: All `.glb` models are already included in `public/models/`. Only if you choose to re-download Sketchfab sources via `scripts/download-team-models.mjs`, pass your own token at runtime via the `SKETCHFAB_TOKEN` environment variable — never commit `.env*` files or tokens (`.gitignore` excludes `.env*` by default).

---

## 3D Model & Data Attributions

- **Red Bull RB22 (`public/models/rb22.glb`)**: *"2026 Redbull RB22"* by **Tyler_Dave** — licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Ferrari SF-25 (`public/models/ferrari.glb`)**: *"Ferrari SF-25"* by **Abu Saif** (sourced via `jklin6632-dot/f1-aero`) — licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **McLaren MCL39 (`public/models/mclaren.glb`)**: *"F1 2025 McLaren MCL39"* chassis by **shunqi** (sourced via `KhazP/librecorsa`), enhanced with UV-mapped decals, carbon weave, wheel covers & tire sidewalls — licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Mercedes AMG W14 (`public/models/mercedes.glb`)**: *"F1 2023 Mercedes AMG W14 E Performance S1"* by **MattsActuallyUsefulModels** — licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
- **Sauber / Alfa Romeo C42 (`public/models/sauber-audi.glb`)**: *"Alfa Romeo C42"* (sourced via `markste-in/c42`) — **WTFPL**.
- **Geography & Live Timing Data**: Natural Earth vector boundaries via `world-atlas`; live Formula 1 championship tables and race results via **Jolpica-F1** and **OpenF1**.
