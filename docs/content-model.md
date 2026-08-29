# Portfolio content model

Project records live in `src/content/projects/projects.json` and conform to `ProjectRecord` in `src/content/projects/project.ts`.

Shared interface and route-introduction copy lives in `messages/en.json`, `messages/uk.json`, `messages/tr.json`, and `messages/uk-ru.json`. Every catalog must preserve the English catalog's key structure and ICU interpolation variables; `npm run i18n:validate` enforces that contract. Project records remain separate from interface messages so future case-study localization can use a deliberate localized content schema instead of duplicating long-form content inside UI catalogs.

The homepage case-study index is a concise navigation teaser rather than the full case-study record. `src/content/homepage-case-studies.ts` owns its stable project IDs, category membership, and local media references; the matching `HomepageCaseStudies` catalog namespace owns its four-locale labels, summaries, alt text, and compact evidence fields. Full case-study routes and long-form narratives must still use the canonical project-record model instead of expanding this teaser catalog.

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
