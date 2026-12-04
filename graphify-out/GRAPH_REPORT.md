# Graph Report - scet_mapp  (2026-12-04)

## Corpus Check
- 184 files · ~78,202 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: .example 2, (none) 2, .css 2)

## Summary
- 451 nodes · 950 edges · 24 communities (15 shown, 9 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 33 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Root App UI & QR Admin
- Duplicate App UI & Routing
- Root Package Dependencies
- Duplicate Package Dependencies
- Duplicate QR & Graph Core
- Architecture & Product Specs
- Working Agreement & Docs
- Live Server & Browser Tests
- Duplicate TypeScript Config
- Root TypeScript Config
- Next.js Layout & Config
- ESLint Configuration
- QR URL Resolution & Validation
- Core UI Components Spec
- QR Signage & Regression Tests
- Mobile UX & Camera Activation
- QR Verification URL Contract
- Permanent QR Payload Rules
- SCET Design System Tokens
- SCET Design System Concept
- DestinationSearch ARIA Combobox

## God Nodes (most connected - your core abstractions)
1. `runAllTests()` - 20 edges
2. `runAllTests()` - 20 edges
3. `getNode()` - 17 edges
4. `getAppBaseUrl()` - 17 edges
5. `getNode()` - 17 edges
6. `getAppBaseUrl()` - 17 edges
7. `normalizeBaseUrl()` - 15 edges
8. `normalizeBaseUrl()` - 15 edges
9. `compilerOptions` - 15 edges
10. `compilerOptions` - 15 edges

## Surprising Connections (you probably didn't know these)
- `CampusPath Project Goal` --references--> `Phone-First UX Principles`  [EXTRACTED]
  AGENTS.md → docs/FRONTEND_GUIDELINES.md
- `CampusPath Project Goal` --references--> `Phased Rollout Plan (Phases 0-6)`  [EXTRACTED]
  AGENTS.md → docs/IMPLEMENTATION_PLAN.md
- `Data and Security Policy` --conceptually_related_to--> `QR and API Validation Contract`  [INFERRED]
  AGENTS.md → docs/DB_BACKEND.md
- `SCET Campus Design System (app/globals.css)` --implements--> `Semantic Color & Visual System`  [INFERRED]
  PROGRESS.md → docs/FRONTEND_GUIDELINES.md
- `Floor Map Rendering Behavior` --conceptually_related_to--> `FloorMap Component`  [INFERRED]
  docs/FRONTEND_GUIDELINES.md → PROGRESS.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **CampusPath Core Documentation Specification** — agents_campuspath, docs_prd_campuspath, docs_app_flow_navigation_flow, docs_tech_stack_nextjs_prototype, docs_db_backend_core_entities, docs_frontend_guidelines_ux_principles, docs_implementation_plan_phases [EXTRACTED 1.00]
- **Production QR URL Resolution & Signage Pipeline** — progress_getappbaseurl, progress_normalizebaseurl, progress_islocalorprivateurl, progress_admin_qr_page, progress_cli_qr_scripts, progress_vercel_deployment [INFERRED 0.85]
- **CampusPath Navigation & Verification UI** — progress_home_page, progress_destination_search, progress_floor_map, progress_directions_panel, progress_verify_page [INFERRED 0.95]
- **CampusPath QR-Assisted Navigation Architecture** — scet_map_docs_prd_campuspath, scet_map_docs_app_flow_url_contract, scet_map_docs_prd_dijkstra_routing, scet_map_progress_floor_map, scet_map_progress_destination_verification [EXTRACTED 1.00]
- **CampusPath Core Documentation Suite** — scet_map_agents_doc, scet_map_docs_prd_doc, scet_map_docs_app_flow_doc, scet_map_docs_tech_stack_doc, scet_map_docs_db_backend_doc, scet_map_docs_frontend_guidelines_doc, scet_map_docs_implementation_plan_doc, scet_map_progress_doc [EXTRACTED 1.00]

## Communities (24 total, 9 thin omitted)

### Community 0 - "Root App UI & QR Admin"
Cohesion: 0.07
Nodes (69): QrManagementPage(), DestinationSearch(), DestinationSearchProps, DirectionsPanel(), DirectionsPanelProps, FloorMap(), FloorMapProps, FloorSelector() (+61 more)

### Community 1 - "Duplicate App UI & Routing"
Cohesion: 0.09
Nodes (43): DestinationSearch(), DestinationSearchProps, DirectionsPanel(), DirectionsPanelProps, FloorMap(), FloorMapProps, FloorSelector(), FloorSelectorProps (+35 more)

### Community 2 - "Root Package Dependencies"
Cohesion: 0.06
Nodes (45): dependencies, html5-qrcode@^2.3.8, jsqr@^1.4.0, next@^15.5.0, pngjs@^7.0.0, qrcode@^1.5.4, react@^19.1.0, react-dom@^19.1.0 (+37 more)

### Community 3 - "Duplicate Package Dependencies"
Cohesion: 0.06
Nodes (45): dependencies, html5-qrcode@^2.3.8, jsqr@^1.4.0, next@^15.5.0, pngjs@^7.0.0, qrcode@^1.5.4, react@^19.1.0, react-dom@^19.1.0 (+37 more)

### Community 4 - "Duplicate QR & Graph Core"
Cohesion: 0.20
Nodes (24): QrManagementPage(), edgeBetween(), getRouteDistance(), nodes, buildQrSignageUrl(), buildCampusSignageDirectory(), categorizeNode(), CheckpointCategory (+16 more)

### Community 5 - "Architecture & Product Specs"
Cohesion: 0.07
Nodes (19): CampusPath Project Goal, Main Navigation Flow, Screens and UI States, Core Database Entities (floors, nodes, edges, places, arrival_events), Supabase Setup and RLS, MVP Definition of Done, Phased Rollout Plan (Phases 0-6), CampusPath Product Requirements (PRD) (+11 more)

### Community 6 - "Working Agreement & Docs"
Cohesion: 0.09
Nodes (18): AGENTS.md Working Agreement, APP_FLOW.md Navigation Flow, CampusPath Core Database Entities, DB_BACKEND.md Schema & Rules, FRONTEND_GUIDELINES.md UX Spec, IMPLEMENTATION_PLAN.md Phased Roadmap, CampusPath MVP Definition of Done, CampusPath Indoor Navigation Product (+10 more)

### Community 7 - "Live Server & Browser Tests"
Cohesion: 0.18
Nodes (12): probe(), runBrowserFlowTests(), sleep(), main(), probe(), sleep(), probe(), runBrowserFlowTests() (+4 more)

### Community 8 - "Duplicate TypeScript Config"
Cohesion: 0.11
Nodes (17): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+9 more)

### Community 9 - "Root TypeScript Config"
Cohesion: 0.11
Nodes (17): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+9 more)

### Community 10 - "Next.js Layout & Config"
Cohesion: 0.13
Nodes (6): metadata, viewport, nextConfig, metadata, viewport, nextConfig

### Community 11 - "ESLint Configuration"
Cohesion: 0.18
Nodes (8): compat, __dirname, eslintConfig, __filename, compat, __dirname, eslintConfig, __filename

### Community 12 - "QR URL Resolution & Validation"
Cohesion: 0.29
Nodes (4): Admin QR Signage Suite (app/admin/qr/page.tsx), CLI QR Generation Scripts, getAppBaseUrl(), Vercel Production QR Deployment

### Community 13 - "Core UI Components Spec"
Cohesion: 0.50
Nodes (5): Floor Map Rendering Behavior, DestinationSearch Component, DirectionsPanel Component, FloorMap Component, Home / Entrance Page (app/page.tsx)

### Community 14 - "QR Signage & Regression Tests"
Cohesion: 0.40
Nodes (3): Live Admin QR Signage Suite, Automated Regression Test Suite (101 Tests), Vercel Production QR Deployment

## Knowledge Gaps
- **25 isolated node(s):** `Admin QR Signage Suite (app/admin/qr/page.tsx)`, `SCET Campus Design System (app/globals.css)`, `DestinationSearch Component`, `Destination QR Verification (app/verify/page.tsx & Scanner)`, `jsqr Decoder` (+20 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 138 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `decodeQrFromPngBuffer()` connect `Duplicate QR & Graph Core` to `Root App UI & QR Admin`?**
  _High betweenness centrality (0.004) - this node is a cross-community bridge._
- **What connects `Admin QR Signage Suite (app/admin/qr/page.tsx)`, `SCET Campus Design System (app/globals.css)`, `DestinationSearch Component` to the rest of the system?**
  _25 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Root App UI & QR Admin` be split into smaller, more focused modules?**
  _Cohesion score 0.06795707973911214 - nodes in this community are weakly interconnected._
- **Should `Duplicate App UI & Routing` be split into smaller, more focused modules?**
  _Cohesion score 0.09409701928696669 - nodes in this community are weakly interconnected._
- **Should `Root Package Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05990338164251208 - nodes in this community are weakly interconnected._
- **Should `Duplicate Package Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05990338164251208 - nodes in this community are weakly interconnected._
- **Should `Architecture & Product Specs` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._