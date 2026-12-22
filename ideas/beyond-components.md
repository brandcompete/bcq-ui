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

## 5. Making the library known (launch plan)

Noted on 2026-12-22. Marketing and PR are a company decision; this is the material for it.

**What sets it apart** (the story for every post):

- One package: 134 components and the directives, no runtime dependency besides `@mdi/font`.
- Accessibility built in: WAI-ARIA patterns, roving tabindex, live regions, focus traps.
- Small bundles: importable, tree-shakeable components (an app with 14 components: 168 KB to 60 KB gzipped JS).
- AI-ready: `lib/ai` inside the npm package (always the installed version) and `llms.txt`.
- A fast start: `npm create becquerel` (layout areas, git, auto-import).
- Options API first, a niche the big libraries left.

**Before a big push** (what people check first):

- Tests and a CI badge (section 1): "no test suite" is the first thing experienced developers look for.
- A real demo app, e.g. the HR back office (`ideas/hr-backoffice-app.md`), so it is more than a component gallery.
- Done (2026-12-22): the comparison page, `/getting-started/comparison` (Vuetify, PrimeVue, Naive UI, Element Plus,
  Quasar; facts from npm and the libraries' docs, bundle sizes measured with the same 8-component app). Redo the numbers
  for new major versions; PrimeVue 5 is no longer MIT (PrimeUI License). Each library now has an `llms.txt`, so AI docs
  alone don't set Becquerel apart: the reference inside the package does.

**Where to announce it:**

- **MadeWithVueJs** (madewithvuejs.com): lists component libraries as well as apps; a submission needs screenshots
  (`npm run bcq:screenshot`), a short description and the links. The docs site is an entry of its own (built with the
  library it documents).
- A pull request to awesome-vue; the Vue newsletters (Vue.js Developers, Weekly Vue News).
- r/vuejs and the Vue Land Discord showcase channel.
- One article per angle on dev.to or Medium, e.g. "Accessible Vue components without the bloat", "A component library
  your AI assistant actually knows".
- Product Hunt, once the demo app exists.
- Every release: a short post with a GIF of the new feature (section 3; the release notes are the material).

## 6. An MCP server for AI coding assistants

Noted on 2026-12-22. Not built yet. Recommendation: worth doing, after the trust items of section 5 (tests, the demo app),
which matter more to people choosing a library.

**What exists**: `lib/ai` ships inside the npm package (always the installed version), `llms.txt` on the docs site, and
create-becquerel's template points `AGENTS.md`/`CLAUDE.md` at `lib/ai` (the planned agent skill is in
`ideas/create-becquerel.md`). Assistants with file access (Claude Code, Cursor) can already read it.

**What an MCP server adds:**

- Asking instead of searching files: `get_component('bc-data-table')` returns props, events, slots and an example in one
  call.
- **Checking generated code** (the most useful part): `check_template` compares the `bc-*` tags, props and events in a
  template with `lib/web-types.json` and flags invented ones, the most common way assistants get a library wrong.
- Chat-based tools without file access can use it.
- Parity: Vuetify and PrimeVue have one (the comparison page lists it).

**Where it can beat theirs**: read `lib/ai` and `lib/web-types.json` from the app's own
`node_modules/@martin.ivanov.brandcompete/bcq-ui/`, so the answers match the installed version (PrimeVue's serves its
latest docs); fall back to a bundled copy outside a project.

**Shape:**

- A separate package, like `create-becquerel` (e.g. `bcq-ui-mcp`, run with `npx`): the MCP SDK must not become a
  dependency of the library (`dependencies` holds only what the library needs at runtime).
- Tools: `list_components` (with the purpose tags of `src/helpers/page-tags.js`), `get_component`, `search`,
  `get_guide` (theming, global defaults, the event bus, `$bcq`, date helpers), `check_template`.
- No new content: everything comes from files `build:bundle` already generates (`lib/ai`, `web-types.json`), so it needs
  no upkeep beyond the tool code.
- create-becquerel could add an `.mcp.json` to new projects, so Claude Code finds the server by itself (and mention it in
  the template's `AGENTS.md` for other agents).
- Estimate: about a day for the five tools, plus docs on the AI coding assistants page and a row update on the
  comparison page.

**Open questions**: one package or a `bin` in create-becquerel's repository folder; publish it under the bcq-ui scope;
whether `check_template` should also check `v-model:<prop>` names and directive arguments.
