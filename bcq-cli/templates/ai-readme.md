# Becquerel UI {{version}}: reference for AI coding assistants

Becquerel UI (`@martin.ivanov.brandcompete/bcq-ui`) is a Vue 3 component library: {{componentCount}} components
(`<bc-*>`), {{directiveCount}} directives (`v-*`) and utility CSS classes. This folder is generated from the docs site
({{site}}) for the installed version, so it matches the code in this package. Read this file first, then the file of
each component you use: it lists the props, events, slots and methods and ends with a runnable example.

## Setup

Done once, in `src/main.js` (projects created with `npm create becquerel` already have it):

```js
{{setup}}
```

- `variables.css` (theme colors, fonts) is copied from `node_modules/@martin.ivanov.brandcompete/bcq-ui/lib/variables.css`
  into the project, customized there, and imported **before** `style.css`.
- The library needs the global `RecycleScroller` component (used by `<bc-dropdown>` and `<bc-data-table>`).
- Its components talk over an event bus, `this.$emitter` (`on`, `off`, `emit`, mitt-compatible; the event names are in
  `event-bus.md`), which `app.use(BcqUi)` creates unless the app set one. Apps without `app.use(BcqUi)` create it
  themselves: `app.config.globalProperties.$emitter = createEmitter()` (`import { createEmitter } from
  '@martin.ivanov.brandcompete/bcq-ui'`).
- Smaller bundles: instead of `app.use(BcqUi)`, import components by name (`import { BcBtn, vTooltip } from
  '@martin.ivanov.brandcompete/bcq-ui'`) or let `unplugin-vue-components` import them with
  `BcqUiResolver()` from `@martin.ivanov.brandcompete/bcq-ui/resolver`.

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
