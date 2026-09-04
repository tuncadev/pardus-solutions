# Design-system contract

The approved foundation is a direct technical fieldbook: editorial typography, structural borders, real project proof, a numbered route index, and five functional palettes. The portfolio deliberately avoids browser and operating-system simulation so prospective clients reach the work immediately.

## Approved foundation

- Display: Newsreader 500/600, including restrained italic emphasis.
- Body and UI: IBM Plex Sans 400/500/600.
- Utility and data: IBM Plex Mono 400/500, with production metadata no smaller than 12px.
- Shell: 1340px maximum, responsive gutter `clamp(1rem, 4vw, 4rem)`, square editorial surfaces, a quiet shadow, and one-pixel structural borders.
- Signature: a subtle 64px technical grid and a persistent numbered page index create a fieldbook rhythm without competing with project proof.
- Navigation: `workspace-navigation.json` centrally controls the ordered visible routes and labels in all four languages. All eight destinations remain visible in a horizontally scrollable index; the current route uses `aria-current`, an accent number, and an underline.
- Selected Work: project files appear in a navigable carousel with no more than two cards visible on desktop and one on smaller screens. The visible range and previous/next controls remain exposed without autoplay.
- Section rhythm: the route masthead, editorial content surface, and footer form one continuous bordered column. Internal sections retain their own generous spacing and clear typographic hierarchy.
- Motion: only short state feedback, the homepage story, and the Selected Work slider move. Reduced motion makes all transitions effectively instant.

## Functional palettes

The five approved swatches are functional palettes. `atelier` is the default. Palettes change semantic colors, `color-scheme`, and the static grid treatment; geometry, typography, hierarchy, media, and interaction behavior remain stable.

| ID        | Character             | Canvas    | Background | Surface   | Foreground | Accent    | Secondary |
| --------- | --------------------- | --------- | ---------- | --------- | ---------- | --------- | --------- |
| `night`   | near-black neutral    | `#070a0e` | `#0b0f14`  | `#121820` | `#f2f0eb`  | `#d8ddd9` | `#849fb0` |
| `atelier` | approved teal default | `#0c1016` | `#11161d`  | `#171e27` | `#f1efe9`  | `#92c8bf` | `#d4a84b` |
| `paper`   | cool light alternate  | `#e8ecef` | `#f4f6f7`  | `#ffffff` | `#172235`  | `#19738d` | `#8a6300` |
| `amber`   | warm terminal         | `#0d0c09` | `#15120d`  | `#1d1810` | `#f4efe5`  | `#e0b454` | `#91c3ba` |
| `slate`   | cool graphite         | `#0b1015` | `#121920`  | `#19222b` | `#eef1f2`  | `#afc0cc` | `#84b9c0` |

`src/app/globals.css` is the canonical complete token map. Tailwind exposes semantic content utilities plus the shell container, responsive gutter, section spacing, and quiet content shadow. Components must not couple themselves to a functional palette ID.

The palette switcher writes `data-palette` to the root element, persists an allowlisted ID, and initializes it before paint. Its five controls use pressed-state semantics, visible focus, non-color selected treatment, and 44px targets on larger screens. Reduced motion makes palette changes effectively instant.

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

Visual regression snapshots may begin from the approved technical fieldbook foundation after implementation approval.
