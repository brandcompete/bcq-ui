<p align="center">
  <a href="https://bcq-ui.brandcompete.com/"><img src="https://bcq-ui.brandcompete.com/images/icons/logo.svg?v=2" alt="Becquerel UI" width="120" height="120"></a>
</p>

# Becquerel for Vue 3

The Vue 3 UI library developed by us at brandcompete GmbH provides a comprehensive and growing set of tools for building modern, consistent user interfaces. It includes a continuously expanding collection of ready-to-use UI components, flexible form controls, and versatile layout elements. In addition, the library offers practical directives, along with a wide range of carefully designed typography styles and utility CSS classes to help streamline development and maintain visual consistency.

## Demo and documentation

https://bcq-ui.brandcompete.com/

## Creating a new project with BCQ

BCQ UI is installed by creating a project with [create-becquerel](https://www.npmjs.com/package/create-becquerel). It scaffolds a Vue 3 + Vite project (or a Nuxt one, with `--nuxt`) with BCQ UI already installed and configured. It asks for the project name, theme (dark/light), JavaScript or TypeScript, Options or Composition API, and whether to add vue-router, axios + vue-axios and Pinia. `my-app` is the project folder; leave it out to be asked for a name.

```bash
# npm
$ npm create becquerel@latest my-app
# pnpm
$ pnpm create becquerel my-app
# yarn
$ yarn create becquerel my-app
# bun
$ bun create becquerel my-app
```

Then start the dev server (if you let the script install the dependencies):

```bash
$ cd my-app
$ npm run dev   # npm
$ pnpm dev      # pnpm
$ yarn dev      # yarn
$ bun dev       # bun
```

To skip the prompts, pass options (with npm, put `--` before them):

```bash
$ npm create becquerel@latest my-app -- --ts --router --axios --pinia --theme light
$ pnpm create becquerel my-app --ts --router --axios --pinia --theme light
$ yarn create becquerel my-app --ts --router --axios --pinia --theme light
$ bun create becquerel my-app --ts --router --axios --pinia --theme light
```

Available options: `--ts` / `--js`, `--api options|composition`, `--theme dark|light`, `--layout header,left,right,footer|none`, `--nuxt` / `--no-nuxt` (Nuxt with server-side rendering), `--router` / `--no-router`, `--axios` / `--no-axios`, `--pinia` / `--no-pinia`, `--auto-import` / `--no-auto-import`, `--install` / `--no-install`, `--git` / `--no-git`, `-f` / `--force` (empty a folder that is not empty, keeps `.git`), `-h` / `--help`.

### How the create CLI works

`npm create becquerel` (and the pnpm, yarn and bun equivalents) downloads the [create-becquerel](https://www.npmjs.com/package/create-becquerel) package into the package manager's cache and runs it in the current folder. Nothing is installed globally, and you always get the latest version. Then it:

1. Turns the project name into a valid npm package name (`My Café App` → `my-cafe-app`), used for the folder, `package.json`, the page header and `<title>`.
2. Asks the remaining questions (theme, layout areas, language, vue-router, axios + vue-axios, Pinia, install now?, git repository?). Options passed on the command line skip their question.
3. Copies a ready-to-run Vue 3 + Vite + BCQ UI project: `main.js` installs BCQ UI with everything it needs (`variables.css`, styles, `$emitter`, `RecycleScroller`, Material Design Icons), and `App.vue` holds a `<bc-layout>` with the chosen areas (or none) showing a hello-world page.
4. Adds each chosen option on top: its packages in `package.json`, its setup in `main.js`, example files (a route, a Pinia store) and a line in the hello-world page's "What's installed" list.
5. For TypeScript, converts the result: `.js` → `.ts`, `<script lang="ts">` with `defineComponent()`, `tsconfig.json`, and a type check with `vue-tsc` before every build.
6. Optionally installs the dependencies with the package manager you ran it with, initializes a git repository (`git init` only, no commit; skipped inside an existing repository), and prints the next steps.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

Install the dependencies:

```sh
npm install
```

### Development

```sh
npm run dev
```

Starts the Vite dev server with hot reload for the documentation/demo site. The site uses the unbundled library sources (`src/lib.js`), so changes in `src/bcq-ui/` show up immediately.

```sh
npm run dev:bundle
```

Builds the npm bundle (`npm run build:bundle`), then starts the dev server with the docs site running on the bundled files from `lib/` instead of the sources. Use it to check that the bundle works exactly like the sources; any difference compared to `npm run dev` is a bundling bug. Add `BCQ_BUNDLE=full` to test the non-minified files instead of the minified ones.

### Building

```sh
npm run build
```

Builds everything: updates the root `CHANGELOG.md` (`npm run bcq:changelog`), writes `public/data/release-notes.json` and the RSS feed `public/changelog.rss` from it (`npm run bcq:release-notes`), copies the code of conduct, security policy and license into the About pages and lists the git contributors (`npm run bcq:about`), copies the CSS variables to `public/code/variables.css` (`npm run bcq:variables`), builds the docs site into `dist/` (including the sitemap), generates `dist/llms.txt` and the pre-rendered static pages in `snapshots/`, then runs `npm run build:bundle` (component types + the npm bundle in `lib/`).

```sh
npm run build:bundle
```

Checks the components' local registrations (`npm run bcq:registrations`), generates the component types (`npm run bcq:types`), then builds the library bundle that is published to npm into `lib/`, and finally the web-types file (`npm run bcq:web-types`), the resolver (`npm run bcq:resolver`) and the AI reference (`npm run bcq:ai-docs`):

- `bcq-ui.js` / `bcq-ui.min.js` - the library as an ES module (readable and minified)
- `bcq-ui.css` / `bcq-ui.min.css` - the library styles (readable and minified)
- `variables.css` - the CSS variables (colors, fonts, etc.), not minified, to be copied and customized by the users
- `bcq-ui.d.ts` / `bcq-ui.min.d.ts` - TypeScript type declarations, copied from `src/lib.d.ts`
- `bcq-ui-components.d.ts` - TypeScript types for all `<bc-*>` components (props and events), generated by `npm run bcq:types`
- `web-types.json` - component, prop, event, slot and directive descriptions for JetBrains IDEs (WebStorm, PhpStorm, IntelliJ), generated by `npm run bcq:web-types`
- `resolver.js` / `resolver.d.ts` - the resolver for `unplugin-vue-components` (`@martin.ivanov.brandcompete/bcq-ui/resolver`), generated by `npm run bcq:resolver`
- `ai/` - the reference for AI coding assistants (setup, conventions, one file per component, utility classes), generated by `npm run bcq:ai-docs`

`lib/` is emptied before each build. It is already part of `npm run build`; run it on its own for a quick library-only rebuild after changing anything in `src/bcq-ui/`.

```sh
npm run preview
```

Serves the production build from `dist/` locally. Run `npm run build` first.

### Tools

The workflow for adding a component and every tool below are described in detail on the [Developing the Library](https://bcq-ui.brandcompete.com/getting-started/development/) page.

- `npm run bcq:create` - interactive scaffolder for a new UI component (component, demo page, docs files, thumbnail, registrations)
- `npm run bcq:docs-check` - lists differences between the docs tables in `public/data/pages/**.json` and the components, then asks whether to fix them
- `npm run bcq:docs-fix` - the same check, fixing without asking
- `npm run bcq:ai-docs` - generates `lib/ai/`, the reference for AI coding assistants (part of `build:bundle`)
- `npm run bcq:registrations` - checks that every component registers the components and directives its template uses (part of `build:bundle`)
- `npm run bcq:import-check` - checks that the built bundles can be imported in Node, for server-side rendering (part of `build:bundle`)
- `npm run bcq:phone-data` - updates the optional numbering data for `<bc-phone-input>` (`lib/phone-countries.js`) from libphonenumber (needs the internet, not part of `build`)
- `npm run bcq:resolver` - generates `lib/resolver.js`, the resolver for `unplugin-vue-components` (part of `build:bundle`)
- `npm run bcq:types` - generates `src/bcq-ui-components.d.ts`, the TypeScript types of the components (part of `build:bundle`)
- `npm run bcq:web-types` - generates `lib/web-types.json` for JetBrains IDEs (part of `build:bundle`)
- `npm run bcq:thumbnail -- <kebab-name> [--force]` - generates a random social-sharing thumbnail for a page
- `npm run bcq:screenshot --<kebab-name> | --all` - replaces a page's thumbnail with its title and demo (needs Google Chrome)
- `npm run bcq:changelog` - copies `public/data/components-md/CHANGELOG.md` over the root `CHANGELOG.md` (part of `build`)
- `npm run bcq:release-notes` - parses that changelog into `public/data/release-notes.json`, shown on the release notes page, and `public/changelog.rss`, the release notes feed (part of `build`)
- `npm run bcq:about` - copies `CODE_OF_CONDUCT.md`, `SECURITY.md` and `LICENSE` into the About pages and writes `public/data/contributors.json` from the git history (part of `build`)
- `npm run bcq:variables` - copies `src/bcq-ui/styles/variables.css` to `public/code/variables.css` (part of `build`)
- `npm run bcq:llms` - regenerates `dist/llms.txt` (part of `build`)
- `npm run bcq:ssr` - regenerates the pre-rendered static pages in `snapshots/` (part of `build`)

### Publishing

`prepublishOnly` is not meant to be run manually: npm runs it automatically before `npm publish`, and it rebuilds the bundle (`npm run build:bundle`), so the published package always contains the latest bundle.

## Contributing

Bug reports, ideas and pull requests are welcome: read the [contributing guide](CONTRIBUTING.md) first. Everyone taking part follows the [code of conduct](CODE_OF_CONDUCT.md). Please report security vulnerabilities privately, as described in the [security policy](SECURITY.md).

## License

[MIT](LICENSE)
