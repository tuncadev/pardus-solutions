# Quality gates

## Static gate

`npm run quality:static` validates tracked structured content, local production media, ESLint, TypeScript, and formatting.

## Local workspace gate

`npm run workspace:validate` separately validates the Git-ignored agent-support and illustration workspaces. This keeps local process artifacts out of version control without coupling a clean application checkout to files that are intentionally not tracked.

## Task-completion gate

`npm run quality` adds unit tests, a production build, desktop/mobile browser smoke coverage against the production server, and automated WCAG checks.

The isolated Playwright production server uses `127.0.0.1:3100`; it must not reuse the development port or another project's service.

## Design-milestone gate

`npm run quality:full` adds browser navigation and layout-shift budgets. Agents must also run Lighthouse manually in Chrome for design milestones, inspect changed routes at representative desktop and mobile widths, use the keyboard through primary flows, and check reduced-motion behavior. Automated accessibility checks catch only a subset of issues.

Visual regression snapshots should be introduced after a design direction is approved. Baselines are reviewed artifacts, not a mechanism for accepting unintended changes.

## Exploratory browser sessions

Use a named `agent-browser` worktree session so parallel agents do not share browser state. On this Linux machine, launch Chromium with `--args "--no-sandbox"`:

```bash
browser_session=$(npx agent-browser session id --scope worktree --prefix pardus)
npx agent-browser --session "$browser_session" --args "--no-sandbox" open https://pardus.comp
npx agent-browser --session "$browser_session" snapshot -i
npx agent-browser --session "$browser_session" close
```

Keep the same session name for subsequent commands and close it when the check is complete.

## Budgets

- Lighthouse performance: 0.90 minimum during manual milestone review
- accessibility: 1.00
- best practices: 0.95
- SEO: 0.95
- image file: 1.5 MB maximum by default
- video file: 8 MB maximum by default

Document any justified exception near the owning feature and in the task report.
