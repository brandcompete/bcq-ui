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

The library renders on a server (`docs/architecture/ssr.md`) and in Nuxt (4.4,
set up as on the docs page `/getting-started/ssr-and-nuxt`). Open: a small Nuxt module. Opens the library to a large share of Vue projects.

## 3. Telling users about new versions

Brainstorm (2026-12-09), nothing decided. There is no mailing list; channels that need no sign-up reach more developers:

1. **GitHub Releases**: turn each version tag into a release with its changelog section. Users can then watch the repo
   for releases only (notifications/email), and GitHub serves a feed for RSS readers and Slack/Teams channels:
   `https://github.com/brandcompete/bcq-ui/releases.atom`. Cheap: the notes are already in
   `public/data/components-md/CHANGELOG.md`.
2. **Dependabot / Renovate** in the projects using the library: update pull requests as soon as a version is on npm,
   the way most developers actually notice updates. Recommend it in the docs (quick start, `create-becquerel` README)
   and ship a `.github/dependabot.yml` in the `create-becquerel` template.
3. **A release notes feed on the docs site**: done (2026-12-24), `/changelog.rss`, written with `release-notes.json` by
   `bcq-cli/release-notes.cjs` and linked in the sidebar footer (see `docs/architecture/build.md`).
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
- Done (2027-01-01): the library comparison page (`/about/comparison`, before in getting-started) is back, after its removal on 2026-12-23.
  Decided: no sample app per library any more; the sizes are those of the complete browser builds in the npm packages
  (method on the page, `public/data/components-md/comparison.md`). Components are counted from each package's
  `web-types.json`, with and without parts (names that extend another name; all transitions as one). Check all facts again on one day now and then and
  change the date in `comparisonAtAGlance` (`en.js`) and "How we measured" with them: outdated facts about others cost trust.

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

Noted on 2026-12-22, built on 2026-12-23 in `bcq-ui-mcp/` (`@martin.ivanov.brandcompete/bcq-ui-mcp`, not published
yet; how it works: `bcq-ui-mcp/AGENTS.md`). Decisions: its own scoped package beside `create-becquerel/` (the MCP SDK
stays out of the library's dependencies); answers from the installed version's `lib/ai` + `lib/web-types.json`,
with a bundled copy as the fallback; five tools (`list_components`, `get_component`, `search`, `get_guide`,
`check_template`); `check_template` checks tags, props, events, the plain `v-model` and `v-model:<prop>`
(directives not, their arguments are free-form); `lib/ai/index.json` added for it (purpose tags included).

**Follow-ups:**

- create-becquerel: an `.mcp.json` in new projects (so Claude Code finds the server by itself) and a line in the
  template's `AGENTS.md` for other agents; only once the package is on npm.
- `check_template`: slot names (`#name`/`v-slot:name`, web-types has the slots), the library's directives (names
  only), unknown utility classes in static `class` attributes (against `utility-css-classes.md`; risky: apps have
  their own classes).
- A `get_example` tool or prompt templates (MCP prompts) for common screens, once there are recipes.
