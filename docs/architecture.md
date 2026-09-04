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
- The locale switcher shows only the three alternate languages, keeps the current workspace pathname, and uses localized document links so the middleware persists the chosen locale while the root language and pre-paint script are replaced cleanly. Its small circular flags sit above the palette controls with 44px link targets.
- `src/types/next-intl.d.ts` derives the locale type from the routing registry. Typed JSON loaders constrain page and component consumers, while runtime validation checks every JSON record.
- `src/app/[locale]/layout.tsx` validates the route locale, sets the document language, supplies translations to the existing client boundary, and generates localized metadata plus language alternates.
- Page metadata and page-global copy belong in `src/content/pages/<page>.json`. Localized component copy and editable component data belong in `src/content/components/<component>.json`; decorative primitives that own no content do not receive empty JSON placeholders.
- Each localized JSON record uses one `locales` object with exactly `en`, `uk`, `tr`, and `uk-ru`. `npm run i18n:validate` rejects missing/extra locales, structural drift, empty values, interpolation mismatches, broken page/component references, invalid local case-study media, duplicate page routes, and filename/ID mismatches.

## Apple workspace shell boundary

- `src/app/[locale]/layout.tsx` remains server-rendered and owns language validation, fonts, translated metadata, and the independent pre-paint palette and interface-style initializers.
- `src/app/[locale]/page.tsx`, the dedicated Projects route, and the allowlisted `src/app/[locale]/[workspacePage]/page.tsx` route compose eight workspace pages: Who am I?, Projects, Capabilities, Approach, Independent Work, Insights, About, and Contact. Each route renders exactly one section window.
- `src/components/layout/site-shell.tsx` owns the sole `main#page-content`, which is also the global Safari-style browser window. It accepts an explicit server-provided active-page ID and one approved center section through `children`; every route is composed inside one shared Finder-style frame with a desktop page menu, central active content, and a responsive writing rail. The additional workspace route delegates its substantive server-rendered body to `src/components/sections/workspace-page-content.tsx`.
- `src/components/ui/apple-desktop.tsx` is the narrow client state boundary around that server-rendered shell. It owns the shared browser and section-window minimize lifecycles, focus restoration, live announcements, and one persistent launcher DOM. Every system launcher contains exactly one browser app plus the same eight canonical workspace folders; CSS presents them as the Apple Dock, Ubuntu launcher, or Windows taskbar without splitting navigation state. Page content and browser composition continue to cross the boundary as composed server-rendered children. Shared transform geometry and reduced-motion timing live in `src/lib/window-minimize-animation.ts`.
- `src/components/layout/safari-browser-chrome.tsx` composes the route-aware address, closable tab strip, brand/language row, functional interface-style selector, and palette switcher. CSS presents complete Apple, Ubuntu, and Windows 11 chrome without duplicating navigation or window state.
- First-time visits add a blocking, localized system-persona welcome layer before the workspace. `system-welcome.json` owns its four-locale copy; the client dialog composes the existing locale and palette controls and delegates Apple, Ubuntu, or Windows selection to the shared system-theme action. Versioned local-storage completion and system markers prevent repeat presentation and preserve the selected style, while the root initialization and hydration guard prevent an incorrect desktop from flashing before the saved choice is ready.
- The rendered shell hierarchy is `div.page-shell > div.apple-safari-window-stage > main#page-content.workspace-shell`, with the persistent system launcher as its fixed sibling. Apple keeps the centered full-page Safari geometry and safe-area-aware bottom Dock overlay. Ubuntu maximizes Firefox into the remaining desktop work area beside an aubergine left launcher; below 768px the launcher moves to the safe-area-aware bottom edge. Page sections retain normal document scrolling, while the workspace content owns the decorative background, watermark, and theme-presented Finder/Files windows.
- The same shell owns the canonical `PARRDUS-SOLUTIONS` header identity and exactly one palette-aware decorative watermark, so every route inherits the brand treatment without duplication.
- Workspace tabs, the in-window page menu, and every system launcher derive their ordered visible item set, icons, and four-language labels from `src/content/components/workspace-navigation.json`. Page JSON files continue to own routes and page-global metadata/content; the navigation registry references those stable page IDs, so adding or removing one registry item updates every navigation surface and the initial open-tab state together.
- `src/components/layout/workspace-tabs.tsx` is the narrow client tab-list boundary that renders the open subset of locale-aware registry entries as horizontally scrollable browser tabs at every viewport width. Closing is ephemeral, semantic `aria-current` remains stable, and any system launcher folder restores the corresponding tab from the canonical navigation registry.
- `src/components/sections/homepage-hero-story.tsx` is the narrow client boundary for the homepage narrative. The server-rendered hero passes only the active locale’s three text chapters and control labels; the component owns sequential previous/continue/restart state, arrow/Home/End keyboard behavior, live slide announcements, and Selected Work-aligned controls.
- `src/components/ui/finder-window.tsx` is the shared composition primitive for independently framed sections. It owns stable window identity plus explicit sidebar, toolbar, content, and footer slots rather than section-specific duplication. Apple presents centered Finder titles and traffic-light controls; Ubuntu presents left-aligned folder/title/path identity and right-side Yaru controls. Minimized section wrappers leave page flow after animation and return to their original position when restored from the matching Dock or launcher folder.
- The dynamically rendered Projects route composes `src/components/sections/homepage-case-studies.tsx`, which reads every published `public/cases/<slug>/case.json` at request time and passes only the active locale’s serializable case data into `case-study-slider.tsx`. That narrow Client Component implements four semantic category tabs; each tab remembers its own position, shows at most two cards on desktop and one on smaller screens, and provides keyboard tab navigation, previous/next controls, a live visible range, and reduced-motion-safe transforms.
- Capabilities, Approach, Independent Work, Insights, About, and Contact use focused React Server Components under `src/components/sections/`. Their complete four-locale copy lives in matching `src/content/components/<page>-page.json` records and is exposed through typed content loaders; client-specific architecture, metrics, and private implementation details remain outside the public content model.
- `src/content/components/homepage-case-studies.json` owns only shared Selected Work headings, controls, empty-state copy, and category labels. Each case folder independently owns ordering, category membership, screenshot metadata, localized narrative, and fact rows. `src/lib/cases/repository.ts` validates and loads those records without a hard-coded case registry.
- `src/lib/palettes.ts` owns the allowlisted palette registry and persistence contract. `src/lib/system-themes.ts` independently owns available system styles, storage validation, the root `data-system-theme` contract, and pre-paint initialization. CSS owns all palette and system-style color values.

## Parallel ownership

The frontend architect owns shared configuration and integration. The design-system role owns tokens and primitives. The portfolio-feature role owns route/section/content slices. QA owns tests and independent verification. Root layout, global CSS, central project data, and shared primitives have one editor at a time.

## Pardus Studio boundary

- `/studio` is an independent, English-language administration surface with its own root layout. `src/proxy.ts` excludes it from public locale negotiation; public portfolio routes remain unchanged.
- `src/lib/studio-auth/` is the server-side authentication and authorization layer. Passwords use Node `scrypt`, browser cookies contain only opaque random tokens, sessions are stored server-side for 12 hours, and the role permission matrix supports `sudo`, `editor`, and `viewer`.
- Every Studio Server Action re-checks the active server-side session and required permission. The current `sudo` account can update its password from `/studio/account`; password changes revoke every existing session before creating a replacement for the active browser.
- Local user, session, and login-throttle records live under the ignored `STUDIO_DATA_DIR` (default `.data/studio`). Production deployments must map this to persistent writable storage and provide bootstrap values through environment configuration rather than tracked source.
- `src/content/components/studio.json` owns Studio interface copy in the same four-locale structural contract as public component content. The initial interface uses English while keeping a complete future localization boundary.
- `src/lib/studio-content/` is the server-only editing boundary. Its registry allowlists source records, its field model exposes localized strings without structural data, and its repository owns revision checks, backups, atomic writes, validation, and rollback. `/studio/content` lists those resources; `/studio/content/[resourceId]` provides the four-language field editor. Every save re-checks `manage_content` before touching disk.
