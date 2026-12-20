# Idea: library features beyond components

Status: **ideas** (notes from 2026-12-07), roughly ordered by value. Done and removed from here: `this.$bcq`, global
defaults, theming (`createTheme()`), the event bus, importable components with auto-import, the date/time helpers (all documented in AGENTS.md and `docs/architecture/`
and on the docs site's API pages).

## 1. Tests

There is no test suite. The calendar, pickers and command palette were checked with throwaway Node scripts only.
Vitest + `@vue/test-utils`, starting with the date/time helpers (`calendar/dates.js`, `time-picker/times.js`,
`command-palette/search.js`) and the keyboard handling of the pickers and the palette. Not a user-facing feature, but it
protects every release. Needs an `npm test` script and a mention in AGENTS.md ("there is no test suite" changes).

## 2. SSR and Nuxt support

Some library code touches `document` when it is imported, e.g. `directives/scroll-lock.js` runs
`document.querySelector('body')` at the top of the file, which breaks server-side rendering. Make the library SSR-safe
(DOM access only in `mounted`/directive hooks), then a small Nuxt module. Opens the library to a large share of Vue
projects.

## 3. Telling users about new versions

Brainstorm (2026-12-09), nothing decided. There is no mailing list; channels that need no sign-up reach more developers:

1. **GitHub Releases**: turn each version tag into a release with its changelog section. Users can then watch the repo
   for releases only (notifications/email), and GitHub serves a feed for RSS readers and Slack/Teams channels:
   `https://github.com/brandcompete/bcq-ui/releases.atom`. Cheap: the notes are already in
   `public/data/components-md/CHANGELOG.md`.
2. **Dependabot / Renovate** in the projects using the library: update pull requests as soon as a version is on npm,
   the way most developers actually notice updates. Recommend it in the docs (quick start, `create-becquerel` README)
   and ship a `.github/dependabot.yml` in the `create-becquerel` template.
3. **A release notes feed on the docs site**: `dist/feed.xml` generated from the changelog at build time (next to
   `llms.txt` and the sitemap), for readers without a GitHub account.
4. **"What's new" on the docs site**: a dot next to Release Notes in the navigation, or a one-line banner ("3.9.0 is
   out: ..."), until the visitor opens the release notes (the last seen version in localStorage).
5. **Announcement posts** (LinkedIn, X) linking to the changed component pages, whose previews now show the demo
   (`npm run bcq:screenshot`).

Against: a check inside the library itself (fetching the npm version and logging a console notice) means network
requests from users' apps. A mailing list needs a sign-up form and a provider, a company decision.

Suggested start, if picked up: 1 and 2 (cheapest, reach the actual users), then 3 and 4.

## 4. Smaller ones

- A "Recipes" docs section: a form with validation, a CRUD table, a settings page.
- Follow-ups of the done features: `$bcq.tooltip()`/`contextMenu()` (they need a target or pointer event, emitting
  stays as clear); changing global defaults at runtime (a component reads them once, when created).
