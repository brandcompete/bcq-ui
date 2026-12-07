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
- The plugin creates its own `mitt` instance when the app has no `$emitter`: one setup step less (keep using the app's
  one when it exists, so the event names keep working: no breaking change).
- Types in `src/lib.d.ts` (augmenting `ComponentCustomProperties`).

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

## 6. Smaller ones

- Public date/time utilities: export `formatDate`, `parseDate`, `localeFormat`, `parseTime`, `formatTime` (they
  exist in `calendar/dates.js` and `time-picker/times.js`) from the package.
- A "Recipes" docs section: a form with validation, a CRUD table, a settings page.
- StackBlitz links to the `create-becquerel` template, to try the library without installing it.
