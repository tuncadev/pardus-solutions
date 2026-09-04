# Design-system contract

The approved foundation is System Atelier: a multi-system folder workspace without a simulated web browser. Editorial typography, structural borders, real project proof, and the five functional palettes remain intact across Apple, Ubuntu, and Windows folder styles.

## Approved foundation

- Display: Newsreader 500/600, including restrained italic emphasis.
- Body and UI: IBM Plex Sans 400/500/600.
- Utility and data: IBM Plex Mono 400/500, with production metadata no smaller than 12px.
- Shell: 1340px maximum, responsive gutter `clamp(1rem, 4vw, 4rem)`, a compact translucent workspace toolbar, and one-pixel structural borders.
- Signature: each route opens as a Finder, Ubuntu Files, or Windows Explorer folder window with its own controls, title bar, sidebar, content area, and status bar. No browser chrome, address bar, tabs, or browser application icon is rendered.
- Navigation: `workspace-navigation.json` centrally controls the ordered visible routes, icons, and labels in all four languages. The folder sidebar and every system launcher mirror the same set. Apple, Ubuntu, and Windows 11 interface icons sit immediately before the palette swatches, and all three remain persistent functional choices.
- Selected Work: project files appear in a navigable carousel with no more than two cards visible on desktop and one on smaller screens. The visible range and previous/next controls remain exposed without autoplay.
- Section rhythm: the workspace toolbar and active folder window use a compact 12px desktop gap. Every route includes the shared folder sidebar on wide screens; launcher folders remain available across viewports.
- Maximized folders: every system window exposes a real maximize/restore control. Maximizing attaches the workspace toolbar to the viewport at `top: 0` and `left: 0`, removes its corner radius, hides the launcher chrome, and makes the active folder fill all remaining width and height directly below the toolbar with square corners. The folder body becomes the scroll container so controls and status remain available. Opening another folder from the in-window sidebar preserves this workspace-size mode until the user restores, minimizes, or closes the active window.
- Apple Dock: a compact translucent Dock floats over the desktop with safe-area-aware bottom spacing. A persistent Spotlight-style magnifying-glass control opens the complete folder menu directly above its trigger. Every Finder window has functional red close and yellow minimize controls: close removes its open-folder shortcut until it is reopened from the workspace menu, while minimize keeps a separate restorable folder item. The reversible genie-style animation respects reduced motion and preserves focus.
- Ubuntu Yaru Paper: the implemented theme uses a warm-paper system canvas (`#F4F2F0`), aubergine structure (`#5E2750`), Ubuntu orange actions (`#E95420`), and crisp light folder chrome around the portfolio surfaces. Desktop uses a narrow, dark translucent Ubuntu Dock with compact labeled folder shortcuts grouped at the top and a circular Ubuntu Applications control pinned to the bottom; the launcher relocates horizontally on narrow screens. Applications reopens closed folders, while open and minimized-folder icons reuse the same focus-safe lifecycle as Apple. Section frames become Ubuntu Files windows with paper title bars, code-native folder marks, standard right-side controls, and terminal-like paths. Path text uses the contrast-safe darker orange `#C2410C`; canonical orange remains the selected indicator. Functional content palettes continue to control the surfaces inside each Files window.

## Functional palettes

The five approved swatches are functional palettes. `atelier` is the default and preserves Concept 07 exactly. Palettes change semantic colors, `color-scheme`, and the static atmospheric background; geometry, typography, hierarchy, media, and interaction behavior remain stable.

| ID        | Character             | Canvas    | Background | Surface   | Foreground | Accent    | Secondary |
| --------- | --------------------- | --------- | ---------- | --------- | ---------- | --------- | --------- |
| `night`   | near-black neutral    | `#070a0e` | `#0b0f14`  | `#121820` | `#f2f0eb`  | `#d8ddd9` | `#849fb0` |
| `atelier` | approved teal default | `#0c1016` | `#11161d`  | `#171e27` | `#f1efe9`  | `#92c8bf` | `#d4a84b` |
| `paper`   | cool light alternate  | `#e8ecef` | `#f4f6f7`  | `#ffffff` | `#172235`  | `#19738d` | `#8a6300` |
| `amber`   | warm terminal         | `#0d0c09` | `#15120d`  | `#1d1810` | `#f4efe5`  | `#e0b454` | `#91c3ba` |
| `slate`   | cool graphite         | `#0b1015` | `#121920`  | `#19222b` | `#eef1f2`  | `#afc0cc` | `#84b9c0` |

`src/app/globals.css` is the canonical complete token map. Tailwind exposes semantic content utilities plus the system-chrome, folder-window radius, and folder-window shadow decisions used by the desktop shell. Components must not couple themselves to a functional palette ID or duplicate the shared window geometry.

The palette switcher writes `data-palette` to the root element, persists an allowlisted ID, and initializes it before paint. Its five controls use pressed-state semantics, visible focus, non-color selected treatment, and 44px targets. The separate interface-style selector communicates the operating-system chrome and does not alter or replace palette behavior. Its allowlisted Apple, Ubuntu, and Windows choice persists independently before paint. Reduced motion makes palette and interface-style changes effectively instant.

## First-visit welcome

- The welcome surface uses a fixed Midnight Pardus canvas (`#07162d`) and a translucent crop of the canonical light logo as its only atmospheric element.
- A compact Deep Panel (`#102744`) dialog keeps system choice central. Apple, Ubuntu, and Windows preserve equal geometry; logo art begins grayscale and reveals brand color on hover or keyboard focus.
- Apple, Ubuntu, and Windows 11 are actionable, persist independently of the color palette, and expose active state without relying on color alone.
- Language and palette controls remain the existing shared 44px-target components, embedded in the dialog footer. The required system choice cannot be dismissed with Escape.

## System desktop wallpapers

- Apple, Ubuntu, and Windows use the approved local desktop images in `public/assets/`; no wallpaper is hotlinked.
- The workspace toolbar and folder window sit directly on the wallpaper. Ubuntu retains its top-panel and adaptive launcher clearance, Windows keeps its taskbar overlay, and Apple keeps its bottom Dock.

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
