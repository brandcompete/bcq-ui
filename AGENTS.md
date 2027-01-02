# AGENTS.md

Instructions for AI coding agents (and people) working in this repository; `CLAUDE.md` imports this file. Details about single components, tools and the build are in `docs/architecture/` (list under "Architecture notes" at the end): read the matching file before working on that part.

## What this repo is

Two things live in the same codebase:

1. **Becquerel UI** (`src/bcq-ui/`) — a standalone Vue 3 component library (prefix `Bc*` on component names, `bc-*` on rendered CSS classes/tags). Its source entry is `src/lib.js`; the npm package's entry points (`main`/`module`/`exports` in `package.json`) point at the built bundle in `lib/` (see "Build outputs").
2. **The documentation/demo site** (everything else under `src/`) — a Vue Router SPA that showcases every library component, built with the library as its own dependency (it imports `BcqUi` from `./lib.js`, the unbundled sources, plus `./bcq-ui/styles/variables.css`).

Changes to `src/bcq-ui/**` affect the published library; changes elsewhere affect only the docs site.

A third, separate npm package lives in `create-becquerel/`: the `npm|pnpm|yarn|bun create becquerel` scaffolder (own `package.json`, version and `node_modules`, published on its own). `create-becquerel/AGENTS.md` explains how it works: read it before changing the scaffolder, its template or `src/helpers/stackblitz.js` (which relies on the template's anchors). `create-becquerel/template/AGENTS.md` and `CLAUDE.md` are written for the generated projects, not for working in this repository.

A fourth, also separate: `bcq-ui-mcp/`, the MCP server for AI coding assistants (`@martin.ivanov.brandcompete/bcq-ui-mcp`, run with `npx`; own `package.json`, version and `node_modules`, published on its own). It answers from the `lib/ai` and `lib/web-types.json` of the library installed in the app, so changes to those generators (`bcq-cli/ai-docs.cjs`, `bcq-cli/web-types.cjs`, `lib/ai/index.json`'s fields) can affect it: read `bcq-ui-mcp/AGENTS.md` before changing it or them.

Dependency placement in `package.json`: `dependencies` holds only what the library itself needs at runtime (`@mdi/font`; the event bus is the library's own, no `mitt`); `vue` is a `peerDependency` (and a devDependency for local work), `three` an optional one, only for the separate `./model-viewer-engine` of `<bc-model-viewer>`; everything used only by the docs site (axios, pinia, vue-router, marked, highlight.js, etc.) belongs in `devDependencies`. The bundle build keeps everything in `dependencies`/`peerDependencies` external, so adding a package there means it won't be bundled. `overrides` forces newer `glob`/`minimatch` majors into `js-beautify`'s tree (only for `bcq-cli/ssr.cjs`), to clear `npm audit` warnings: its command-line tool/editorconfig code uses them, its `html()` function doesn't. Remove them once `js-beautify` itself depends on fixed versions.

## Working conventions

- Whenever you make a large change to the code (new component, architectural change, new build step/script, changed conventions), update this AGENTS.md (or the matching file in `docs/architecture/`, or `create-becquerel/AGENTS.md`) in the same change so it stays accurate. A new component with notable internals gets its own `docs/architecture/components/<kebab-name>.md`, listed under "Architecture notes" at the end of this file.
- The library is installed only through `create-becquerel` (user, 2026-12-30): the docs site, README, examples and `lib/ai` never show `npm install` of bcq-ui or the code that sets it up by hand (`createApp`, `RecycleScroller`, the style imports). Options for the `app.use(BcqUi)` a project already has are fine.
- `ideas/` holds write-ups of ideas under consideration or in progress, e.g. `ideas/create-becquerel.md` (the `create becquerel` project scaffolder, see `create-becquerel/AGENTS.md`; built since: Nuxt projects with `--nuxt`, the Options/Composition API choice with `--api`; planned: an agent skill for bcq-ui apps), `ideas/data-table.md` (`<bc-data-table>`: nothing open since server-side mode) and `ideas/new-components.md` (proposed new components, open items only: the `<bc-editor>` follow-ups from the 2026-12-11 proposals, a push mode for `<bc-layout>`'s sidebars, on hold until there is a use, and the 2026-12-30 proposals: `<bc-sortable>`, `<bc-kanban>` and `<bc-event-calendar>` with API sketches, a list of smaller ones) `ideas/site-search.md` (the site search: done; why there is no full-text index), `ideas/accessibility.md` (open accessibility and mobile follow-ups after 3.13.2: `<bc-split-btn>` on phones, docs-site and contrast issues from an axe-core run, remaining library gaps), `ideas/community-files.md` (CONTRIBUTING, SECURITY.md, the issue forms and pull request template in `.github/`: done, with the decisions) and `ideas/beyond-components.md` (open non-component features: tests, SSR/Nuxt, ways to announce new versions (the RSS feed is done), recipes, a launch plan (what sets the library apart, what to do before a big push, where to announce it, MadeWithVueJs included), the MCP server's follow-ups (built in `bcq-ui-mcp/`: an `.mcp.json` in new projects, slot and directive checks); the done ones (`this.$bcq`, global defaults, theming, the event bus, importable components, date/time helpers) are removed from it) and `ideas/hr-backoffice-app.md` (features of an HR / back-office app mapped to the components, for a possible demo app) and `ideas/event-bus.md` (done in 3.26.0: the library's own mitt-compatible `$emitter`, bus events in every component's events table) and `ideas/privacy.md` (the docs site has no privacy policy or imprint: what to do, the outside services it contacts) and `ideas/pedalboard.md` (open `<bc-pedalboard>`/`<bc-stomp-box>` follow-ups: checks, split follow-ups, board looks, a real tuner, presets, a Web Audio example, more unit types) and `ideas/model-viewer.md` (`<bc-model-viewer>`, a 3D model viewer on three.js, which stays outside the library: the first version is built; later features and open checks). Read the relevant one before working on such a topic and keep it updated with new decisions.
- `ideas/new-components.md` lists open items only: when a component or feature from it is done, remove its entry (follow-ups included, unless the user asks to keep them) in the same change, and update the summary of that file in the `ideas/` line above.
- Branches: `main` holds only released versions (what is on npm; the docs site deploys from it, and its "Open in StackBlitz" installs bcq-ui `^<package.json version>`, which must exist on npm). Work happens on `dev` (bigger features on their own branches off `dev`, merged back when done). A release: bump the versions and build on `dev` (the last step of `build:bundle` runs create-becquerel's sync: it sets the template's bcq-ui dependency to `^<library version>` and copies `lib/variables.css`, so the template is in the release commit; on `dev` it names the unreleased version until then) and commit, then `git checkout main && git merge --ff-only dev`, push, publish the library, then create-becquerel. Hotfixes go on `main` (patch version, publish) and are merged back into `dev` right away. Never commit unreleased work to `main`.

## Code style

Match the existing code; when in doubt, copy the nearest similar component or page. Patterns used throughout:

**Vue components**
- Options API only: no `setup()`, no `<script setup>`, no TypeScript in the library or docs site.
- Option order: `name`, `mixins`, `data`, `emits`, `watch`, `computed`, `props`, lifecycle hooks (`mounted`, ...), `methods`. Multi-line arrays even for one entry (`mixins: [\n    methods\n  ]`, `emits: [\n    'update:visible'\n  ]`).
- Library components: `name: 'BcName'`, `import methods from '../../mixins/methods'`, and `baseCss: this.componentBaseCss('<kebab-name>')` in `data`. Element ids come from `this.uuid()`, always with a prefix (e.g. `` id: `bc-tabs-${this.uuid()}` ``).
- Props: object form with `type` and `default` (array/object defaults as `default () { return [...] }`), no `default` when the value may be absent; keep them in alphabetical order. Common props keep their usual names and defaults: `color: 'primary'`, `variant`, `size`/`fontSize`, `fontWeight`, `roundness`, `elevation`, `disabled`, `inert`, `iconProvider: 'mdi'`.
- Two-way bindings are `v-model:<prop>` + `'update:<prop>'` events, never the plain `v-model`/`modelValue`.
- Docs pages: `name: 'PageBcName'`, mixins `props`, `methods`, `computed` from `src/mixins/*.js` (with `.js` extension), `config: null` in `data`, and `mounted () { this.init() }` loading `this.getPageMeta().then(data => { this.config = data.config })`.
- Demo controls (the dropdowns, sliders and checkboxes in a page's `<toolbar>`): lay them out with `<bc-grid :gutter="1">` (the space between the controls; no `p-1` on the columns) and one `<bc-grid-col>` per control, with every screen size set (`:xl :lg :md :sm :xs`, e.g. `4/4/4/6/12` for three dropdowns, `3/3/3/6/12` for four checkboxes), never a custom CSS grid or a flex row in a `<style>` block (five equal controls, which 12 columns can't give, go in a `<bc-auto-grid :max-columns="5">` inside a full-width column, as on the auto-grid page); see `src/pages/content/heading.vue` and `src/pages/ui/activity-heatmap.vue`. The toolbar right-aligns its content, so add `'text-left'` (or `'text-center'`) to columns holding checkboxes. A checkbox in the same row as a labeled dropdown or slider lines up with its field through `'align-content-end'` on its column, not a top margin (which would leave gaps when the columns stack on phones).

**CSS classes**
- Class lists are arrays, always: `:class="['p-1', 'text-center']"`, rarely a static `class="..."`. Conditionals inside arrays use `cond ? 'class' : null`.
- Root classes come from a `componentCssClasses` computed (others named `<part>CssClasses`) that starts with `this.baseCss` and uses the helpers from `src/bcq-ui/mixins/methods.js` (`makeFontSize`, `makeBorderRadius`, `makeUiColorVariant`, `makeElevation`, `makeFontWeight`, ...). Inline styles go in a `componentStyle` computed.
- Sub-element classes: `` `${baseCss}-<part>` `` (e.g. `bc-chip-icon-cell`).
- Layout/spacing/typography via utility classes; a `<style>` block (never `scoped`) only for what utilities can't do, with selectors prefixed by the component class (`.bc-tabs .bc-tabs-...`), dark-theme overrides under `.bc-app-theme-dark`, and colors/sizes from CSS variables in `variables.css`.
- CSS formatting: selector on its own line, opening `{` on the next line, one blank line between rules.

**Accessibility**
- Form controls with a custom look keep a native input carrying the semantics: visually hidden with the `sr-only` utility class (not `hidden`, which removes it from the keyboard and screen readers), inside a positioned label, with the focus ring drawn on the visible part (`input:focus-visible + ...` or `input:focus-visible + ...`, the input placed before the visible part; drawn with `box-shadow`, because `colors.css` has a global `[class*="outline"]` rule removing the outline (`!important`) of every element with "outline" in a class name, e.g. icons with `outline-none` or `mdi-*-outline`); see `<bc-checkbox>`, `<bc-radio>`, `<bc-switcher>`.
- `<bc-table-layout>` (and its rows/cells) renders `role="table"`/`row`/`cell`; where it is only layout inside a control, pass `role="none"` (the attribute overrides it).
- `<bc-icon>`/`<bc-svg-icon>` are `aria-hidden` unless given a `role`, a name, or used as a link/focusable element (`isDecorative()`, a method because `$attrs` isn't reactive; a focusable element must never be hidden), so icon-only controls need a name of their own; clickable icons are wrapped in a real `<button type="button">` with an `aria-label`/`title` (`-dismiss` buttons with reset styles in `<bc-alert>`, `<bc-snackbar>`, `<bc-dialog-box>`).
- Built-in texts for screen readers come from a `labels` prop merged over a `DEFAULT_LABELS` constant (`currentLabels`), so partial objects work for translations.
- Composite widgets follow the WAI-ARIA patterns with a roving tabindex (one Tab stop, arrow keys inside): `<bc-tabs>` (automatic activation: arrows select, Up/Down on `vertical` tabs, which are a flex row of the tab column (the table layout turned into a flex column by CSS) and the panels, horizontal again under `wrap-below` via `matchMedia`; the panels are the slot's elements, so `init()` sets their id/`aria-labelledby`), `<bc-rating>` (a radiogroup; the stars are in reverse DOM order for the hover rules, the keys follow the visual order), `<bc-btn-group>` with `exclusive` (a radiogroup of `role="radio"` buttons, `tabStopIndex`; otherwise `aria-pressed` toggle buttons, each a Tab stop; named by the user's `aria-label`). Modal overlays take the focus, trap Tab and return the focus on closing (`<bc-bottom-sheet>`, `<bc-dialog-box>`).
- Announcements: `<bc-alert>` is `role="alert"` for `ALERT_COLORS` (danger, caution) and `status` otherwise (`liveRole`; a status already on the page at load stays silent), `<bc-snackbar>`'s message cell is a live region (the snackbar is always rendered, which live regions need), `<bc-loading-overlay>` a status with sr-only text while visible. Never put `aria-busy` on a live region: it holds back its announcements.
- Form fields: inputs are named by their visible label only (`aria-labelledby` the label's id; `<bc-text-field>` wraps everything in a `<label>`, which would add the hint and slots to the name) and described by the hint (`aria-describedby`); `<bc-text-field>` sets `aria-invalid` on `error`. Components setting an `aria-label` on a text field/slider input themselves (pickers, color picker) still work: `aria-labelledby` is only set when the field has a `label`.
- `<bc-btn>`: keyboard focus is a `:focus-visible` ring as `box-shadow` (theme text color with a gap in the theme background; inset inside `<bc-btn-group>`, which clips its rounded ends), replacing the elevation shadow while focused. An icon-only button has no name of its own (icons are hidden), so library components always pass `aria-label`/`title` to them; while `loading` the label is hidden with `opacity` (not `visibility`, which would drop the name) and the button is `aria-busy`. Hidden-but-rendered items (`<bc-speed-dial>` closed) are `inert`.
- `<bc-list>`/`<bc-list-item>` are a layout table with `role="none"`: link items stay links, others are plain content. `<bc-list-item-content-title>`/`-sub-title` truncate (default) as a grid with one `minmax(0, max-content)` column around a `-text` element: a table never gets narrower than its content's minimum width, so this way menus sized by their items keep the whole text and narrower lists cut it with an ellipsis. Fill them through the slot (`{{ }}`), not `v-text`, which replaces the inner element (the text is then only clipped). `<bc-layout>`'s sidebar toggles are buttons (`aria-expanded`, `aria-controls` the named `<aside>`); when a sidebar hides, its toggle moves to the header, so `toggleSidebar()` moves the focus to the shown one by id.
- Progress/values: `<bc-progressbar>`'s track is a `progressbar` (min 0, max `comparator`), `<bc-meter-group-item>` a `meter` from 0 to 100 read from its CSS-width `value`. Landmarks: `<bc-pager>` and `<bc-breadcrumbs>` are `role="navigation"` named through `labels`.

**JavaScript**
- 2-space indent, single quotes, no semicolons, space before function parentheses (`data () {`, `init () {`, `install (Vue, opts = {}) {`).
- `const` by default, `let` only when reassigned, never `var`. `parseInt(x, 10)` with the radix.
- Promises with `.then()` rather than `async`/`await`. `forEach`/`map`/`filter` rather than `for` loops.
- Comments are lowercase, short and explain why (`// own copy of visible-columns: ...`); `// @todo ...` for open items.
- Docs-site UI strings come from `src/helpers/en.js` (`getLang`/`this.$lang`), icon names from `src/helpers/icons.js` (`this.$icons`, MDI names without the `mdi-` prefix).

**JSON docs data** (`public/data/pages/**.json`): 2-space indent, prop rows as `["Type", required, default, "description"]` on one line, HTML (`<code>`, `<a ... v-link>`) allowed in descriptions. Edit these files as text, not by re-serializing, so the formatting is preserved.

## Commands

```sh
npm run dev          # vite dev server for the docs site
npm run build        # the one full build: changelog copy, release-notes.json and changelog.rss, About pages (bcq:about), variables.css copy, docs site (dist/, incl. sitemap), llms.txt, SSR'd snapshots, then build:bundle (types + npm bundle)
npm run preview      # preview the production build
npm run build:bundle # check the local registrations, then build the npm bundle -> lib/bcq-ui[.min].js (ESM) + lib/bcq-ui[.min].css + lib/variables.css + lib/bcq-ui[.min].d.ts + lib/web-types.json + lib/resolver.js + lib/phone-countries.js + lib/model-viewer-engine.js; last, sync the create-becquerel template
npm run dev:bundle   # build the bundle, then run the docs site against it instead of the sources (BCQ_BUNDLE=full for the non-minified files)
npm run bcq:create   # interactive scaffolder for a new UI component (see below)
npm run bcq:types    # regenerate src/bcq-ui-components.d.ts (component types) from the .vue files; also runs in build:bundle
npm run bcq:web-types # regenerate lib/web-types.json (JetBrains IDE completion/docs for components and directives); part of build:bundle
npm run bcq:resolver # regenerate lib/resolver.js + .d.ts (the unplugin-vue-components resolver, exported as ./resolver); last step of build:bundle
npm run bcq:ai-docs  # regenerate lib/ai/ (the reference for AI coding assistants in apps using the library); last step of build:bundle
npm run bcq:registrations # check that every component registers the bc-* components and directives its template uses; first step of build:bundle, which fails on a missing one
npm run bcq:import-check # import both bundles in Node (no document/window while loading, for SSR); part of build:bundle, which fails on a crash
npm run bcq:phone-data # update src/bcq-ui/data/phone-countries.js (the optional numbering data for <bc-phone-input>, exported as ./phone-countries) from libphonenumber; by hand now and then, needs the internet, not part of build
npm run bcq:thumbnail -- <kebab-name> [--force] # random 1200x630 social-sharing PNG -> public/images/thumbnails/<kebab-name>.png; also runs in bcq:create
npm run bcq:screenshot --<kebab-name> [--<kebab-name> ...] | --all # replace a page's thumbnail with its title + first demo card (needs Google Chrome; not part of build)
npm run bcq:changelog # copy public/data/components-md/CHANGELOG.md over the root CHANGELOG.md; first step of build
npm run bcq:release-notes # parse that changelog into public/data/release-notes.json (src/helpers/release-notes.js), read by the release notes and home pages, and public/changelog.rss (the RSS feed of the newest 20 versions, linked in the sidebar footer); second step of build, and the dev server rewrites it whenever the changelog changes
npm run bcq:about     # copy CODE_OF_CONDUCT.md, SECURITY.md and LICENSE into the About pages and write public/data/contributors.json (with each person's commits per day) from the git history (kept when there is no git, e.g. in the Docker build); part of build
npm run bcq:variables # copy src/bcq-ui/styles/variables.css to public/code/variables.css; third step of build
npm run bcq:llms     # regenerate dist/llms.txt from public/data/pages-md
npm run bcq:ssr      # regenerate static SSR'd HTML snapshots in snapshots/
npm run bcq:docs-check # report differences between the docs tables (public/data/pages/**.json) and the components, then ask whether to fix them
npm run bcq:docs-fix   # the same, fixing without asking (docs-check.cjs --fix)
```

How `bcq-cli/docs-check.cjs`, the thumbnail and the screenshot tools work: `docs/architecture/tooling.md`.

These commands and the workflow for adding a component are documented for developers on the docs site's "Developing the Library" page (`public/data/pages-md/getting-started/development.md`, its command cheat sheet in `public/code/development.md`); the README's Tools section is only a short list linking there. When adding or changing a command, update that page (and the README list).

There is no test suite and no lint script configured in `package.json`; don't invent `npm test`/`npm run lint` invocations.

## Architecture

### Component library (`src/bcq-ui/`)

- `src/bcq-ui/components/<kebab-name>/` — one folder per component, each with `index.js` (only `import X from './x.vue'` + `export default /*#__PURE__*/ withAppDefaults(X)` (see `docs/architecture/app-defaults.md`): no `install` property, an assignment to the component is a side effect that would keep it in every bundle) and `<kebab-name>.vue`. All components are re-exported from `src/bcq-ui/components/index.js` and registered by name (`app.component(c.name, c)`) by the installer `src/bcq-ui/components/bcq-ui.js`, which `src/bcq-ui/index.js` imports directly (it is not exported from `components/index.js`).
- **Importable components** (tree-shaking): besides `app.use(BcqUi)` (unchanged, everything global), `src/lib.js` re-exports every component and directive by name (`export * from './bcq-ui'`: `import { BcBtn, vTooltip } from '@martin.ivanov.brandcompete/bcq-ui'`), and apps can auto-import them with `unplugin-vue-components` + `lib/resolver.js` (`BcqUiResolver()`, `exports['./resolver']`, generated by `bcq-cli/resolver.cjs` from the component names and `directives/index.js`; directives resolve PascalCase without the v, `ScrollLock` → `vScrollLock`). This only works because every component **registers the bc-* components and directives its template uses in its own `components`/`directives` options** (import the `.vue` file, `import BcIcon from '../icon/icon.vue'`, directives from `../../directives/<name>.js` as `directives: { scrollLock: ScrollLock }`; `components` comes right after `name`, then `directives`); global registration can't be relied on. `bcq-cli/registrations.cjs` (`npm run bcq:registrations`, first step of `build:bundle`) fails on a missing one (tags, `<Bc*>`, quoted `'bc-x'` names in `:is`, `v-*` of the library's directives). The library has no module-level side effects (keep it so; `sideEffects` in `package.json` lists only CSS). The CSS stays one file. `RecycleScroller` is still a global component the app registers (unchanged). Measured on 2026-12-14: an app with 14 everyday components went from 168 to 60 KB gzipped JS.
- `src/bcq-ui/directives/` — directives (`v-ripple`, `v-tooltip`, `v-liquid-glass`, `v-intersect`, `v-click-outside`, `v-shortcut`, `v-mask`, etc.), registered globally in `bcq-ui.js` and exported by name (`v` + PascalCase) from `directives/index.js`.
- `src/bcq-ui/mixins/methods.js` — low-level CSS-class/style builder helpers used inside component `.vue` files (e.g. `componentBaseCss`, `makeElevation`, `makeBorderRadius`). Don't confuse this with `src/mixins/*` (below), which is docs-site-only.
- `src/bcq-ui/styles/` — plain CSS utility files (spacing, flexbox, grid, typography, colors, elevation, etc.), all imported from `src/bcq-ui/index.js`. Components compose these utility classes rather than writing component-scoped styles for layout/spacing.
- Components use the event bus through the `getEmitter()` method of `mixins/methods.js`, never `this.$emitter`; every bus event is listed in `public/data/pages/api/event-bus.json` (details: `docs/architecture/event-bus.md`). Form fields share their validation through `mixins/validation.js` (`docs/architecture/validation.md`).
- Components commonly build their root CSS class list in a `componentCssClasses` computed property from props (`color`, `variant`, `size`, `roundness`, `elevation`), following the `bc-<name>`, `bc-<name>-<variant>` naming convention.

### Docs/demo site (everything else in `src/`)

- `src/main.js` — app entry; installs `BcqUi` (which creates the event bus, `this.$emitter`; the site sets none of its own), Pinia, Vue Router and Axios/VueAxios.
- `src/helpers/router.js` — one route per demo page under `src/pages/<category>/<kebab-name>.vue` (categories `content`, `ui`, `forms`, `directives`, `api`, `getting-started`, `about`), lazy-loaded; code reading `this.$router.options.routes` uses route metadata only, never `component`. Details, and the other docs-site internals: `docs/architecture/docs-site.md`; the home page: `docs/architecture/home-page.md`.
- `src/helpers/meta.js` — per-page SEO/meta metadata, sourced from `public/data/pages/<category>/<kebab-name>.json`.
- `src/helpers/config.js`, `src/helpers/en.js`, `src/helpers/icons.js` — global config, i18n strings (`this.$lang`), icon name map (`this.$icons`) exposed as global properties.
- `src/mixins/{props,methods,computed}.js` — shared mixins for docs-site pages/components (distinct from `src/bcq-ui/mixins/*`, which belongs to the library).
- `src/stores/page.js` — Pinia store holding the current page's metadata (populated via `getPageMeta()` in `src/mixins/methods.js`, which fetches `public/data/pages/**.json`).
- `public/data/pages-md/<category>/<kebab-name>.md` — the actual documentation prose/markdown rendered on each demo page.
- `public/code/<kebab-name>.md` — code snippets shown in the "code" tab of a demo page. They show a component's API (`:block="Boolean"`), so they don't run.
- `sitemap.json` — flat list of routes, consumed by `vite-plugin-sitemap` at build time.

### Adding a new UI component

Run `npm run bcq:create`, pick a category (`content`/`ui`/`forms`), a `SentenceCase` name and one or two purpose tags (`src/helpers/page-tags.js`; the first decides the page's sidebar branch). The category is picked with the arrow keys and the name is validated (SentenceCase letters only, must not already exist); prompts use `@inquirer/prompts` (v7, devDependency; v8 needs Node 22). This scaffolds the component folder, its demo page, its `pages-md` doc, its `pages/*.json` meta, its `code/*.md` snippet and a minimal runnable example `public/examples/<category>/<kebab-name>.vue` (`example.vue.md`, already listed in the meta's `codeFiles` by `page.json.md`) from templates in `bcq-cli/templates/`, generates a random social-sharing thumbnail `public/images/thumbnails/<kebab-name>.png` (via `createThumbnail()` from `bcq-cli/thumbnail.cjs`; skipped if one already exists), and registers the component in `src/bcq-ui/components/index.js` (`export { default as BcName } from './kebab-name'`, inserted alphabetically; `BcApp` stays pinned at the top), and registers the demo page in `src/helpers/router.js` (the lazy `const PageBcName = () => import(...)` line and a route `{ path: '/<category>/<kebab-name>', render: true, icon: 'home', meta: meta.<camelName>, ... }`, both inserted alphabetically within the category), and exports its meta from `src/helpers/meta.js` (`export { meta as <camelName> } from '../../public/data/pages/<category>/<kebab-name>.json'`, alphabetically within the category), and adds `/<category>/<kebab-name>` to `sitemap.json` (alphabetically within the category, line-based to keep the file's formatting). The name prompt also refuses names whose docs page/meta/snippet files already exist. `dryRun` at the top of `bcq-cli/create.cjs` disables all writes. The script then prints the remaining manual steps (also in `bcq-cli/templates/manual-tasks.md`):

1. Replace the route's placeholder `icon: 'home'` in `src/helpers/router.js` with a fitting MDI name (it shows in the sidebar navigation, the page title, the category pages, the sitemap and the home page marquee; e.g. `map-outline` for the svg map, `marker` for highlight).
2. Once the demo is done, replace the random thumbnail with a screenshot (`npm run bcq:screenshot --<kebab-name>`).
3. Extend the generated runnable example `public/examples/<category>/<kebab-name>.vue` (see the runnable examples in `docs/architecture/docs-site.md`).
4. Update Becquerel's numbers on the library comparison page (`public/data/pages/about/comparison.json`): the component count (`Components and their parts`) is the one `build:bundle` prints for `lib/web-types.json`; `Components without their parts` goes up by one too, unless the new name extends another component's (`BcCardTitle`, `BcCard`); the sizes are those of `lib/bcq-ui.min.js` and `.min.css` (`gzip -9`, 1 KB = 1000 bytes; the CSS size is also in the text, `public/data/components-md/comparison.md`).

### Build outputs

- The changelog is maintained only in `public/data/components-md/CHANGELOG.md` (shown on the docs site); `bcq-cli/changelog.cjs` copies it over the root `CHANGELOG.md` at the start of `npm run build`. Never edit the root `CHANGELOG.md` directly. Release notes have one bullet point per component (`* bc-name: ...`), with all of that component's changes in the version merged into it; keep each bullet short (one or two sentences: the new props/features by name and user-visible changes, no implementation details or full explanations, which belong in the docs); changes that aren't about one component (utility classes, types) get a bullet each. The changelog covers the library (and its packages) only: no entries for the docs site. Component and directive names (`bc-range-slider`, `v-ripple`) are linked to their docs pages when shown, on the release notes page (`section-md`'s `link-components`, from the router's rendered routes) and in its snapshot (from `sitemap.json`), by `linkComponentNames()` in `src/helpers/changelog-links.js`: sub-components go to the longest name with a page (`bc-card-title` → `/ui/card`), components documented on a page of another name through `OTHER_PAGES` (`bc-confirm-dialog` → `/api/messages-and-dialogs`), each name is linked once per bullet, never inside `<code>`/links, and names without a page (`v-model`, CSS variables like `--bc-popover-anchor-x`) stay text; so write names plainly, without backticks, to get links.
- Generated files, never edited by hand: `lib/**`, the root `CHANGELOG.md`, `public/data/release-notes.json`, `public/changelog.rss`, `public/code/variables.css`, `public/data/pages-md/about/code-of-conduct.md`, `security.md` and `license.md` (copies of the root `CODE_OF_CONDUCT.md`, `SECURITY.md` and `LICENSE`: edit those), `public/data/contributors.json`, `src/bcq-ui-components.d.ts`, `src/bcq-ui/data/phone-countries.js`, `snapshots/`, `dist/`. How each is built: `docs/architecture/build.md`.
- `lib/` holds only the generated npm bundle files. The readable pass of `build:bundle` empties it first, so never put hand-written files there.
- `lib/` is build output but is committed to git and must always be present and up to date. It is regenerated by `npm run build:bundle`, which also runs at the end of `build`, in `dev:bundle` and in `prepublishOnly`. After changing anything under `src/bcq-ui/`, rebuild it before committing. Pull requests from contributors are the exception: they leave `lib/` out (`CONTRIBUTING.md`), and the maintainers rebuild and commit it on `dev` after merging. The docs site itself does not import it (it uses `src/lib.js`), except in `dev:bundle` mode.

## Architecture notes

Read the matching file before changing one of these parts (paths from the repository root):

- `docs/architecture/app-defaults.md`: app defaults (withAppDefaults, BcqDefaults)
- `docs/architecture/bcq-api.md`: this.$bcq and `<bc-confirm-dialog>`
- `docs/architecture/build.md`: build outputs: hashed file names, SSR snapshots, the npm bundle, types, web-types, lib/ai, banners, entry points, variables.css, dev:bundle
- `docs/architecture/composition-samples.md`: the Composition API tabs of the code samples (converted in the browser)
- `docs/architecture/date-helpers.md`: date and time helpers (`utils/dates.js`)
- `docs/architecture/docs-site.md`: docs site internals: router, sidebar tree by purpose (page tags), site search, keyboard and screen readers, install-bcq, documentation tables, the api category, runnable examples and StackBlitz, flag icons
- `docs/architecture/event-bus.md`: the event bus (createEmitter, getEmitter)
- `docs/architecture/home-page.md`: the docs site home page (`src/pages/index.vue`)
- `docs/architecture/ssr.md`: server-side rendering of the library (imports, ids, reactive styles, router links, known hydration differences)
- `docs/architecture/theming.md`: theming (createTheme, the theme builder, the CSS variables editor)
- `docs/architecture/tooling.md`: bcq-cli tools: docs-check, thumbnail, screenshot
- `docs/architecture/validation.md`: shared form validation (`mixins/validation.js`) and `<bc-async-form>` checks
- `create-becquerel/AGENTS.md`: the `create becquerel` scaffolder and its template
- `bcq-ui-mcp/AGENTS.md`: the MCP server for AI coding assistants

Components and directives, `docs/architecture/components/<file>.md`:

- `activity-heatmap.md`: `<bc-activity-heatmap>`
- `auth-form.md`: `<bc-auth-form>`
- `auto-grid.md`: `<bc-auto-grid>`, vs. `<bc-grid>` and `<bc-table-layout>`
- `ajax-bar.md`: `<bc-ajax-bar>`
- `audio-player.md`: `<bc-audio-player>`
- `autocomplete.md`: `<bc-autocomplete>`
- `bottom-navigation.md`: `<bc-bottom-navigation>`
- `bottom-sheet.md`: `<bc-bottom-sheet>`
- `calendar.md`: `<bc-calendar>`, `calendar/dates.js`
- `carousel.md`: `<bc-carousel>`, `<bc-carousel-slide>`
- `chart.md`: `<bc-chart>`, `utils/svg-export.js`
- `chat-message.md`: `<bc-chat-message>`, `<bc-chat-typing>`
- `checkbox-group.md`: `<bc-checkbox-group>`
- `chip-group.md`: `<bc-chip-group>`, `<bc-chip>` selected
- `chmod.md`: `<bc-chmod>`, `chmod/mode.js`
- `chord-diagram.md`: `<bc-chord-diagram>`, `chord-diagram/chord.js`, `utils/pluck.js` (synthesized strings)
- `circular-progress.md`: `<bc-circular-progress>`
- `click-outside-and-shortcut.md`: `v-click-outside`, `v-shortcut`
- `code-block.md`: `<bc-code-block>`, `code-block/lines.js`
- `color-picker.md`: `<bc-color-picker>`
- `command-palette.md`: `<bc-command-palette>`, `command-palette/search.js`
- `context-menu.md`: `<bc-context-menu>`
- `copy-btn.md`: `<bc-copy-btn>`
- `countdown.md`: `<bc-countdown>`
- `data-table.md`: `<bc-data-table>`, RecycleScroller in `<bc-dropdown>`
- `date-picker.md`: `<bc-date-picker>`, the picker-field mixin
- `date-time-picker.md`: `<bc-date-time-picker>`
- `description-list.md`: `<bc-description-list>`
- `diff-viewer.md`: `<bc-diff-viewer>`, `diff-viewer/diff.js`
- `dropdown.md`: `<bc-dropdown>`
- `editor.md`: `<bc-editor>`
- `fab.md`: `<bc-fab>`
- `fieldset.md`: `<bc-fieldset>`
- `grid.md`: `<bc-grid>`, `<bc-grid-col>`
- `guitar-tuner.md`: `<bc-guitar-tuner>`, `utils/tuning.js` (shared with `<bc-chord-diagram>`)
- `highlight.md`: `<bc-highlight>`
- `image-compare.md`: `<bc-image-compare>`
- `image-cropper.md`: `<bc-image-cropper>`, `image-cropper/crop.js`
- `image-loupe.md`: `<bc-image-loupe>`
- `inline-edit.md`: `<bc-inline-edit>`
- `json-viewer.md`: `<bc-json-viewer>`, `json-viewer/json.js`
- `knob.md`: `<bc-knob>`
- `layout.md`: `<bc-layout>`
- `lightbox.md`: `<bc-lightbox>` (built on `<bc-carousel>`)
- `loading-overlay.md`: `<bc-loading-overlay>`
- `marquee.md`: `<bc-marquee>`
- `mention.md`: `<bc-mention>`, `mention/caret.js`
- `model-viewer.md`: `<bc-model-viewer>`, the separate `engines/model-viewer-engine.js` (three.js)
- `number-field.md`: `<bc-number-field>`
- `number-ticker.md`: `<bc-number-ticker>`
- `org-chart.md`: `<bc-org-chart>`
- `parallax.md`: `<bc-parallax>`, `<bc-parallax-layer>`
- `particles.md`: `<bc-particles>`, `<bc-confetti>`
- `pedalboard.md`: `<bc-pedalboard>`, `<bc-stomp-box>`, `<bc-pedalboard-split>`
- `phone-input.md`: `<bc-phone-input>`, `phone-input/phone.js`, the separate `data/phone-countries.js`
- `popover.md`: `<bc-popover>`, `v-scroll-lock`
- `pricing-table.md`: `<bc-pricing-table>`, `<bc-pricing-plan>`
- `pull-to-refresh.md`: `<bc-pull-to-refresh>`
- `qr-code.md`: `<bc-qr-code>`, `qr-code/encoder.js`
- `relative-time.md`: `<bc-relative-time>`
- `schema-form.md`: `<bc-schema-form>`
- `scratch-card.md`: `<bc-scratch-card>`, `scratch-card/scratch.js`
- `scroll-progress.md`: `<bc-scroll-progress>`
- `scrollspy.md`: `<bc-scrollspy>`
- `secret.md`: `<bc-secret>`, `secret/mask.js`
- `segmented-control.md`: `<bc-segmented-control>`
- `shortcut-input.md`: `<bc-shortcut-input>`
- `signature-pad.md`: `<bc-signature-pad>`
- `sparklines.md`: `<bc-sparklines>`
- `split-btn.md`: `<bc-split-btn>`
- `speed-dial.md`: `<bc-speed-dial>`
- `splitter.md`: `<bc-splitter>`, `<bc-splitter-pane>`
- `status-dot.md`: `<bc-status-dot>`, `<bc-avatar>` status
- `stepper.md`: `<bc-stepper>`, `<bc-stepper-step>`
- `svg-map.md`: `<bc-svg-map>` (maps from the svg-maps packages, loaded from a CDN)
- `swipeable-list.md`: `<bc-swipeable-list>`, `<bc-swipeable-list-item>`
- `system-bar.md`: `<bc-system-bar>`
- `tabs.md`: `<bc-tabs>`, `<bc-tabs-panel>`
- `terminal.md`: `<bc-terminal>`
- `text-field.md`: `<bc-text-field>` masks, password extras
- `theme-toggle.md`: `<bc-theme-toggle>`
- `time-picker.md`: `<bc-time-picker>`, `time-panel.vue`
- `timeline.md`: `<bc-timeline>`
- `toolbar.md`: `<bc-toolbar>` and its parts
- `tooltip.md`: `<bc-tooltip>`
- `tour.md`: `<bc-tour>`
- `transfer.md`: `<bc-transfer>`
- `tree-select.md`: `<bc-tree-select>`
- `treeview.md`: `<bc-treeview>`
- `upload.md`: `<bc-upload>`
- `video-player.md`: `<bc-video-player>`, `utils/media.js` (shared with `<bc-audio-player>`)
- `watermark.md`: `<bc-watermark>`
- `weekly-hours.md`: `<bc-weekly-hours>`, `weekly-hours/hours.js`
