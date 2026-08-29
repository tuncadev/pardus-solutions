# Portfolio content model

Project records live in `src/content/projects/projects.json` and conform to `ProjectRecord` in `src/content/projects/project.ts`.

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
