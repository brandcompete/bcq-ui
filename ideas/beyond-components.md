# Idea: library features beyond components

Status: **ideas** (notes from 2026-12-07), roughly ordered by value. Recommended first: 1 and 2 (everyday use gets
easier, nothing breaks), with 3 before both if releases keep coming this fast.

## 1. A programmatic API (`this.$bcq`)

Today snackbars, notifications and the loading overlay are driven by event names on `this.$emitter`
(`'bc-snackbar:message'`, ...), and the host app must create that `mitt` instance itself or the components break. A
small typed API, installed by the plugin:

```js
this.$bcq.snackbar('Saved', { color: 'success' })
this.$bcq.notify({ title, message })
const ok = await this.$bcq.confirm({ title: 'Delete?', confirmLabel: 'Delete' })
const name = await this.$bcq.prompt({ title: 'Rename', value: 'Untitled' })
this.$bcq.loading(true)
```

- Promise-based `confirm()` / `prompt()` remove most dialog boilerplate in apps.
- Types in `src/lib.d.ts` (augmenting `ComponentCustomProperties`).

### Backwards compatibility: the event bus

Decided (2026-12-07): no second bus system. `$bcq` is a layer over the existing `$emitter`, which the library creates
only when the app hasn't (`mitt` is already a library dependency):

```js
// in BcqUi's install (app, opts)
const globals = app.config.globalProperties
if (!globals.$emitter) {
  // no bus from the app: the library brings its own
  globals.$emitter = mitt()
}
globals.$bcq = createApi(globals)
```

- **Existing apps don't change.** All current setups (`src/main.js`, the `create-becquerel` template,
  `public/code/bcq-ui-main-js.md`) create `$emitter` before `app.use(BcqUi)`, so the check finds it and the library
  uses their instance; every event name (`'bc-snackbar:message'`, ...) and app-side `this.$emitter.on()` keeps
  working.
- **New apps may skip the `mitt()` line**; `this.$emitter` still exists for app code.
- **`$bcq` only emits the existing events** (e.g. `snackbar('Saved')` emits `'bc-snackbar:message'`), so old and new
  calls can be mixed, even in one component.
- **Rule: never keep a reference to the bus**; look up `globals.$emitter` on every call. An app that sets `$emitter`
  after `app.use()` replaces the library's instance: the components follow (they read `this.$emitter` on every call),
  a `$bcq` holding the first instance would emit to nobody. Optionally a development-only warning for that case.
- The `mitt()` line stays in the docs snippet and the template as long as wanted, later marked optional. No deprecation,
  no major version: nothing that works today stops working.

## 2. Global defaults and locale through `app.use()`

The calendar, date/time pickers, command palette and data table each have their own `locale` / `labels` props, and every
app repeats them. Install options:

```js
app.use(BcqUi, {
  locale: 'de-DE',
  labels: { calendar: { ... }, commandPalette: { ... } },
  defaults: { BcBtn: { roundness: 'sm' }, BcTextField: { size: 'md' } }
})
```

- Components read the global value when their prop isn't set (a prop default can't see the app, so this needs a
  `provide`/`inject` or a global-property lookup in the components that support it).
- Matters most for non-English apps.
- Open: which components take part in `defaults` (all, through a shared mixin, or an opt-in list)?

## 3. Tests

There is no test suite. The calendar, pickers and command palette were checked with throwaway Node scripts only.
Vitest + `@vue/test-utils`, starting with the date/time helpers (`calendar/dates.js`, `time-picker/times.js`,
`command-palette/search.js`) and the keyboard handling of the pickers and the palette. Not a user-facing feature, but it
protects every release. Needs an `npm test` script and a mention in CLAUDE.md ("there is no test suite" changes).

## 4. SSR and Nuxt support

Some library code touches `document` when it is imported, e.g. `directives/scroll-lock.js` runs
`document.querySelector('body')` at the top of the file, which breaks server-side rendering. Make the library SSR-safe
(DOM access only in `mounted`/directive hooks), then a small Nuxt module. Opens the library to a large share of Vue
projects.

## 5. Theming helpers

The docs site has a CSS variables editor; a function such as `createTheme({ primary: '#3366ff' })` that generates the
solid/soft/outline/ghost shades (light and dark) would make branding quicker than editing `variables.css` by hand.
Design tokens exported as JSON could feed a Figma kit later.

## 6. Telling users about new versions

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

## 7. Smaller bundles: importable components and auto-import

Status: **for later** (discussed 2026-12-09). Question behind it: should a second `create` package scaffold apps
with a custom bundle (e.g. without `<bc-terminal>`)? No: the size comes from how the library is packaged, so the fix
belongs in the library, and `create-becquerel` then only gets one more option.

Today every app gets everything: `lib/bcq-ui.min.js` is ~80 KB gzipped (+ ~30 KB CSS) and its only export is the
`BcqUi` plugin, whose `install()` registers all components and directives globally, so bundlers can't drop unused
ones. Components also use each other through global registration (`<bc-date-picker>` renders `<bc-text-field>`,
`<bc-popover>`, `<bc-calendar>`), which is why `public/data/miscellaneous/bundler-defs.json` lists their dependencies
by hand for the Library Bundler page.

Plan, in order:

1. **Importable components.** Each component imports and registers the `bc-*` components it renders in its own
   `components` option (as the stepper already does with `BcStepperActions`), so it works without global registration.
   `src/lib.js` exports every component (and directive) by name next to the default plugin:
   `import { BcBtn, BcTerminal } from '@martin.ivanov.brandcompete/bcq-ui'`. `app.use(BcqUi)` keeps working unchanged,
   so nothing breaks. The bundle must stay tree-shakeable: no side effects at module level, `sideEffects` in
   `package.json` limited to the CSS. `bundler-defs.json` dependencies could then be generated from the imports (or the
   Library Bundler page dropped).
2. **Auto-import resolver** for `unplugin-vue-components` (as Vuetify and Element Plus ship): `<bc-terminal>` in a
   template imports only that component at build time; nobody picks components up front (a "which components?"
   prompt goes stale as the app grows). Shipped from the package, e.g. `@martin.ivanov.brandcompete/bcq-ui/resolver`.
   Directives (`v-tooltip`, `v-ripple`, ...) need the resolver's directive support or explicit imports.
3. **create-becquerel option** `--auto-import` (maybe the default later): a `FEATURES` entry adding
   `unplugin-vue-components` + the resolver in `vite.config` instead of `app.use(BcqUi)`; the StackBlitz projects
   follow the template automatically.

**The Library Bundler page** (`/getting-started/bundler`, `render: false` in the router), decided 2026-12-11: it stays
hidden and goes once steps 1-2 are done; don't invest in it, and new components no longer need a hand-written
`bundler-defs.json` entry. Why it can't simply be shown again:

- Its output imports `bcq-ui/src/bcq-ui/components/...`, which only resolves in a copy of the repo: `package.json`
  `exports` blocks deep imports into the published `src/` (only `.`, `./style.css`, `./lib/*`, `./source`).
- Its `lib.js` template (`public/code/lib.js`) lacks `elevation.css`, so the `shadow-*` classes would do nothing.
- `bundler-defs.json` dependencies are hand-written and far behind the templates: e.g. `ContextMenu`, `Tooltip`,
  `SplitBtn` render `<bc-popover>` and list items without listing them, `DataTable` misses about ten (popover, date
  picker, dropdown, pager, checkbox, btn-group, ...), `DialogBox` its card parts; `Editor` has no entry.
- Nothing builds its output, so it keeps drifting.

If it were ever wanted before steps 1-2: generate the dependencies from the components' `<bc-*>` tags (all of them,
including those pulled in through other components) in a `bcq-cli` step, generate the CSS list from
`src/bcq-ui/index.js`, add a `"./src/*"` export, and build a scaffolded project with a generated bundle to prove it.

Open questions and limits:

- **App-wide singletons** opened through the event bus (`<bc-tooltip>`, `<bc-context-menu>`, `<bc-snackbar>`,
  `<bc-command-palette>`'s global shortcut) are invisible to the resolver when only `$emitter.emit()` uses them: they
  stay explicit imports/registrations in `App.vue`.
- **CSS** stays one file: most of it is the shared utility classes, which apps use directly in their templates;
  per-component CSS would save little and risk missing styles. `variables.css` is unaffected.
- **Types**: `src/bcq-ui-components.d.ts` keeps augmenting `GlobalComponents`; `src/lib.d.ts` needs the named
  exports; `web-types.json` already points each component at its named export in `components/index.js`.
- `RecycleScroller` is still resolved globally by `<bc-dropdown>`/`<bc-data-table>` (registered by the app); decide
  whether they import it themselves (then `vue-virtual-scroller` becomes a dependency or peer dependency).
- Verifying: `npm run dev:bundle` for the plugin path, plus a scaffolded project importing a few components by name
  and checking the built size and that every example in `public/examples` still runs.

Effort: step 1 is the work (~90 components to give local registrations, then test with the examples); 2 and 3 are
small afterwards.

## 8. Smaller ones

- Public date/time utilities: export `formatDate`, `parseDate`, `localeFormat`, `parseTime`, `formatTime` (they
  exist in `calendar/dates.js` and `time-picker/times.js`) from the package.
- A "Recipes" docs section: a form with validation, a CRUD table, a settings page.
