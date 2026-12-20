# Notes for AI coding assistants

A Vue 3 + Vite app built with [Becquerel UI](https://bcq-ui.brandcompete.com/) (`@martin.ivanov.brandcompete/bcq-ui`).

## Becquerel UI

Before writing UI code, read `node_modules/@martin.ivanov.brandcompete/bcq-ui/lib/ai/README.md`: the setup, the
library's conventions and an index of every component and directive. Then read the file of each component you use
(e.g. `lib/ai/data-table.md`): its props, events, slots and methods, and a runnable example. The files match the
installed version of the library.

The rules that are easiest to get wrong:

- Use the library's `<bc-*>` components (`<bc-btn>`, `<bc-text-field>`, `<bc-dialog-box>`, ...) before writing your own.
- Two-way bindings are named: `v-model:value`, `v-model:visible`, `v-model:checked`. Plain `v-model` does not work.
- Icons are Material Design Icons without the `mdi-` prefix: `icon="home"`.
- Styling uses the library's utility classes (`p-2`, `flex`, `text-sm`; listed in `lib/ai/utility-css-classes.md`),
  not Tailwind. Theme colors and fonts are CSS variables in `src/styles/variables.css`.
- The app is wrapped in `<bc-app>` and laid out with `<bc-layout>` (`src/App.vue`); `src/main.js` installs the
  library with `app.use(BcqUi)` (which creates the `this.$emitter` event bus and `this.$bcq`) and registers
  `RecycleScroller`. Keep that setup.
- `src/App.vue` renders the app-wide components after the layout (`<bc-snackbar>`, `<bc-notification>`,
  `<bc-loading-overlay event-bus>`, `<bc-confirm-dialog>`): `this.$bcq.snackbar()`, `confirm()` and the others need
  them, so keep them there and don't render them again in pages.

## This project

- `npm run dev` starts the dev server, `npm run build` builds into `dist/`.
- Components use the Options API, like the starter files; match the existing code.
- Pages live in `src/pages/`; `src/pages/hello-world.vue` is the starter page, rendered in the main slot of
  `<bc-layout>` in `src/App.vue`.
<!-- project notes -->
- Theme variables are in `src/styles/variables.css`; dark or light is the `dark` data property
  of `src/App.vue`, bound to `<bc-app :dark>`.
