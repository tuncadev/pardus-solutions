# Architecture

Pardus uses the Next.js App Router with React, strict TypeScript, and Tailwind CSS. The architecture separates route composition, visual components, structured portfolio content, utilities, media, and validation so agents can work independently without duplicating shared behavior.

## Source boundaries

- `src/app/` owns routes, layouts, metadata, loading/error boundaries, and route-level data loading.
- `src/components/ui/` owns reusable visual primitives.
- `src/components/layout/` owns the application shell, navigation, and footer.
- `src/components/sections/` owns reusable page sections.
- `src/components/work/` owns work grids, project cards, case-study sections, and project-media presentation.
- `src/content/` owns structured site and project content.
- `src/lib/` owns non-visual utilities.
- `public/projects/<slug>/` owns project media.

The production asset naming and ownership contract lives in `docs/assets.md`. Review captures remain under `illustrations/` until a later approved component needs them in production.

## Rendering rules

Server Components are the default. Client Components are limited to the smallest boundary that needs state, event handlers, observers, or browser APIs. Server-loaded data should be filtered to the minimum serializable shape before crossing a client boundary.

Routes compose shared sections instead of duplicating their markup. Shared component APIs prefer composition and explicit variants over boolean prop combinations. Structured project content is never duplicated into multiple route files.

## Phase 1 shell boundary

- `src/app/layout.tsx` remains server-rendered and owns fonts plus the pre-paint palette initializer.
- `src/app/page.tsx` composes the approved homepage introduction with the otherwise empty shell.
- `src/components/layout/site-shell.tsx` owns the global framed workspace, accepts an optional compositional intro slot above the frame, and accepts future approved sections through `children`.
- `src/components/sections/homepage-intro.tsx` owns the homepage-only System Atelier introduction and places the existing functional palette switcher in the approved Concept 07 position.
- The same shell owns the canonical `PARRDUS-SOLUTIONS` header identity and exactly one palette-aware decorative watermark, so every route inherits the brand treatment without duplication.
- `src/components/ui/palette-switcher.tsx` remains the sole Phase 1 Client Component; it is composed into the server-rendered homepage introduction.
- `src/lib/palettes.ts` owns the allowlisted palette registry and persistence contract; CSS owns all color values.

## Parallel ownership

The frontend architect owns shared configuration and integration. The design-system role owns tokens and primitives. The portfolio-feature role owns route/section/content slices. QA owns tests and independent verification. Root layout, global CSS, central project data, and shared primitives have one editor at a time.
