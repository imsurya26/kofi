# KOFI — Neighborhood Coffee Bar & Micro-Roastery

An editorial, image-led coffee shop web application for **KOFI**, split into dedicated `frontend/` (React, TypeScript, Tailwind CSS, GSAP, Three.js / React Three Fiber, OGL) and `backend/` (Express, TypeScript, JSON file store) folders.

## Project Structure

```text
.
├── package.json                 # Root workspace helper scripts
├── backend/                     # Express + TypeScript REST API
│   ├── data/runtime-store.json  # Runtime persistence for orders & inquiries
│   ├── src/
│   │   ├── app.ts               # Express app factory & routes
│   │   ├── server.ts            # HTTP server entrypoint (PORT 4000)
│   │   ├── data/seed.ts         # 26 menu items across 6 categories, gallery, craft telemetry, sample shop profile
│   │   ├── routes/              # /api/menu, /api/categories, /api/shop, /api/gallery, /api/orders, /api/inquiries
│   │   ├── services/store.ts    # Atomic file-backed JSON runtime store
│   │   ├── types/kofi.ts
│   │   └── utils/validation.ts
│   └── tests/api.test.ts        # Node native test runner integration suite
└── frontend/                    # React 19 + Vite + TypeScript UI
    ├── public/images/           # Editorial coffee photography & KOFI SVG marks
    └── src/
        ├── App.tsx              # Single-page editorial composition & StaggeredMenu header
        ├── index.css            # Warm Paper (light) & Deep Espresso (dark) CSS variables + Marquee keyframes
        ├── components/
        │   ├── effects/         # FadeContent, TiltedCard, StaggeredMenu, ModelViewer + kofiCoffeeModel, FlexCarousel
        │   ├── magicui/         # Magic UI Marquee
        │   ├── ui/              # Aceternity UI CardSpotlight
        │   ├── sections/        # HeroSection, RoasteryMarquee, FeaturedSection, MenuSection, StorySection, JourneySection, VisitFooterSection
        │   ├── KOFIWordmark.tsx
        │   ├── ThemeToggle.tsx
        │   └── OrderDrawer.tsx
        ├── context/             # ThemeContext & CartContext (Pickup Order Tray)
        ├── data/fallbackData.ts # Local fallback dataset when viewing without backend running
        └── lib/api.ts           # Typed API client
```

## Running Locally

Install dependencies in both folders (if not already installed):

```bash
npm --prefix backend install
npm --prefix frontend install
```

Start the backend API server (port `4000`) and frontend Vite dev server (port `5173`, proxying `/api` to `4000`):

```bash
# Terminal 1
npm run dev:backend

# Terminal 2
npm run dev:frontend
```

## Scripts

- `npm run typecheck` — Typecheck both `backend` and `frontend`
- `npm run build` — Build both `backend` and `frontend`
- `npm run test:backend` — Run backend API integration tests

## Supplied & UI Components Used

- **`StaggeredMenu`**: Fixed editorial navigation drawer with KOFI SVG wordmark, theme toggle, pickup tray counter, Escape/outside-click close, and section links.
- **`FadeContent`**: GSAP scroll & mount reveals for the Hero and Story narrative (respecting `prefers-reduced-motion`).
- **`TiltedCard`**: Pointer-responsive 3D tilt and flip-to-recipe cards across both Signature Pours and all 26 menu items (with structured extraction/bake recipes, ingredients, and step-by-step preparation on each card back face).
- **`ModelViewer`**: Interactive Three.js / React Three Fiber viewer rendering an original procedural 3D ceramic pour-over dripper, borosilicate server, roasted beans, and brass spoon (`kofiCoffeeModel.ts`), driven cleanly by Story scroll progress with offscreen pause and WebGL fallback.
- **`FlexCarousel`**: Lazy-loaded OGL WebGL2 lens shader gallery of 6 KOFI coffee journey scenes with keyboard navigation and non-WebGL fallback.
- **Magic UI `Marquee`** & **Aceternity UI `CardSpotlight`**: Restrained single-origin ticker strip and pointer-illuminated Visit / Tasting Dispatch cards.

> **Sample Content Note**: Address, opening hours, phone, and email displayed in the storefront are fictional, editable placeholder details located in `backend/src/data/seed.ts` and `frontend/src/data/fallbackData.ts`.
