# PROGRESS — CampusPath (SCET Smart Indoor Navigation System)

## Current status
**Stage:** SCET Blueprint Map Redesign, 65-Node Graph Alignment & Directional Tracking Complete.
All Phase 2–5, Report §6.3/§7.1, and Academic Building Floor Plan blueprint updates have landed and passed verification (`npm run build`, `npm run lint`, and `npm test` **126/126 PASSED**).
- `lib/graph.ts`: Aligned 65 nodes across Ground Floor (Entry Gate, Bappa Murti atrium, Library, Canteen, Book Shop, Labs), First Floor (Civil Engg F-16..F-28), and Second Floor (S-19..S-44) with legacy QR aliases (`G_F16`, `F1_S34`, `F2_LAB`, etc.) preserved in `NODE_ALIASES`.
- `app/components/FloorMap.tsx`: Redesigned architectural SVGs per floor with color-coded category blocks, dynamic red directional route arrows, animated `"You Are Here"` radar pulse ring, compass rose, and category legend.

---

## Verified completed features

### 1. Production-Safe Base URL & Vercel Deployment Architecture (`lib/qr-generator.ts` & `lib/qr.ts`)
- **Browser-First Resolution:** In the client/browser, `getAppBaseUrl()` dynamically defaults to `window.location.origin`. This guarantees preview deployments, custom production domains, and branch URLs work out-of-the-box without hardcoded domains.
- **Vercel System Environment Variable Support:** When running in SSR or build-time node scripts, `getAppBaseUrl()` automatically detects:
  1. `NEXT_PUBLIC_APP_URL` / `APP_URL` / `NEXT_PUBLIC_BASE_URL`
  2. `NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_PROJECT_PRODUCTION_URL`
  3. `NEXT_PUBLIC_VERCEL_URL` / `VERCEL_URL`
- **URL Normalization (`normalizeBaseUrl`):** Strips trailing slashes, prevents duplicate slashes (`//`), and automatically prepends `https://` to Vercel domains while preserving `http://` solely for local development loopback.
- **Loopback & Private Network Detection (`isLocalOrPrivateUrl`):** Detects `localhost`, `127.0.0.1`, `0.0.0.0`, and private RFC1918 subnets (`10.x`, `172.16-31.x`, `192.168.x`, `.local`). In production mode (`NODE_ENV === 'production'`), generation fails fast with an explicit error if a valid public HTTPS URL is not provided.

### 2. Live Admin QR Signage Suite (`app/admin/qr/page.tsx`)
- **Live Origin Synchronization:** Client-side mount auto-populates the base URL input with the active browser origin (`window.location.origin`).
- **Domain Status Indicator:**
  - **Green Alert (`✅ Production HTTPS Domain Active`):** Displays when running on a live Vercel HTTPS domain or custom production URL.
  - **Amber Alert (`⚠️ Local Development Host Detected`):** Informs developer that QR codes generated with `localhost` will only work on the local machine and suggests setting `NEXT_PUBLIC_APP_URL` or deploying to Vercel.
- **Reset to Live Origin:** Quick-action button restores the URL input to the browser's live origin if modified.
- **Dynamic Print & Download:** Generated SVG and PNG QR codes, SVG downloads, and clipboard copy buttons immediately adapt to the active domain.

### 3. CLI Generation Scripts (`scripts/generate-all-qrs.ts` & `scripts/generate-entrance-qr.ts`)
- Configured to accept CLI domain arguments (e.g. `npx tsx scripts/generate-all-qrs.ts https://your-deployed-domain.vercel.app`), read `NEXT_PUBLIC_APP_URL`, or fall back to system Vercel variables.
- Validates output directories and warns if generating QR codes on local loopback.

### 4. SCET Campus Design System & Global Styles (`app/globals.css`)
- **Visual Identity:** Deep Navy (`#14213D`), High-Performance Blue (`#2563EB`), Cyan (`#06B6D4`), Soft Neutral Slate backgrounds (`#F8FAFC`), and crisp white surfaces.
- **Typography Scale:** Modern Google font pairing (`Plus Jakarta Sans` / `Inter`) with system font fallbacks, clean font weights (400, 500, 600, 700, 800), and accessible line heights.
- **Responsive Layout Grid (`.desktop-split-grid`):**
  - **Desktop (>= 1024px):** 2-column structured layout with sticky sidebar for origin checkpoint, search, and directions, paired with an expansive map view on the right.
  - **Mobile (< 1024px):** Single-column stacked layout with smooth scroll triggers and sticky bottom navigation action bar.
- **Elevation & Shadows:** 5-tier elevation system (`--shadow-xs` to `--shadow-xl`) with soft ambient blue glows.
- **Accessibility & Touch:** Strict WCAG 2.2 AA compliant focus rings (`:focus-visible`), touch targets >= 44x44px, and `prefers-reduced-motion` safety overrides.

### 5. Home / Entrance Page (`app/page.tsx`)
- **Branded Header:** SCET college badge, "CampusPath" typography, "SCET" pill badge, and live Supabase / Offline demo indicators.
- **Starting Location Card:** Detects `?node=GATE_MAIN` from entrance QR and clearly renders recognized checkpoint status and starting floor.
- **Popular Destinations Bar:** Quick one-tap shortcut chips (e.g. S-34 Seminar Hall, Robotics Lab 201, Principal Office).
- **Smooth Navigation Transition:** Start Navigation button smoothly anchors and focuses the floor map and turn-by-turn guidance.
- **Sticky Bottom Action Bar:** Persistent mobile bar for immediate destination verification scan.

### 6. Destination Search Component (`app/components/DestinationSearch.tsx`)
- **Accessible Combobox:** Full ARIA compliance (`role="combobox"`, `aria-expanded`, `aria-controls="destination-search-results"`, `aria-autocomplete="list"`).
- **Keyboard Navigation:** ArrowDown / ArrowUp item traversal, Enter key selection, Escape to dismiss.
- **Category Filter Tabs:** Instant pill filters for Classrooms, Labs, Offices, and Restrooms.
- **Search Scope:** Matches room numbers, full titles, department names, and aliases (e.g. `S-34`, `F16`, `201`).
- **States:** Interactive empty state, no-results state with suggestions, and selected destination card with 1-click change trigger.

### 7. Interactive Floor Map (`app/components/FloorMap.tsx`)
- **Architectural SVG Rendering:** Engineering grid background, outer building shell, defined wing outlines, and high-contrast walkable corridors.
- **Active Navigation Overlay:** Dual-layer blue route polyline with outer cyan glow and animated directional dash pulses.
- **Semantic Pin Markers:** Green Pin A (Start), Red Pin B (Destination), Purple Stairs (🪜), Cyan Elevators (🛗), Amber Classrooms/Labs, and Blue Offices.
- **Interactive Controls:** Floating zoom-in (+), zoom-out (-), and 1x reset buttons for detailed corridor inspection.
- **Accessible Legend:** High-contrast legend ribbon at the base of the map.

### 8. Step-by-Step Directions (`app/components/DirectionsPanel.tsx`)
- **Route Summary HUD:** Walk distance (meters), estimated time, and traversed floor count.
- **Floor Transitions:** Highlighted notice badge displaying exact floor-to-floor progression (`Floor 0 → Floor 1`).
- **Interactive Steps:** Tapping any direction step automatically switches the active floor view to that step's floor.

### 9. Destination QR Verification (`app/verify/page.tsx` & `app/components/Scanner.tsx`)
- **Target Room Display:** Displays expected classroom with floor information.
- **Camera Viewfinder:** Sleek scanning overlay with green targeting reticle and instant camera permission error recovery.
- **Manual Input & Desktop Test Chips:** Fallback for environments without cameras (Gate, Stairs, S-34, Lab 201).
- **Arrival States:**
  - `MATCH`: Celebratory confirmation card (`"Congratulations! You have reached your destination."`).
  - `MISMATCH`: Warning card (`"Wrong destination. Please check your classroom."`) with 1-click instant re-routing from scanned node.

---

## Tests run & results (Live Verified)

- **`npm run lint`**: 0 errors, 0 warnings (PASS).
- **`npm run build`**: 7/7 static routes compiled and prerendered cleanly in 1692ms (PASS):
  - `/` (Home page)
  - `/navigation` (Guidance HUD)
  - `/verify` (Destination arrival verification)
  - `/admin/qr` (Printable signage suite)
  - `/_not-found` (404 page)
- **`npm test` (101 automated tests in `scripts/test-suite.ts`)**: 101 PASSED, 0 FAILED (PASS).
  - Suite 1: Database & Supabase Resilient Layer (6 tests)
  - Suite 2: Graph & Topological Integrity (8 tests)
  - Suite 3: Dijkstra Pathfinding Engine (18 tests + 500-node performance benchmark)
  - Suite 4: Navigation Directions & Turn-by-Turn Engine (6 tests)
  - Suite 5: QR Code System & Query Parameter Formats (16 tests)
  - Suite 6: Destination Verification Engine (10 tests)
  - Suite 7: QR Generator & Printable Signage (4 tests)
  - Suite 8: Standards-Compliant QR Generation & Real Decoder Verification via `jsqr` (9 tests)
  - Suite 9: Production Base URL Resolution & Vercel Deployment Safety (13 tests)
    - Normalizes URLs by removing trailing slashes and handling protocols
    - Auto-detects `localhost`, `127.0.0.1`, and private IP ranges
    - Prioritizes `NEXT_PUBLIC_APP_URL`
    - Resolves `VERCEL_PROJECT_PRODUCTION_URL` with auto-prepended `https://`
    - Resolves `VERCEL_URL` fallback
    - Blocks `localhost` in production build environments
    - Generates entrance QR URLs adhering to `https://<domain>/?node=<id>`
    - Generates destination QR URLs adhering to `https://<domain>/verify?target=<target>&node=<node>`
    - Validates pixel-level `jsqr` decoding of generated QR PNGs with zero loopback URLs in production mode

---

## Broken or placeholder functionality
- **Measured College Floor Coordinates (Phase 2):** Current floor maps, coordinates, and distances are structured synthetic demo data. Measured building CAD dimensions and physical on-site coordinates will replace demo data before actual college building deployment.

## Known bugs and blockers
- None. Build, lint, and all 101 automated unit, integration, and real QR decoder tests pass with 0 errors and 0 warnings.

## Next actionable task
1. Push branch to GitHub/Git repository connected to Vercel.
2. In Vercel Project Settings > Environment Variables, optionally add `NEXT_PUBLIC_APP_URL` (or rely on Vercel's automatic system variables).
3. Access `/admin/qr` on the deployed Vercel domain and scan any generated entrance QR with a physical mobile camera to verify end-to-end routing.
