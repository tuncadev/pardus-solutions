# PARRDUS-SOLUTIONS Portfolio

A component-driven portfolio for presenting selected work and case studies. The foundation uses Next.js App Router, React, TypeScript, and Tailwind CSS, with project-local agent workflows and automated quality gates.

## Getting Started

Install dependencies and start development:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

- `src/app/` — routes, layouts, metadata, and route-level composition
- `src/components/` — UI primitives, layout, reusable sections, and work presentation
- `src/content/` — typed site and project content
- `src/lib/` — reusable non-visual utilities
- `public/projects/` — locally owned project media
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

## Design-stage starting point

P-001 Concept 07 — System Atelier is the approved global direction. New pages, components, elements, and substantial visual states still begin in `illustrations/`, move through review, and may enter `src/` only when their manifest status is `approved`. Before design work, read `illustrations/README.md`, `AGENTS.md`, `docs/design-system.md`, and `.agents/skills/pardus-illustration-first/SKILL.md`.

## Framework references

To learn more about Next.js, take a look at the following resources:

- [Next.js documentation](https://nextjs.org/docs)
- [Tailwind CSS documentation](https://tailwindcss.com/docs)
- [Playwright documentation](https://playwright.dev/docs/intro)
