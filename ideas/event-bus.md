# Idea: the library's own event bus (replacing mitt)

Status: **done** (3.26.0, 2026-12-18). Docs page: `/api/event-bus`, the first page of the new API category.

## Why

- 10 library components use the event bus (dropdown, tooltip, dialog box, notification, snackbar, speed dial, ajax
  bar, context menu, collapsible item, split button), but the library never created it: every app needed `import mitt`
  and `app.config.globalProperties.$emitter = mitt()` in its `main.js`. Forgetting it made those components throw.
- `mitt` was in the library's `dependencies` only so apps got it; the library never imported it.
- Importable components / auto-import have no `app.use(BcqUi)`, which made the setup step even easier to miss.

## What was built

- `src/bcq-ui/utils/emitter.js`: `createEmitter()`, mitt-compatible (`on`, `off`, `emit`, `all`, the `'*'` wildcard
  with `(type, data)` handlers, `off(type)` removing every handler of the type, emits running over a copy), exported
  by name from the library and typed in `src/lib.d.ts` (`Emitter`, `EventType`, `Handler`, `WildcardHandler`).
- `appEmitter(app)`: returns `app.config.globalProperties.$emitter`, creating it first when missing. The installer
  calls it, and so does the `getEmitter()` method of `mixins/methods.js`, which the components use instead of
  `this.$emitter` (on every call, never kept). So the bus is per app and there is no module-level state: components
  imported without the plugin create it on first use. Apps that set their own (a `mitt()` instance) keep it.
- `mitt` removed from the library's `dependencies`, the create-becquerel template, the docs site and the setup snippets.
  With auto-import the template creates the bus itself (`createEmitter()`), so `this.$emitter` exists for app code
  before any library component mounts.

## Decisions

- `lib.d.ts` does not augment `ComponentCustomProperties` with `$emitter`: apps that already declare it with mitt's
  type (as the docs and the template's `env.d.ts` used to) would get "subsequent property declarations must have the
  same type". Apps type it themselves, now with the library's `Emitter` (`public/code/bcq-ui-env-d-ts.md`, the
  template's TypeScript overlay).
- Event names stay as they are (`bc-tooltip:show`, `bc-dropdown-hide`, ...); the list is on the docs page.
- Every component's events table lists the bus events it listens to or emits (rows starting with an "Event bus" link and
  "listened to"/"emitted"), and the docs check requires them. Bus names are written out in the components (no
  names kept in `data`), so the check can read them. The snackbar, notification and speed dial now remove their
  listeners when unmounted.

## Open

- A typed `this.$bcq` API on top of the bus (`ideas/beyond-components.md`, section 1) would be the API category's next
  page.
