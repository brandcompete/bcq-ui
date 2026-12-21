# Idea: `npm|pnpm|yarn|bun create becquerel` project scaffolder

Status: **published** (latest 1.2.8; the template is on `bcq-ui ^3.11.0`). How it works: `create-becquerel/AGENTS.md` and
`create-becquerel/README.md`. This file keeps the background, the planned features and what is still open; the
history of what was built is in git.

## How `create` commands work

- `pnpm create <name>` (same for `npm create` / `npm init`, `yarn create`, `bun create`) is only a naming
  convention: it downloads the npm package `create-<name>` into the package manager's cache (like `pnpm dlx` / `npx`)
  and runs its `bin` script in the current folder. Nothing is installed globally, and the user always gets the latest version.
- So the scaffolder is **a separate, ordinary npm package**, a CLI tool (has `bin`), never imported by anyone and
  not added to the generated project. The generated project depends on `@martin.ivanov.brandcompete/bcq-ui` as usual.
- The command only exists once the package is **published to npm** (or a private registry + `.npmrc`); before that it 404s.
- Name mapping:

  | Command | Package |
  |---|---|
  | `pnpm create becquerel` | `create-becquerel` |
  | `pnpm create @scope` | `@scope/create` |
  | `pnpm create @scope/becquerel` | `@scope/create-becquerel` |

- Usage the script should support:

  ```sh
  pnpm create becquerel my-app   # creates ./my-app
  pnpm create becquerel .        # scaffolds into the current (empty) folder
  pnpm create becquerel          # asks for the name
  ```

## Package managers

The same package works with npm, pnpm, yarn and bun; the CLI detects the one that ran it from
`process.env.npm_config_user_agent` and installs and prints next steps with it. pnpm (and yarn Plug'n'Play) are
strict: a project can only import what its own `package.json` declares, which is why the template declares `mitt`,
`@mdi/font` and `vue-virtual-scroller` itself.

## Layout areas (built, 2026-12-22)

A "Layout areas" multiselect (`--layout header,left,right,footer` / `--layout none`), default header + left sidebar.
Before it, every project got empty left and right sidebars and an empty footer: the template passes every
`<bc-layout>` slot with a comment, and the layout shows an area whenever its slot is passed. The main area is always
there; no area at all means no `<bc-layout>` (a plain `<main>`). Details: `create-becquerel/AGENTS.md`.

## Open

- Not tested yet: yarn, bun, Windows, the interactive prompts in a real terminal (npm and pnpm are).
- `vue-virtual-scroller` is pinned to `^2.0.0`; 3.x exists but is untested with `<bc-dropdown>`/`<bc-data-table>`.
- The getting-started install commands (`public/code/install-bcq-ui.md`) show npm only; one command per package
  manager would help pnpm/yarn/bun users adding the library to an existing project.
- A script pointing the template at this repo's local `lib/` bundle, to check it against unreleased library changes.
- A CI job: on each library release, scaffold a project and run `install` + `build`.

## Testing and publishing
- Local test without publishing:

  ```sh
  cd create-becquerel && npm pack                 # -> create-becquerel-1.0.0.tgz
  mkdir /tmp/test-app && cd /tmp/test-app
  pnpm dlx /path/to/create-becquerel-1.0.0.tgz .   # or: npx, yarn dlx, bunx with the same path
  pnpm i && pnpm dev && pnpm build
  ```

  Test with all four (npm, pnpm, yarn, bun); pnpm is the one that catches undeclared dependencies.
- Publish: `npm publish` (`--access public` if scoped). Versioned independently from the library.

## Planned: initialize a git repository (not built yet, 2026-11-23)
Add an "Initialize a git repository?" question, default yes, with `--git` / `--no-git` flags; without a TTY only when
`--git` is passed (like the other options). Release as 1.3.0 (new feature).

- Skip silently when git is not installed (`git --version` fails) or when the target folder is already inside a git
  repository (`git rev-parse --is-inside-work-tree`), e.g. a monorepo, or `create becquerel .` in a folder with `.git`
  (the "empty the folder" option keeps `.git`). A nested repository there would be a mistake.
- Only `git init`, no initial commit: committing fails without `user.name` / `user.email`, and many people want to make
  the first commit themselves. (If an "Initial commit" is wanted later, it must survive that failure.)
- Run it after the dependency install; the template's `.gitignore` already excludes `node_modules` and `dist`.
- If `git init` fails, show a warning and continue; the project itself is fine.
- Update `--help`, `create-becquerel/README.md`, the root README ("Creating a new project with BCQ" options and
  "How the create CLI works") and `create-becquerel/AGENTS.md`.

## Planned: Options API or Composition API (not built yet, 2026-12-03)
Add an "API style:" select prompt (Options API / Composition API) with `--options-api` / `--composition-api` flags
(names to be decided); without a TTY the default applies. This only changes the code generated into the new project:
the library itself stays Options API and works the same with both. Release as a minor version (with or after the git
option).

What depends on the API style today (all of it is Options API):
- `template/src/App.vue` (`data()` with `dark`, the `components` block registering `PageHelloWorld`),
  `template/src/pages/hello-world.vue`, the router overlay's page/route, and the Pinia overlay's options store
  (`src/stores/counter.js`) + `src/components/pinia-counter.vue` (`mapState`/`mapActions`).
- The feature `edits` in `index.js` that target those files, e.g. the router's edit removing `PageHelloWorld`'s import
  and registration from `App.vue`'s `components` block, which doesn't exist with `<script setup>`. A missing `find`
  throws, so every such edit needs a Composition API variant.
- `convertToTypeScript()`: it turns `<script>` into `<script lang="ts">` + `defineComponent()` by replacing
  `<script>\n` / `export default {\n` / `}\n</script>`. With `<script setup>` it should become `<script setup lang="ts">`
  and skip `defineComponent()`; `src/env.d.ts` (typing `this.$emitter`) has no use there.
- Globals: `this.$emitter` (mitt), `this.$http`/`this.axios` (vue-axios) and `this.$route` aren't reachable from
  `<script setup>`. Composition API code needs `useRoute()`/`useRouter()`, an injected or imported emitter
  (e.g. `app.provide('emitter', emitter)` in `main.js` + `inject('emitter')`, or a shared `src/emitter.js` module) and
  an imported axios instance. Decide what the generated `main.js` provides.
- Pinia: a setup store (`defineStore('counter', () => { ... })`) + `useCounterStore()` in the component, instead of the
  options store with `mapState`/`mapActions`.

Approach: unlike TypeScript, Options -> Composition is not a mechanical text conversion, so ship both versions of the
affected files (e.g. `overlays/composition/` replacing the template's `.vue` files and `overlays/pinia-composition/`
for the store/component), applied before the feature edits, with Composition API variants of those edits. Keep the
anchor comments (`<!-- installed options -->`, `<!-- examples -->`) identical in both versions.

Open questions:
1. Default: Options API (matches the library and every example in the docs site) or Composition API (Vue's own
   default in `create-vue`)? Leaning towards Options API.
2. Flag names: `--options-api`/`--composition-api`, or `--api options|composition` (like `--theme dark|light`).
3. How to expose the event bus to Composition API code (provide/inject vs a module); the library components keep
   using `this.$emitter` from `app.config.globalProperties` either way.

Testing: every option combination (router, axios, Pinia, JS/TS) × both API styles: install, type check (TS), build,
headless render with no console errors, Pinia counter working. Update `--help`, `create-becquerel/README.md`, the root
README and `create-becquerel/AGENTS.md`.

## Planned: an agent skill for bcq-ui apps (not built yet, 2026-12-16)

New projects already get `AGENTS.md` and a `CLAUDE.md` importing `@AGENTS.md` and bcq-ui's `lib/ai/README.md` (always
loaded). A skill (`template/.claude/skills/bcq-ui/SKILL.md`, copied with the rest of the template, no `index.js`
change) would add working steps for UI tasks in the app, loaded only when a task needs them.

- Trigger: UI work in the app ("add a settings page", "build a form", "show the users in a table"), not just requests
  naming bcq-ui.
- Content: the stable conventions (`v-model:<prop>`, never plain `v-model`; `labels`; colors/variants/sizes; utility
  classes instead of scoped CSS) and recipes (a form: `bc-async-form` + `rules`; a list/table: `bc-data-table` or
  `bc-list`; a page in `bc-layout`), pointing into `node_modules/@martin.ivanov.brandcompete/bcq-ui/lib/ai/` for the
  component details.
- Keep it thin: the copy in a project never updates, `lib/ai/` updates with the package. Alternatively ship the skill
  in the npm package (`skills/bcq-ui/`, generated by `bcq:ai-docs`, like vue-virtual-scroller does) and have the
  template's file only point at it.

Open questions:
1. Keep the `lib/ai/README.md` import in `CLAUDE.md` (always in context) alongside the skill, or drop it and rely on the
   skill (less context, but only when it triggers)? Leaning towards keeping it: almost every task in such an app is UI.
2. `.claude/skills/` is read only by Claude Code; other agents keep `AGENTS.md`. Worth a TypeScript variant of the
   recipes, or is one version enough?
3. With `--ts`, `convertToTypeScript()` doesn't touch `.md` files, so the skill's examples stay JavaScript.

Testing: scaffold a project, ask for a few typical UI tasks with and without the skill, compare the results.
