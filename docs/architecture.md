# Architecture

Pardus uses the Next.js App Router with React, strict TypeScript, and Tailwind CSS. The architecture separates route composition, visual components, structured portfolio content, utilities, media, and validation so agents can work independently without duplicating shared behavior.

## Source boundaries

- `src/app/` owns routes, layouts, metadata, loading/error boundaries, and route-level data loading.
- `src/components/ui/` owns reusable visual primitives.
- `src/components/layout/` owns the application shell, navigation, and footer.
- `src/components/sections/` owns reusable page sections.
- `src/components/work/` owns work grids, project cards, case-study sections, and project-media presentation.
- `src/content/pages/` owns one JSON file per route with route metadata and page-global copy in all four locales.
- `src/content/components/` owns one JSON file per text-bearing component with all four locales and any editable component data.
- `src/content/localization.ts` and the page/component indexes provide the typed read boundary between JSON and React.
- `src/content/projects/` remains the canonical full project-record source.
- `src/lib/` owns non-visual utilities.
- `src/i18n/` owns supported locales, locale-aware navigation, and per-request message loading.
- `public/cases/<slug>/` owns each dynamic Selected Work record and its screenshot.

The production asset naming and ownership contract lives in `docs/assets.md`. Review captures remain under `illustrations/` until a later approved component needs them in production.

## Rendering rules

Server Components are the default. Client Components are limited to the smallest boundary that needs state, event handlers, observers, or browser APIs. Server-loaded data should be filtered to the minimum serializable shape before crossing a client boundary.

Routes compose shared sections instead of duplicating their markup. Shared component APIs prefer composition and explicit variants over boolean prop combinations. Structured project content is never duplicated into multiple route files.

## Routing and language boundary

- Public routes always include one of the supported locale prefixes: `/en`, `/uk`, `/tr`, or `/uk-ru`. The `/uk-ru` route serves Russian content but correctly declares `lang="ru"`; stable path segments such as `/work`, `/capabilities`, and `/independent-work` remain language-neutral in this foundation.
- `src/proxy.ts` negotiates an unprefixed first request using the saved `NEXT_LOCALE` cookie, then the browser `Accept-Language` header, then English. The cookie persists an explicit locale choice for one year.
- `src/i18n/routing.ts` is the single source of truth for locales, the English fallback, pathnames, cookie behavior, and locale detection.
- `src/i18n/request.ts` resolves the active locale without loading a monolithic message catalog. `src/i18n/navigation.ts` provides locale-aware links and navigation helpers.
- The locale switcher shows only the three alternate languages, keeps the current portfolio pathname, and uses localized document links so the middleware persists the chosen locale while the root language and pre-paint script are replaced cleanly. Its small circular flags share the masthead with the palette controls and use 44px link targets on larger screens.
- `src/types/next-intl.d.ts` derives the locale type from the routing registry. Typed JSON loaders constrain page and component consumers, while runtime validation checks every JSON record.
- `src/app/[locale]/layout.tsx` validates the route locale, sets the document language, supplies translations to the existing client boundary, and generates localized metadata plus language alternates.
- Page metadata and page-global copy belong in `src/content/pages/<page>.json`. Localized component copy and editable component data belong in `src/content/components/<component>.json`; decorative primitives that own no content do not receive empty JSON placeholders.
- Each localized JSON record uses one `locales` object with exactly `en`, `uk`, `tr`, and `uk-ru`. `npm run i18n:validate` rejects missing/extra locales, structural drift, empty values, interpolation mismatches, broken page/component references, invalid local case-study media, duplicate page routes, and filename/ID mismatches.

## Direct portfolio shell boundary

- `src/app/[locale]/layout.tsx` remains server-rendered and owns language validation, fonts, translated metadata, and the pre-paint palette initializer. It does not introduce an application-wide client provider beyond `NextIntlClientProvider`.
- `src/app/[locale]/page.tsx`, the dedicated Projects route, and the allowlisted `src/app/[locale]/[workspacePage]/page.tsx` route compose eight portfolio pages: Who am I?, Projects, Capabilities, Approach, Independent Work, Insights, About, and Contact.
- `src/components/layout/site-shell.tsx` owns the sole `main#page-content`, the visible route masthead, the bounded editorial content surface, and the small route footer. It accepts an explicit server-provided active-page ID and one approved server-rendered section through `children`.
- `src/components/layout/portfolio-header.tsx` owns the canonical `PARRDUS-SOLUTIONS` identity, language controls, palette controls, and the numbered route index. The route index remains horizontally scrollable on narrow screens and exposes the current route with `aria-current="page"` plus a non-color underline.
- The shell intentionally contains no simulated browser, operating-system desktop, window controls, first-visit dialog, launcher, taskbar, or minimize lifecycle. The public portfolio presents its information directly and keeps client JavaScript limited to components that genuinely need browser APIs or interaction state.
- The shell owns exactly one palette-aware decorative watermark and a subtle fieldbook grid, so every route inherits the brand treatment without duplicating it.
- The numbered route index derives its ordered visible items and four-language labels from `src/content/components/workspace-navigation.json`. Page JSON files continue to own routes and page-global metadata/content; adding or removing one registry item updates the shared index.
- `src/components/sections/homepage-hero-story.tsx` is the narrow client boundary for the homepage narrative. The server-rendered hero passes only the active locale’s three text chapters and control labels; the component owns sequential previous/continue/restart state, arrow/Home/End keyboard behavior, live slide announcements, and Selected Work-aligned controls.
- The dynamically rendered Projects route composes `src/components/sections/homepage-case-studies.tsx`, which reads every published `public/cases/<slug>/case.json` at request time and passes only the active locale’s serializable case data into `case-study-slider.tsx`. That narrow Client Component implements four semantic category tabs; each tab remembers its own position, shows at most two cards on desktop and one on smaller screens, and provides keyboard tab navigation, previous/next controls, a live visible range, and reduced-motion-safe transforms.
- Capabilities, Approach, Independent Work, Insights, About, and Contact use focused React Server Components under `src/components/sections/`. Their complete four-locale copy lives in matching `src/content/components/<page>-page.json` records and is exposed through typed content loaders; client-specific architecture, metrics, and private implementation details remain outside the public content model.
- `src/content/components/homepage-case-studies.json` owns only shared Selected Work headings, controls, empty-state copy, and category labels. Each case folder independently owns ordering, category membership, screenshot metadata, localized narrative, and fact rows. `src/lib/cases/repository.ts` validates and loads those records without a hard-coded case registry.
- `src/lib/palettes.ts` owns the allowlisted palette registry, storage validation, and pre-paint persistence contract. CSS owns all palette values and global fieldbook behavior.

## Parallel ownership

The frontend architect owns shared configuration and integration. The design-system role owns tokens and primitives. The portfolio-feature role owns route/section/content slices. QA owns tests and independent verification. Root layout, global CSS, central project data, and shared primitives have one editor at a time.

## Pardus Studio boundary

- `/studio` is an independent, English-language administration surface with its own root layout. `src/proxy.ts` excludes it from public locale negotiation; public portfolio routes remain unchanged.
- `src/lib/studio-auth/` is the server-side authentication and authorization layer. Passwords use Node `scrypt`, browser cookies contain only opaque random tokens, sessions are stored server-side for 12 hours, and the role permission matrix supports `sudo`, `editor`, and `viewer`.
- Every Studio Server Action re-checks the active server-side session and required permission. The current `sudo` account can update its password from `/studio/account`; password changes revoke every existing session before creating a replacement for the active browser.
- Local user, session, and login-throttle records live under the ignored `STUDIO_DATA_DIR` (default `.data/studio`). Production deployments must map this to persistent writable storage and provide bootstrap values through environment configuration rather than tracked source.
- `src/content/components/studio.json` owns Studio interface copy in the same four-locale structural contract as public component content. The initial interface uses English while keeping a complete future localization boundary.
- `src/lib/studio-content/` is the server-only editing boundary. Its registry allowlists source records, its field model exposes localized strings without structural data, and its repository owns revision checks, backups, atomic writes, validation, and rollback. `/studio/content` lists those resources; `/studio/content/[resourceId]` provides the four-language field editor. Every save re-checks `manage_content` before touching disk.
