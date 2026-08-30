# Design-system contract

The approved foundation is P-001 Concept 07 — System Atelier, extended by approved P-003 R2 into the Apple Safari/Finder theme and approved P-004 R1 Direction C into the Ubuntu Yaru Paper theme. Editorial typography, structural borders, real project proof, and the five functional palettes remain intact across system styles.

## Approved foundation

- Display: Newsreader 500/600, including restrained italic emphasis.
- Body and UI: IBM Plex Sans 400/500/600.
- Utility and data: IBM Plex Mono 400/500, with production metadata no smaller than 12px.
- Shell: 1340px maximum, responsive gutter `clamp(1rem, 4vw, 4rem)`, a Safari-style outer radius and shadow, and one-pixel structural borders.
- Signature: the complete `main` is a Safari browser window; each page section is an independent Finder window with its own traffic lights, title bar, optional sidebar, content area, and status bar.
- Navigation: `workspace-navigation.json` centrally controls the ordered visible routes, icons, and labels in all four languages. The browser begins with those entries visible as horizontally scrollable tabs; the Finder menu and every system launcher mirror the same set. Apple, Ubuntu, and Windows 11 interface icons sit immediately before the palette swatches, and all three remain persistent functional choices.
- Selected Work: project files appear in a navigable carousel with no more than two cards visible on desktop and one on smaller screens. The visible range and previous/next controls remain exposed without autoplay.
- Section rhythm: independent Finder sections use a fixed 30px gap. Every page hero includes the shared desktop Finder sidebar menu; the Safari tabs remain the all-viewport navigation.
- Apple Dock: while Apple is the active interface style, a compact translucent Dock floats over the full-page Safari window with safe-area-aware bottom spacing. The Safari icon indicates the running window, restores it after minimization, and focuses it when already open. Every Finder section also has a functional yellow control; minimized sections leave the page flow and stack in Dock order as blue folder icons with compact visible titles, full tooltips, and independent restore actions. Safari and Finder windows share the reversible genie-style squeeze, skew, and slight turn. Reduced motion makes state changes effectively immediate without changing focus behavior.
- Ubuntu Yaru Paper: the implemented theme uses a warm-paper system canvas (`#F4F2F0`), aubergine structure (`#5E2750`), Ubuntu orange actions (`#E95420`), and crisp light application chrome around the existing portfolio surfaces. The maximized Firefox workspace sits beside a fixed aubergine launcher on desktop; the launcher relocates to the bottom on narrow screens. Its Firefox target and labeled workspace/minimized folder icons reuse the same focus-safe minimize/restore lifecycle as Apple. Section frames become Ubuntu Files windows with paper title bars, code-native folder marks, standard right-side controls, and terminal-like paths. Path text uses the contrast-safe darker orange `#C2410C`; canonical orange remains the selected/running indicator. Functional content palettes continue to control the surfaces inside each Files window.

## Functional palettes

The five approved swatches are functional palettes. `atelier` is the default and preserves Concept 07 exactly. Palettes change semantic colors, `color-scheme`, and the static atmospheric background; geometry, typography, hierarchy, media, and interaction behavior remain stable.

| ID        | Character             | Canvas    | Background | Surface   | Foreground | Accent    | Secondary |
| --------- | --------------------- | --------- | ---------- | --------- | ---------- | --------- | --------- |
| `night`   | near-black neutral    | `#070a0e` | `#0b0f14`  | `#121820` | `#f2f0eb`  | `#d8ddd9` | `#849fb0` |
| `atelier` | approved teal default | `#0c1016` | `#11161d`  | `#171e27` | `#f1efe9`  | `#92c8bf` | `#d4a84b` |
| `paper`   | cool light alternate  | `#e8ecef` | `#f4f6f7`  | `#ffffff` | `#172235`  | `#19738d` | `#8a6300` |
| `amber`   | warm terminal         | `#0d0c09` | `#15120d`  | `#1d1810` | `#f4efe5`  | `#e0b454` | `#91c3ba` |
| `slate`   | cool graphite         | `#0b1015` | `#121920`  | `#19222b` | `#eef1f2`  | `#afc0cc` | `#84b9c0` |

`src/app/globals.css` is the canonical complete token map. Tailwind exposes semantic content utilities plus the system-chrome, address-bar, browser/finder radius, and browser/finder shadow decisions used by the Apple shell. Components must not couple themselves to a functional palette ID or duplicate the shared chrome geometry.

The palette switcher writes `data-palette` to the root element, persists an allowlisted ID, and initializes it before paint. Its five controls use pressed-state semantics, visible focus, non-color selected treatment, and 44px targets. The separate interface-style selector communicates the operating-system chrome and does not alter or replace palette behavior. Its allowlisted Apple, Ubuntu, and Windows choice persists independently before paint. Reduced motion makes palette and interface-style changes effectively instant.

## First-visit welcome

- The welcome surface uses a fixed Midnight Pardus canvas (`#07162d`) and a translucent crop of the canonical light logo as its only atmospheric element.
- A compact Deep Panel (`#102744`) dialog keeps system choice central. Apple, Ubuntu, and Windows preserve equal geometry; logo art begins grayscale and reveals brand color on hover or keyboard focus.
- Apple, Ubuntu, and Windows 11 are actionable, persist independently of the color palette, and expose active state without relying on color alone.
- Language and palette controls remain the existing shared 44px-target components, embedded in the dialog footer. The required system choice cannot be dismissed with Escape.

## System desktop wallpapers

- Apple, Ubuntu, and Windows use the approved local desktop images in `public/assets/`; no wallpaper is hotlinked.
- Safari sits close to the viewport edge, Ubuntu retains its top-panel and adaptive launcher clearance, and Windows keeps its taskbar overlay. Each wallpaper becomes the primary visual surface when its browser is minimized.

## Brand identity

- Canonical public name: `PARRDUS-SOLUTIONS`.
- The header keeps this exact text in the DOM and pairs it with a decorative leopard crop.
- Dark palettes use the optimized light-logo source; Paper uses the optimized dark-logo source.
- One oversized decorative leopard watermark sits behind global page content at palette-specific opacity between 2.8% and 4%. It is noninteractive, motionless, absent from the accessibility tree, and hidden in forced-colors and print.

## Optional illustration workflow

Create work in the local `illustrations/` workspace only when the user explicitly requests an illustration, mockup, concept board, or visual review artifact. Each requested item receives a stable ID and progresses through `brief`, `draft`, `review`, and `approved` in `illustrations/index.json`. If implementation is later requested from that artifact, use only its approved direction. The workspace remains intentionally Git-ignored; ordinary visual/frontend tasks do not depend on it.

## Design brief output

The approved direction should define:

- audience and the portfolio's primary job;
- one memorable visual signature;
- named color tokens with exact values and contrast intent;
- display, body, and optional utility typography roles;
- spacing, grid, container, and responsive strategy;
- radius, border, shadow, surface, and image-treatment language;
- motion principles and reduced-motion alternatives;
- representative desktop and mobile wireframes.

## Token rules

Promote values into tokens when they represent a repeated design decision. Keep tokens centralized and semantic. Avoid arbitrary Tailwind values when an approved token exists. Global CSS contains tokens and application-wide behavior; component styling remains with component markup.

## Pardus Studio

- The private Studio is deliberately not another Apple, Ubuntu, or Windows simulation. It uses a restrained content-operations language: Ink `#172033`, Canvas `#EEF1F5`, Paper `#FFFFFF`, Line `#DBE0E8`, Cobalt `#2556D8`, and Success `#167451`.
- IBM Plex Sans carries interface text, IBM Plex Mono carries content-system labels, and Newsreader appears only in the login manifest. The document-ledger login panel is the single signature device; authenticated screens stay quiet and utilitarian.
- Desktop uses a 250px navigation rail and compact status bar. Mobile converts navigation to an icon row and keeps every control at least 42px high without horizontal document overflow.
- Studio motion is limited to short focus, hover, and pressed feedback, with transitions removed under reduced motion. The interface remains light-only for this milestone.

## Component rules

Build primitives only when they are used by a real section. Prefer explicit variants and composition. All interactive variants need hover, focus-visible, active, disabled, and relevant loading/error states. Do not import an external design system unless the user explicitly chooses it.

Visual regression snapshots may begin from the approved System Atelier foundation after Phase 1 receives implementation approval.
