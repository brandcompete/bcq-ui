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

Status: **built** on the branch `dev/importable_components` (2026-12-14), for the next minor version; not released yet.
Question behind it (2026-12-09): should a second `create` package scaffold apps with a custom bundle? No: the size
came from how the library was packaged, so the fix is in the library, and `create-becquerel` got one more option.

Why: the bundle grew from 53 KB gzipped JS (3.6.0, 2026-12-04) to 136 KB (3.20.0, 2026-12-14), plus ~37 KB CSS, and
`app.use(BcqUi)`, the only way in, put all of it into every app.

What was done:

1. **Importable components.** Every component registers the `bc-*` components and directives its template uses in
   its own `components`/`directives` options (95 components, 322 links, no cycles; found by a script, not by
   hand). The folder `index.js` files no longer set `install` on the component (a side effect that kept every
   component in every bundle); the installer registers by name. `src/lib.js` exports every component and directive
   by name next to the default plugin. `app.use(BcqUi)` works unchanged. `npm run bcq:registrations` (first step of
   `build:bundle`) fails on a missing registration.
2. **Resolver** for `unplugin-vue-components`: `lib/resolver.js` (`@martin.ivanov.brandcompete/bcq-ui/resolver`,
   generated from the component and directive names, so an app's own `Bc*` components are never claimed),
   directives included.
3. **create-becquerel `--auto-import`** (default no for now; maybe the default later).
4. **Types**: the generated `bcq-ui-components.d.ts` declares the named exports; `src/lib.d.ts` re-exports it.
5. **The Library Bundler page is gone** (page, component, `bundler-defs.json`, `public/code/lib.js`, thumbnail):
   decided 2026-12-11 to drop it once 1-2 were done.

Measured (2026-12-14, a page with 14 everyday components: layout, card, text field, dropdown, checkbox, switcher,
chip, button, icon, tabs, list, alert, dialog box): 168 KB gzipped JS with `app.use(BcqUi)`, 60 KB with auto-import
(both including Vue). The CSS (91 KB there, most of it the MDI font CSS) is the same either way.

Verified: all 116 docs pages (plugin path); all 96 runnable examples in an app with only the resolver, in dev mode
(no warnings; the layout example teleports into a `<bc-layout>` the test page didn't render); scaffolded JS and TS
projects with every option (build, `vue-tsc`, dev mode).

Decisions and limits:

- **App-wide singletons** opened through the event bus (`<bc-tooltip>`, `<bc-context-menu>`, `<bc-snackbar>`,
  `<bc-ajax-bar>`) are written in `App.vue`'s template, so the resolver finds them; one used only through
  `$emitter.emit()` would need an explicit import.
- **CSS** stays one file: most of it is the shared utility classes, which apps use directly in their templates.
- `RecycleScroller` stays a global component the app registers (`<bc-dropdown>`, `<bc-data-table>`), so
  `vue-virtual-scroller` stays out of the library's dependencies.
- The create-becquerel template's bcq-ui range must reach the version with `./resolver` before `--auto-import` is
  published (`npm run sync` there).

## 8. Smaller ones

- Public date/time utilities: export `formatDate`, `parseDate`, `localeFormat`, `parseTime`, `formatTime` (they
  exist in `calendar/dates.js` and `time-picker/times.js`) from the package.
- A "Recipes" docs section: a form with validation, a CRUD table, a settings page.
