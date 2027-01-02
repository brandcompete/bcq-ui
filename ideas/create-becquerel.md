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

## Nuxt projects (built, 2026-12-28)

`--nuxt`, off by default: a template of its own (`template-nuxt/`), without the router option (vue-router is part of Nuxt). Tested with npm,
Nuxt 4.4.5 on Node 20 and 4.7.1 on Node 22; not with pnpm, yarn and bun. Details: `create-becquerel/AGENTS.md`.

## Git repository (built, 2026-12-22)

"Initialize a git repository?" (default yes), `--git` / `--no-git`; without a TTY only with `--git`. Only `git init`
after the install, no first commit (it fails without `user.name`/`user.email`, and many want to make it themselves).
Skipped when git is missing or the target is already inside a repository (monorepo, `.` in a folder with `.git`);
a failing `git init` only warns. Details: `create-becquerel/AGENTS.md`.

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
