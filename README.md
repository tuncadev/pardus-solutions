# PARRDUS-SOLUTIONS Portfolio

A component-driven portfolio for presenting selected work and case studies. The foundation uses Next.js App Router, React, TypeScript, and Tailwind CSS, with project-local agent workflows and automated quality gates.

## Getting Started

Install dependencies and start development:

```bash
npm install
npm run dev
```

Open [https://pardus.comp](https://pardus.comp). The local nginx route proxies to the dedicated `pardus-portfolio.service` backend on `127.0.0.1:3017`.

## Content administration

Open [https://pardus.comp/studio/content](https://pardus.comp/studio/content) and sign in with a Studio account that has content-management permission. Choose a content area and language, edit the labeled fields, and save. Studio updates the corresponding tracked JSON source, keeps a private backup under `.data/studio/content-backups/`, and restores the original file if translation validation fails. Structural IDs, routes, ordering, and media references remain code-managed rather than editable form fields.

## Project structure

- `src/app/` — routes, layouts, metadata, and route-level composition
- `src/components/` — UI primitives, layout, reusable sections, and work presentation
- `src/content/pages/` — one four-locale JSON source per page for metadata and page-global copy
- `src/content/components/` — one four-locale JSON source per text-bearing component and its editable data
- `src/content/projects/` — typed full project records
- `public/cases/` — dynamic Selected Work folders containing `case.json` and screenshots
- `src/lib/` — reusable non-visual utilities
- `tests/` — browser, accessibility, and future visual-regression coverage
- `docs/` — tracked architecture, design-system, content, and quality contracts
- `illustrations/` — local, Git-ignored briefs, mockups, approval records, and exports
- `.agents/` — local, Git-ignored policy, skills, registries, audit history, and role workflow

## Quality commands

```bash
npm run quality:static
npm run quality
npm run quality:full
npm run workspace:validate
```

`quality` validates tracked application content, media, lint, types, formatting, unit tests, a production build, browser smoke tests, and automated accessibility. `quality:full` adds the automated browser performance budget. `workspace:validate` separately checks local illustration and agent-support files, which intentionally remain outside Git.

## Production deployment

Production deploys automatically from the private GitHub repository when a commit is pushed to `master`.

1. Make and validate changes locally.
2. Commit the intended files to `master`.
3. Push `master` to `origin`.
4. GitHub Actions runs the static quality gate and production build.
5. A standalone release is uploaded to a commit-addressed directory on `citymody` hosting.
6. The `/home/citymody/tunca.site/www/current` symlink is switched atomically and Ukraine.com.ua restarts the managed Node.js process.
7. The workflow verifies the public English routes on `https://www.tunca.site`; a failed health check restores the prior release before reporting failure.

The production runtime environment remains server-side at `/home/citymody/tunca.site/shared/.env.production` and is not stored in Git or GitHub Actions. Deployment credentials and the provider API token are encrypted GitHub Actions secrets.

## Adding a Selected Work case

Create `public/cases/<slug>/`, add a screenshot and a localized `case.json`, then refresh the Projects page. The server discovers valid published folders automatically. See [docs/cases.md](docs/cases.md) for the schema and editing workflow.

## Optional illustration workspace

The public portfolio uses the approved technical fieldbook direction: direct editorial pages, a numbered route index, and the existing functional palettes without browser or operating-system simulation. Create new work under `illustrations/` only when an illustration, mockup, concept board, or visual review artifact is explicitly requested. Ordinary frontend implementation proceeds directly; requested illustration work follows the review and approval lifecycle documented in `illustrations/README.md`.

## Framework references

To learn more about Next.js, take a look at the following resources:

- [Next.js documentation](https://nextjs.org/docs)
- [Tailwind CSS documentation](https://tailwindcss.com/docs)
- [Playwright documentation](https://playwright.dev/docs/intro)
