# create-becquerel

Scaffold a new Vue 3 + Vite project, or a [Nuxt](https://nuxt.com) one, with [Becquerel UI](https://bcq-ui.brandcompete.com/) already installed and configured.

```sh
npm create becquerel@latest my-app
pnpm create becquerel my-app
yarn create becquerel my-app
bun create becquerel my-app
```

Use `.` as the folder name to scaffold into the current folder, or leave it out to be asked for a name.
The name is turned into a valid npm package name (`My Café App!` -> `my-cafe-app`) and used for the folder, `package.json`, the header of the starter page and the page title.
The dependencies are installed with the package manager you ran the command with.

## Options

| Option | Description |
|---|---|
| `--theme <dark\|light>` | theme of the new app (`dark` in `App.vue`'s `data`), without asking; default `dark` |
| `--layout <areas>` | the `<bc-layout>` areas of `App.vue`, without asking: any of `header`, `left`, `right`, `footer`, comma-separated (`--layout header,left,footer`), or `none` for no `<bc-layout>` (the page renders in a plain `<main>`); default `header,left` |
| `--ts` | TypeScript project (`.ts` files, `<script lang="ts">`, `tsconfig.json`, type check with `vue-tsc` in `build`) without asking |
| `--js` | JavaScript project without asking (the default) |
| `--api <options\|composition>` | the API style of the project's components, without asking: Options API (the default, as in the library's docs) or Composition API (`<script setup>`) |
| `--nuxt` | Nuxt project (server-side rendering) instead of Vue 3 + Vite, without asking; vue-router is always part of Nuxt, so `--router` and `--no-router` don't apply. The newest Nuxt needs Node.js 22.22.3, 24.15 or 26 and later; with an older Node npm installs an older Nuxt 4 |
| `--no-nuxt` | Vue 3 + Vite project without asking (the default) |
| `--router` | add vue-router (`src/router/index.js`, the hello-world page becomes the `/` route) without asking |
| `--no-router` | don't add vue-router |
| `--axios` | add axios + vue-axios (`app.use(VueAxios, axios)`, then `this.axios` / `this.$http` in components; `vite.config` hides vue-axios's harmless CommonJS build warning) without asking |
| `--no-axios` | don't add axios + vue-axios |
| `--pinia` | add Pinia (`app.use(createPinia())`, an example counter store in `src/stores/` shown on the hello-world page) without asking |
| `--no-pinia` | don't add Pinia |
| `--auto-import` | import only the Becquerel UI components and directives the templates use (`unplugin-vue-components` with the package's resolver in `vite.config`, no `app.use(BcqUi)`), for a smaller bundle, without asking (the prompt's default) |
| `--no-auto-import` | register every component with `app.use(BcqUi)` |
| `--install` | install dependencies without asking |
| `--no-install` | skip installing dependencies |
| `--git` | initialize a git repository (`git init` only, no first commit) without asking; skipped when git is missing or the folder is already inside a repository |
| `--no-git` | don't initialize a git repository |
| `-f`, `--force` | empty the target folder if it is not empty (keeps `.git`) |
| `-h`, `--help` | show the help |
| `-v`, `--version` | show the version |

## What you get

- `src/main.js` with Becquerel UI and everything it needs: the `this.$emitter` event bus and `this.$bcq` (both created by `app.use(BcqUi)`), Material Design Icons
  (`@mdi/font`) and `RecycleScroller` (`vue-virtual-scroller`, used by `<bc-dropdown>`).
- `src/styles/variables.css`: the theme variables (colors, fonts, etc.), ready to customize.
- `src/App.vue`: a `<bc-layout>` with the chosen areas (header with the project name, left and right sidebars, footer;
  only the chosen slots are kept, as the layout shows an area whenever its slot is passed) and `src/pages/hello-world.vue`
  in the main area (or no layout, the page in a plain `<main>`),
  which lists what was installed (Vue, Vite, Becquerel UI and the chosen options), tries `this.$bcq.snackbar()` and
  `confirm()` and shows the Pinia example if chosen. After the layout, the app-wide components `this.$bcq` talks to:
  `<bc-snackbar>`, `<bc-notification>`, `<bc-loading-overlay event-bus>` and `<bc-confirm-dialog>`.
- `AGENTS.md` for AI coding assistants, pointing them at the reference shipped in the library
  (`node_modules/@martin.ivanov.brandcompete/bcq-ui/lib/ai/`) and describing the project as created (the chosen
  options, TypeScript, the package manager's commands), and a `CLAUDE.md` for Claude Code importing
  `AGENTS.md` and the reference's `README.md`, so both are loaded at the start of every session.

### With `--api composition`

The same project with `<script setup>` in every component. `useBcq()` and `useEmitter()` from the library take the place of
`this.$bcq` and `this.$emitter`, the Pinia example is a setup store, and axios is an instance in `src/http.js` to import,
without vue-axios, which only adds `this.axios`. The library itself is the same: props, events and slots work as in the docs,
whose examples are written with the Options API.

### With `--nuxt`

The same starter app as a Nuxt 4 project: `nuxt.config.js` (style sheets, modules), `app/plugins/bcq-ui.js` (the library, on
the server and in the browser), `app/assets/css/variables.css`, `app/app.vue` (the layout around `<NuxtPage />`) and
`app/pages/index.vue`. Theme, layout, TypeScript (checked with `nuxt typecheck`), axios (as `this.$axios`, from
`app/plugins/axios.js`), Pinia (`@pinia/nuxt`) and auto-import work
as above; `AGENTS.md` adds the rules of server-side rendering.

With axios, build the app with Node.js 22 or later: Nuxt's build on Node.js 20 misses a file axios needs, and the built server
answers with errors (the CLI warns about it).

On the first `npm run dev` Nuxt asks in the terminal whether it may collect anonymous usage data. It prints the address before
that, but pages load only after you answer. `NUXT_TELEMETRY_DISABLED=1 npm run dev` skips the question and turns the collection off.

## Development (in the bcq-ui repository)

- `template/` is a normal, runnable Vite project and exactly what new projects get:

  ```sh
  cd create-becquerel/template
  npm install
  npm run dev
  ```

  Its `jsconfig.json` puts all of `src` into one project for the editor: without it, VS Code's Vue extension gives
  each file a project of just its own imports, so only `main.js` sees bcq-ui's types and `.vue` files get no
  autocomplete for `<bc-*>` components.

  When copying it, the CLI skips `node_modules`, `dist` and lockfiles, renames `_gitignore` to `.gitignore`
  (npm strips `.gitignore` from published packages) and sets the package name.
- TypeScript (`convertToTypeScript()` in `index.js`) is applied last, to whatever the template and features produced:
  it copies `overlays/typescript/` (`tsconfig.json`, `src/env.d.ts`; `jsconfig.json` is deleted), renames the `.js` files in `TS_RENAMED_FILES` to
  `.ts` (and updates mentions of their paths), turns every `<script>` into `<script lang="ts">` with `defineComponent()`,
  adds `typescript` + `vue-tsc` and runs `vue-tsc --noEmit` before `vite build`. With axios it also copies
  `overlays/typescript-axios/` and maps `vue-axios` to those types in `tsconfig.json` (see the comment in that file).
- Optional features (`FEATURES` in `index.js`) are applied on top of the base template: the files in
  `overlays/<name>/` are copied over the project, `dependencies` are added to its `package.json`, and `edits`
  (`[find, replace]` pairs) are applied to its files, e.g. the router feature replaces
  `<page-hello-world />` in `App.vue`'s main slot with `<router-view />`. Features add their lines to
  `hello-world.vue` before the `<!-- installed options -->` and `<!-- examples -->` anchor comments, which the CLI
  removes afterwards. If a `find` text is missing
  (because the template changed), scaffolding fails with an error naming the feature and file, so keep the template
  and the edits in sync. Overlays aren't runnable on their own; test them by scaffolding, e.g.
  `node index.js playground/my-app --router` (`playground/` is git-ignored).
- The Composition API (`--api composition`) uses the same templates: `convertToComposition()` replaces the scripts of the app
  and the page before the features are applied, a feature's `composition` holds what it does differently (`edits` replace
  the feature's own per file), and `finishComposition()` rewrites `this.$bcq` and the like in comments, `AGENTS.md` and `README.md` last.
- `template-nuxt/` is the same for `--nuxt`. `PROJECTS` in `index.js` says where the parts the CLI edits are in each
  template, `NUXT_FEATURES` holds its features and `overlays/typescript-nuxt/` its TypeScript files.
- `npm run sync` (also runs before `npm publish`) sets the bcq-ui version in both templates' `package.json` to
  `^<version of the root package.json>` and copies `lib/variables.css` into both.
- Try the whole flow without publishing:

  ```sh
  node create-becquerel/index.js /path/to/my-app
  # or exactly as users get it:
  cd create-becquerel && npm pack
  npx --package=/path/to/create-becquerel-1.0.0.tgz create-becquerel /path/to/my-app
  ```

- Publish: `cd create-becquerel && npm publish`. Versioned independently from the library.
