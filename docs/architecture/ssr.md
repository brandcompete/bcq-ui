# Server-side rendering

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

This is about apps rendering the library on a server (Vue's `renderToString`, Nuxt, pre-rendering), not about the docs site's snapshots (`bcq-cli/ssr.cjs`, see `build.md`).

- **Imports**: no `document`/`window` while a file loads, only in `mounted`, directive hooks and event handlers (or behind a `typeof` check). `bcq-cli/import-check.cjs` (`npm run bcq:import-check`, part of `build:bundle`) imports both bundles in Node and fails the build on a crash.
- **`mounted()` doesn't run on a server**: data the template waits for is set in `data()`/`created()` (`<bc-layout>`'s `init()`).
- **Ids**: `this.uuid()` returns Vue's `useId()` while a component is created, so both sides get the same id (`v-0`, unique per app: several apps on one page need their own `app.config.idPrefix`), and a random one later (e.g. per notification). Always prefix it (`` `bc-tabs-${this.uuid()}` ``).
- **`<bc-reactive-style>`** sets its slot's text as `innerHTML`: as a text child the server would escape `>` and quotes, which breaks the selectors.
- **Links**: `v-bind="makeHref(href)"`, never `:href="href"`, on an element that can be a `<router-link>`: even an `undefined` href replaces the one it creates.
- **Known hydration differences**, all from values only the browser knows: the default locale (date and time pickers, `<bc-activity-heatmap>`; the app sets `locale`), the platform's shortcut names (`<bc-editor>`).
- **Text on a component**: `<bc-container>{{ label }}</bc-container>`, never `v-text` on a `bc-*` tag: with an empty value Vue can't hydrate it (native elements are fine).
- **Colors**: whether a `color` is a CSS color or a theme name is decided by `isCssColor()` (`utils/css-color.js`), never by `CSS.supports()` alone, which a server doesn't have; hydration doesn't repair styles in production.
- **Teleports** into an element of the page: disabled until `mounted` (`<bc-scroll-progress>`, `<bc-watermark>`, `<bc-loading-overlay>`), as the server's output for them is dropped. The overlays (`<bc-popover>`, ...) render theirs only once opened, so they must not be open on the first render.
