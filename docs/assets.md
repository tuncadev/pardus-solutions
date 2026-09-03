# Asset contract

Pardus keeps production assets local, attributable, and organized by ownership. Empty asset folders are not created in advance; each directory begins when its first approved production file exists.

## Paths

- `public/cases/<slug>/` — one dynamic Selected Work `case.json` plus its screenshot and any future case-owned media.
- `public/brand/parrdus-solutions/` — approved global identity assets. `logo-light.webp` is selected by dark palettes and `logo-dark.webp` by the light Paper palette; both are optimized local derivatives of the supplied review files.
- `public/ui/` — rare global interface assets that cannot be expressed accessibly in HTML, CSS, or a focused React component.
- `src/app/` — fonts loaded through `next/font`; font files are self-hosted by Next.js and are not duplicated under `public/`.

## Rules

- Use lowercase kebab-case names that describe the content rather than its position, such as `checkout-mobile.webp`.
- Keep source captures in the illustration workspace until publication permission and production use are approved.
- Use `next/image` for production raster media and provide intrinsic dimensions and meaningful alternative text.
- Do not hotlink media, copy review exports into production, or create an asset directory without a real approved file to own it.
- Follow `docs/cases.md` when adding or updating a Selected Work folder.
