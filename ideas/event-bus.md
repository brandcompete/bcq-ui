# Idea: the library's own event bus (replacing mitt)

Status: **planned** (decided 2026-12-17), nothing built yet.

## Why

- 10 library components use `this.$emitter` (dropdown, tooltip, dialog box, notification, snackbar, speed dial, ajax bar,
  context menu, collapsible item, split button), but the library never creates it: every app needs `import mitt` and
  `app.config.globalProperties.$emitter = mitt()` in its `main.js`. Forgetting it makes those components throw
  (reading `on`/`emit` of undefined).
- `mitt` is in the library's `dependencies` only so apps get it; the library never imports it.
- Importable components / auto-import have no `app.use(BcqUi)`, which makes the setup step even easier to miss.
- Size is not the reason: mitt is ~200 bytes.

## What stays the same

- `this.$emitter` stays, with the same name and API: `on`, `off`, `emit`, `all` (the handler Map).
- The `'*'` wildcard, handlers called as `(type, data)` (used in `src/app.vue` and on the context menu page).
- mitt's details: `off(type)` without a handler removes every handler of the type; handlers removed during an `emit`
  don't break the loop (iterate over a copy).
- Event names (`bc-tooltip:show`, `bc-dropdown-hide`, ...) unchanged.
- Apps that set their own `$emitter = mitt()` keep their bus: nothing breaks, the line just becomes optional.

## Plan

1. `src/bcq-ui/utils/emitter.js` (or similar): `createEmitter()`, mitt-compatible, ~30 lines; exported by name from the
   library (and typed in `src/lib.d.ts`) so apps can create one themselves.
2. `app.use(BcqUi)` sets `app.config.globalProperties.$emitter` only when the app hasn't set it.
3. Fallback for importable components without `app.use`: components read `this.$emitter`, else one shared bus created
   lazily on first use (no module-level side effect, keep `sideEffects` as it is). Probably a small helper in
   `mixins/methods.js` used instead of `this.$emitter` directly inside the library.
4. Remove `mitt` from the library's `dependencies`; create-becquerel template: drop `mitt` and the setup line from
   `main.js` (and `package.json`); the docs site's `src/main.js` can drop it too (or keep it to show it still works).
5. Docs: `public/code/bcq-ui-main-js.md`, the getting-started/installation pages, `lib/ai` README template
   (`bcq-cli/templates/ai-readme.md`), the template's `AGENTS.md`, CLAUDE.md (the last Build outputs bullet about
   `$emitter`): "optional" instead of "required".
6. Changelog: one bullet (the event bus is built in, mitt no longer needed). Minor version.
