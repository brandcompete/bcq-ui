# Becquerel App

A Vue 3 + Vite project with [Becquerel UI](https://bcq-ui.brandcompete.com/) preconfigured.

## Scripts

```sh
npm run dev      # start the dev server
npm run build    # build for production into dist/
npm run preview  # preview the production build
```

(Use `pnpm`, `yarn` or `bun` instead of `npm run` if that's your package manager.)

## What's preconfigured

- `src/main.js` installs Becquerel UI and everything it needs: the `this.$emitter` event bus (created by
  `app.use(BcqUi)`), Material Design Icons (`@mdi/font`) and `RecycleScroller` (`vue-virtual-scroller`, used by `<bc-dropdown>` and `<bc-data-table>`).
- `src/styles/variables.css` holds the theme variables (colors, fonts, etc.). Customize them there;
  the file is imported before the Becquerel UI styles.
- `src/App.vue` is the app layout (`<bc-layout>` with header, sidebars, main area and footer).
- `src/pages/hello-world.vue` is the starter page shown in the main area. It lists what was installed; replace it with your own.

## Documentation

All components, directives and utility classes: https://bcq-ui.brandcompete.com/
