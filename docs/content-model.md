# Portfolio content model

## JSON ownership

- Every route has one file at `src/content/pages/<page-id>.json`. It owns the stable page ID, locale-neutral route and Safari tab label, plus `metadata` and page-global `content` for `en`, `uk`, `tr`, and `uk-ru`.
- Every text-bearing component has one file at `src/content/components/<component-id>.json`. Its `locales` object owns all user-facing text; an optional `data` object owns editable locale-neutral structures such as links, ordering, category membership, media paths, and dimensions.
- Pure presentation primitives that receive content through props or own only decorative marks do not receive empty JSON files. Examples include `FinderWindow` and `WindowControls`.
- `src/content/pages/index.ts` and `src/content/components/index.ts` are the typed read boundary. React and route files consume those loaders instead of importing raw JSON or embedding reusable copy.
- Interpolated strings use named `{variable}` placeholders. `interpolateContent()` resolves them at the component boundary.

`npm run i18n:validate` validates all page and component JSON files together. It requires the four locales, matching localized structure and placeholders, non-empty strings, filename/ID alignment, unique page routes, valid internal references, and existing local case-study media.

## Extension workflow

To add a page, create its JSON record, register the import and ID in `src/content/pages/index.ts`, add the route pathname when needed, and compose the route from existing sections. Metadata, shell copy, and Safari navigation then resolve from the same page definition.

To add a text-bearing component, create its JSON record, define the typed localized/data contract in `src/content/components/index.ts`, expose one loader, and pass the resulting serializable values into the component. Keep visual-only implementation details in React rather than JSON.

Run `npm run i18n:validate` immediately after content edits and `npm run quality` before handoff.

## Project records

Project records live in `src/content/projects/projects.json` and conform to `ProjectRecord` in `src/content/projects/project.ts`.

The homepage case-study index is a concise navigation teaser rather than the full case-study record. `src/content/components/homepage-case-studies.json` owns its stable teaser IDs, category membership, local media references, localized labels, summaries, alt text, and compact evidence fields. Full case-study routes and long-form narratives must still use the canonical project-record model instead of expanding this teaser record.

## Required project fields

- `slug`: unique lowercase kebab-case identity used by routes and media directories.
- `title`: public project name.
- `summary`: concise description of the work and its purpose.
- `year`: four-digit project year.
- `role`: responsibility or engagement role.
- `technologies`: non-empty list of material technologies.
- `outcomes`: non-empty list of verified results or deliverables.
- `featured`: whether the project belongs in featured selections.
- `cover.src`: local path under `/projects/<slug>/`.
- `cover.alt`: meaningful description of the image.
- `links`: optional labeled HTTPS destinations.

Do not invent metrics, clients, responsibilities, dates, testimonials, or links. Use explicitly labeled placeholders only during drafting. Run the content and media validators after every change.
