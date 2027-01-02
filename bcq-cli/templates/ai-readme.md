# Becquerel UI {{version}}: reference for AI coding assistants

Becquerel UI (`@martin.ivanov.brandcompete/bcq-ui`) is a Vue 3 component library: {{componentCount}} components
(`<bc-*>`), {{directiveCount}} directives (`v-*`) and utility CSS classes. This folder is generated from the docs site
({{site}}) for the installed version, so it matches the code in this package. Read this file first, then the file of
each component you use: it lists the props, events, slots and methods and ends with a runnable example.

## Setup

Projects are created with `npm create becquerel@latest` (`--nuxt` for Nuxt), the only supported way to install the
library: it writes the whole setup (`src/main.js`, in Nuxt `app/plugins/bcq-ui.js`). Keep that setup, and don't add the
library to a project by hand; if a project doesn't have it, suggest creating one with the command.

- `variables.css` (theme colors, fonts) is the project's own copy: customize it there. It is imported **before** the
  library's `style.css`.
- The library needs the global `RecycleScroller` component (used by `<bc-dropdown>` and `<bc-data-table>`), which the
  setup registers.
- Its components talk over an event bus, `this.$emitter` (`on`, `off`, `emit`; the event names are in
  `event-bus.md`), which `app.use(BcqUi)` creates unless the app set one. Apps without `app.use(BcqUi)` create it
  themselves: `app.config.globalProperties.$emitter = createEmitter()` (`import { createEmitter } from
  '@martin.ivanov.brandcompete/bcq-ui'`).
- `this.$bcq` (created by `app.use(BcqUi)`, else `createBcqApi(app)`) shows the app-wide components in one line:
  `snackbar('Saved')`, `notify({ title, text })`, `loading(true)`/`loading(false)`, `confetti({ source: $event })`, `await alert('Saved')`, `await confirm('Delete?')`
  (true/false), `await prompt({ title, value })` (text or null). Each needs its component rendered once in `App.vue`:
  `<bc-snackbar />`, `<bc-notification />`, `<bc-loading-overlay event-bus />`, `<bc-confetti />`, `<bc-confirm-dialog />`
  (`messages-and-dialogs.md`). Prefer `alert()`/`confirm()`/`prompt()` over writing a dialog for a message, a yes/no question or a single value.
- Composition API: `const bcq = useBcq()` and `const emitter = useEmitter()` (`import { useBcq, useEmitter } from
  '@martin.ivanov.brandcompete/bcq-ui'`) return `this.$bcq` and `this.$emitter`. Call them at the top of `<script setup>`,
  not in handlers or after an `await`. The examples in this folder use the Options API: their templates work as they
  are, translate the script if the project uses `<script setup>`.
- App-wide settings go to `app.use(BcqUi, { locale, ruleMessages, defaults: { '*': {...}, BcBtn: {...} } })` (or
  `app.use(BcqDefaults, ...)` with auto-import) instead of repeating a prop on every tag; translated `labels` there are
  merged under a tag's own (`global-defaults.md`).
- Brand colors: `createTheme({ primary: '#3366ff', brand: '#ff6a00' })` generates every variable of a color with
  readable text; apply it with `app.use(BcqUi, { theme })` or `applyTheme()`. New names (`brand`) work in every `color`
  prop (`theme-builder.md`).
- Dates are ISO strings (`'2026-12-18'`), times 24-hour strings (`'09:30'`). To show or read them as the pickers do,
  import the helpers instead of a date library: `formatDate`, `parseDate`, `localeFormat`, `formatTime`, `parseTime`,
  `toDate`, `toIso`, `addDays`, `addMonths`, `daysBetween`, `isoWeek` (`date-and-time-helpers.md`).
- By default (`--auto-import`) projects have no `app.use(BcqUi)`: `unplugin-vue-components` imports the components and
  directives the templates use, so don't import or register them yourself.

## The app

- Everything renders inside one `<bc-app :dark="true">` (the theme; light with `:dark="false"`). Page structure:
  `<bc-layout>` with the slots `header`, `sidebar-left`, `main`, `sidebar-right`, `footer` (see `layout.md`).
- App-wide singletons, rendered **once** in the root component and driven through `this.$emitter`:
  - `<bc-tooltip />`, needed by the `v-tooltip` directive (`bc-tooltip:show` / `bc-tooltip:hide`)
  - `<bc-snackbar />`: `this.$emitter.emit('bc-snackbar:message', { message, color, variant, autoCloseDelay })`
  - `<bc-context-menu />`: `this.$emitter.emit('bc-context-menu:show', { $event, items })`
  - `<bc-ajax-bar />`: `bc-ajax-bar:start` / `bc-ajax-bar:stop`, e.g. from axios interceptors

## Conventions

- Tags are kebab-case: `<bc-btn>`, `<bc-text-field>`, `<bc-data-table>`.
- Two-way bindings are named: `v-model:value`, `v-model:visible`, `v-model:checked`, `v-model:selected`, ...
  (the `v-model` rows of each component's props table). **Plain `v-model` does not work** with these components.
- Common props, with the same names and values everywhere:
  - `color`: {{colors}}
  - `variant`: {{variants}}
  - `size` / `font-size`: {{sizes}}
  - `roundness`: `none`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `full`, `circle`
  - `elevation`: `none`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl` ... `7xl`
  - `disabled`, `readonly`, `inert` (disabled without the disabled look)
- Icons are Material Design Icons by name, **without** the `mdi-` prefix: `icon="home"`, `icon-left="content-save"`
  (`icon-provider` switches to Font Awesome or Google icons).
- Texts for screen readers and built-in texts are translated through the `labels` prop: a partial object is merged
  over the English defaults (`:labels="{ dismiss: 'Schließen' }"`).
- Form fields take `rules` (`['required', { minLength: 3 }, value => value !== 'x' || 'Message']`) and `validate-on`;
  inside a `<bc-async-form>` they are checked on submit (see `async-form.md`).
- Layout, spacing and typography come from the library's own utility classes (`p-2`, `mb-4`, `flex`,
  `align-items-center`, `text-sm`, `font-semibold`, `col-6`, ...). It is **not Tailwind**: use only the classes listed
  in `utility-css-classes.md`. Colors come from the `bg-<color>-<variant>` classes and the CSS variables in
  `variables.css`.
- Class lists can be arrays: `:class="['p-2', 'text-center']"`.

## Components and directives

{{index}}
