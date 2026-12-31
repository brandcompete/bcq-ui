# Contributing

Thank you for your interest in contributing to this project.

Whether you're reporting a bug, suggesting a feature, improving documentation, or submitting code, your help is appreciated.

## Reporting Bugs

Please don't report security vulnerabilities in a public issue: see the [security policy](SECURITY.md).

Before opening a bug report:

* Search existing issues to avoid duplicates.
* Make sure you're using the latest version of the library.
* Reproduce it in a minimal example, if possible on StackBlitz: the pages of the components and directives on the [docs site](https://bcq-ui.brandcompete.com/) open a runnable example with the "Open in StackBlitz" icon next to the page in the sidebar. Change it until it shows the bug, save it and add its link to the report.

When reporting a bug, please include:

* StackBlitz link, or the code that shows the bug
* Library version
* Vue version
* Browser and operating system (if relevant)
* Steps to reproduce
* Expected behavior
* Actual behavior

## Suggesting Features

Feature requests are welcome.

Before opening a feature request:

* Check whether a similar request already exists.
* Clearly describe the problem you're trying to solve.
* Explain why the feature would benefit other users.

## Development Setup

You need Node.js `^20.19.0 || >=22.12.0` (the `engines` in `package.json`).

Fork the repository on GitHub, clone your fork and create a branch from `dev`. `main` holds only released versions.

```bash
git clone https://github.com/<your-username>/bcq-ui
cd bcq-ui
git checkout dev
git checkout -b my-change
npm install
npm run dev
```

`npm run dev` starts the docs site with hot reload; it uses the library sources directly.

The workflow for adding or changing a component and all commands are described on the docs site's [Developing the Library](https://bcq-ui.brandcompete.com/getting-started/development/) page.

## Pull Requests

Please follow these guidelines when submitting a pull request:

1. Create your branch from `dev` and open the pull request against `dev` (GitHub suggests `main`, so change the base branch).
2. Keep pull requests focused on a single change.
3. Write clear commit messages.
4. Update the documentation when props, events, slots or methods change, and run `npm run bcq:docs-check`: it lists every difference between the documentation tables and the components.
5. Add library changes to the changelog in `public/data/components-md/CHANGELOG.md`, with one short bullet point per component. Never edit the root `CHANGELOG.md`: it is a copy, overwritten by the build. Changes to the docs site only don't need an entry.
6. There is no automated test suite: check the change in the docs site with `npm run dev`, then with `npm run dev:bundle`, which runs it on the built npm bundle. Any difference is a bundling bug.
7. Make sure `npm run build` succeeds. It ends with `npm run build:bundle`, which checks the components' registrations and rebuilds the library in `lib/`.
8. Don't commit `lib/`: the maintainers rebuild it after merging, otherwise any two pull requests would conflict there. `git restore lib && git clean -fd lib` undoes what the build changed in it.

## Coding Standards

* Vue components use the Options API only: no `setup()`, no `<script setup>`, no TypeScript.
* Two-way bindings are `v-model:<prop>` with an `update:<prop>` event, never the plain `v-model`.
* Class lists are arrays: `:class="['p-1', 'text-center']"`.
* Register every `bc-*` component and library directive a component's template uses in its own `components` and `directives` options; `npm run build:bundle` fails on a missing one.
* Keep components accessible: everything works with the keyboard, icon-only buttons have a name (`aria-label` or `title`), and built-in texts for screen readers can be translated through a `labels` prop.
* For everything else, copy the nearest similar component. [AGENTS.md](AGENTS.md) has the complete code style.
* Prefer readability over cleverness.
* Keep components focused and reusable.
* Avoid introducing unnecessary dependencies.
* Declare `props` and `emits` on every component: `npm run bcq:types` generates the TypeScript types
  from them, so never edit `src/bcq-ui-components.d.ts` by hand.

## Documentation

Good documentation is valuable.

Contributions that improve examples, API documentation, tutorials, or usage guides are always welcome.

## Questions

If you're unsure about a change, feel free to open an issue before investing significant time in implementation.

## Code of Conduct

By participating in this project, you agree to abide by the project's [Code of Conduct](CODE_OF_CONDUCT.md).
