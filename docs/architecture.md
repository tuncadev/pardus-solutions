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
- `src/i18n/` owns supported locales, locale-aware navigation, and per-request message loading.
- `messages/` owns one ICU-compatible JSON catalog per supported locale.
- `public/projects/<slug>/` owns project media.

The production asset naming and ownership contract lives in `docs/assets.md`. Review captures remain under `illustrations/` until a later approved component needs them in production.

## Rendering rules

Server Components are the default. Client Components are limited to the smallest boundary that needs state, event handlers, observers, or browser APIs. Server-loaded data should be filtered to the minimum serializable shape before crossing a client boundary.

Routes compose shared sections instead of duplicating their markup. Shared component APIs prefer composition and explicit variants over boolean prop combinations. Structured project content is never duplicated into multiple route files.

## Routing and language boundary

- Public routes always include one of the supported locale prefixes: `/en`, `/uk`, `/tr`, or `/uk-ru`. The `/uk-ru` route serves Russian content but correctly declares `lang="ru"`; stable path segments such as `/work` and `/notes` remain language-neutral in this foundation.
- `src/proxy.ts` negotiates an unprefixed first request using the saved `NEXT_LOCALE` cookie, then the browser `Accept-Language` header, then English. The cookie persists an explicit locale choice for one year.
- `src/i18n/routing.ts` is the single source of truth for locales, the English fallback, pathnames, cookie behavior, and locale detection.
- `src/i18n/request.ts` loads only the catalog selected for the current request. `src/i18n/navigation.ts` provides locale-aware links and navigation helpers.
- The locale switcher shows only the three alternate languages, keeps the current workspace pathname, and uses localized document links so the middleware persists the chosen locale while the root language and pre-paint script are replaced cleanly. Its small circular flags sit above the palette controls with 44px link targets.
- `src/types/next-intl.d.ts` derives locale and message-key types from the routing registry and English catalog, so unsupported locales and misspelled translation keys fail TypeScript checks.
- `src/app/[locale]/layout.tsx` validates the route locale, sets the document language, supplies translations to the existing client boundary, and generates localized metadata plus language alternates.
- Interface copy belongs in `messages/<locale>.json` and uses ICU message syntax. Structural configuration and non-translatable identifiers remain in `src/content/site.ts`.
- `npm run i18n:validate` rejects missing, extra, empty, or interpolation-incompatible translations before build and is part of `quality:static`.

## Phase 1 shell boundary

- `src/app/[locale]/layout.tsx` remains server-rendered and owns language validation, fonts, translated metadata, and the pre-paint palette initializer.
- `src/app/[locale]/page.tsx`, the dedicated Work and Notes routes, and the allowlisted `src/app/[locale]/[workspacePage]/page.tsx` route compose eight workspace pages. About, Ideas, Blog, Contact, and Playground share the dynamic route because they currently retain empty framed bodies until their sections are separately scoped.
- `src/components/layout/site-shell.tsx` owns the global framed workspace, accepts an explicit server-provided active-page ID, composes the matching route introduction above the frame, and accepts future approved sections through `children`.
- `src/components/sections/workspace-intro.tsx` owns the shared approved Concept 07 introduction, selects real kicker, title, and description content for the current route, and keeps the functional palette switcher in the same position on every page.
- The rendered shell hierarchy is `div.page-shell > header.page-intro + main#page-content`. The sole `main` wraps `section.workspace-shell`; its nested `header.workspace-header` owns the tabs and brand row, while `div.workspace-content` owns the decorative workspace background, watermark, and page-specific children.
- The same shell owns the canonical `PARRDUS-SOLUTIONS` header identity and exactly one palette-aware decorative watermark, so every route inherits the brand treatment without duplication.
- Workspace tabs are semantic locale-aware links registered in `src/content/site.ts`. The five additional tabs map `about.tsx`, `ideas.md`, `blog.md`, `contact.tsx`, and `playground.tsx` to matching locale-aware routes.
- `src/components/layout/workspace-tabs.tsx` keeps the semantic `aria-current` route stable while sweeping the existing active colors across every tab from left to right in roughly half a second, then resting for eight seconds. Workspace menu labels and the small downward marker share one semantic menu token: Night, Atelier, Amber, and Slate always resolve it to Atelier yellow `#d4a84b`, while Paper resolves it to its blue `accent`. Reduced-motion users receive the stable marker without the automatic sweep. `src/components/ui/palette-switcher.tsx` remains the other narrow Client Component.
- `src/components/sections/homepage-case-studies.tsx` server-loads the localized Concept 8 case-study index and passes only serializable category, case, and control data into `case-study-slider.tsx`. That narrow Client Component implements four semantic category tabs; each tab owns and remembers an independent one-case-per-slide carousel position, with keyboard tab navigation, explicit previous/next controls, live position status, and reduced-motion-safe transforms.
- `src/components/layout/workspace-tabs.tsx` presents the workspace routes as animated file tabs from the `md` breakpoint upward. Below `md`, it replaces the tab strip with an accessible hamburger disclosure containing the same locale-aware routes; the mobile menu closes after navigation or Escape, returns focus on Escape, and does not run the desktop attention sweep.
- `src/content/homepage-case-studies.ts` owns stable teaser IDs, category membership, and project-media references. The supplied Concept 8 captures are production-owned under `public/projects/<slug>/`; localized teaser narratives remain in the four message catalogs while full project records continue to use the canonical project-content model.
- `src/lib/palettes.ts` owns the allowlisted palette registry and persistence contract; CSS owns all color values.

## Parallel ownership

The frontend architect owns shared configuration and integration. The design-system role owns tokens and primitives. The portfolio-feature role owns route/section/content slices. QA owns tests and independent verification. Root layout, global CSS, central project data, and shared primitives have one editor at a time.
