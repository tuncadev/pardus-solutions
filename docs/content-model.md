# Portfolio content model

## JSON ownership

- Every route has one file at `src/content/pages/<page-id>.json`. It owns the stable page ID and locale-neutral route, plus `metadata` and page-global `content` for `en`, `uk`, `tr`, and `uk-ru`.
- The eight public workspace destinations are Who am I?, Projects, Capabilities, Approach, Independent Work, Insights, About, and Contact. Detailed page-body copy for the six editorial pages lives in matching component records so the shared route remains composition-only.
- `src/content/components/workspace-navigation.json` is the single navigation registry. Its locale-neutral `data.items` array controls navigation order, visibility, and icons; its four locale records own every item label. Browser tabs, system launchers, and initial open-tab state all consume this registry, so adding or removing an item updates every active navigation surface together.
- Every text-bearing component has one file at `src/content/components/<component-id>.json`. Its `locales` object owns all user-facing text; an optional `data` object owns editable locale-neutral structures such as links, ordering, category membership, media paths, and dimensions.
- `workspace-blog-rail.json` owns the localized placeholder article previews shown in the right rail of every folder page. These records remain explicitly labeled placeholders until real editorial content and routes replace them.
- Pure presentation primitives that receive content through props or own only decorative marks do not receive empty JSON files. Examples include `FinderWindow` and `WindowControls`.
- `src/content/pages/index.ts` and `src/content/components/index.ts` are the typed read boundary. React and route files consume those loaders instead of importing raw JSON or embedding reusable copy.
- Interpolated strings use named `{variable}` placeholders. `interpolateContent()` resolves them at the component boundary.
- `homepage-hero.json` owns the personal narrative as three ordered `story.slides` in every locale. Each slide preserves several related paragraphs with line breaks; localized story controls and `{current}`/`{total}` position patterns live beside them so Studio can edit the complete experience without JSX copy.

`npm run i18n:validate` validates page and component JSON files. Dynamic case folders are validated separately by `npm run cases:validate`, which is also the first step of `npm run build`.

## Extension workflow

To add a page, create its JSON record, register the import and ID in `src/content/pages/index.ts`, add the route pathname when needed, and compose the route from existing sections. Add its ID, icon, and four labels to `workspace-navigation.json` only when it should appear in the shared menu surfaces.

To add a text-bearing component, create its JSON record, define the typed localized/data contract in `src/content/components/index.ts`, expose one loader, and pass the resulting serializable values into the component. Keep visual-only implementation details in React rather than JSON.

Run `npm run i18n:validate` immediately after content edits and `npm run quality` before handoff.

## Studio administration content

`src/content/components/studio.json` owns labels and guidance for the private `/studio` administration interface. It does not contain credentials, password hashes, sessions, or authorization policy. Those records belong to the ignored runtime data directory, while role capabilities remain an explicit TypeScript security boundary.

`/studio/content` exposes the allowlisted records in `src/lib/studio-content/resources.ts`. The editor flattens only strings inside the selected locale into labeled fields; IDs, routes, ordering, references, and other locale-neutral structures stay protected from form submissions. Saves require `manage_content`, use an optimistic source revision to prevent overwriting concurrent edits, preserve interpolation placeholders, create a private backup, write atomically, and run translation validation. A failed validation restores the original source.

## Project records

Project records live in `src/content/projects/projects.json` and conform to `ProjectRecord` in `src/content/projects/project.ts`.

The Projects page Selected Work index is driven by `public/cases/<slug>/case.json`. Each folder owns its display order, publication state, categories, screenshot metadata, four localized teaser narratives, alt text, and compact evidence fields. The Projects route reads these folders on every request, so adding a folder or editing its JSON updates the local site on refresh without a React registry change. See `docs/cases.md` for the complete contract.

`src/content/components/homepage-case-studies.json` now owns only the section-level interface copy and category labels. Full case-study routes and long-form narratives may still use the canonical project-record model when those routes are introduced.

## Required project fields

- `slug`: unique lowercase kebab-case identity used by routes and media directories.
- `title`: public project name.
- `summary`: concise description of the work and its purpose.
- `year`: four-digit project year.
- `role`: responsibility or engagement role.
- `technologies`: non-empty list of material technologies.
- `outcomes`: non-empty list of verified results or deliverables.
- `featured`: whether the project belongs in featured selections.
- `cover.src`: local path under `/cases/<slug>/`.
- `cover.alt`: meaningful description of the image.
- `links`: optional labeled HTTPS destinations.

Do not invent metrics, clients, responsibilities, dates, testimonials, or links. Use explicitly labeled placeholders only during drafting. Run the content and media validators after every change.
