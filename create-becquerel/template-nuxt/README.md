# Becquerel App

A [Nuxt](https://nuxt.com) project with [Becquerel UI](https://bcq-ui.brandcompete.com/) preconfigured.

## Scripts

```sh
npm run dev       # start the dev server
npm run build     # build the server and the app for production into .output/
npm run preview   # run the production build
npm run generate  # or: pre-render every page as static files
```

(Use `pnpm`, `yarn` or `bun` instead of `npm run` if that's your package manager.)

On the first `npm run dev` Nuxt asks in the terminal whether it may collect anonymous usage data: pages load only after you
answer. `NUXT_TELEMETRY_DISABLED=1 npm run dev` skips the question and turns the collection off.

## What's preconfigured

- `app/plugins/bcq-ui.js` sets up Becquerel UI, on the server and in the browser: the `this.$emitter` event bus, `this.$bcq`,
  the locale of dates and times, and `RecycleScroller` (`vue-virtual-scroller`, used by `<bc-dropdown>` and `<bc-data-table>`).
- `nuxt.config.js` lists the style sheets: the theme variables, the library's styles and Material Design Icons (`@mdi/font`).
- `app/assets/css/variables.css` holds the theme variables (colors, fonts, etc.). Customize them there.
- `app/app.vue` is the app around every page. `app/pages/index.vue` is the starter page: it lists what was installed; replace it with your own.

## Documentation

- All components, directives and utility classes: https://bcq-ui.brandcompete.com/
- Server-side rendering with Becquerel UI: https://bcq-ui.brandcompete.com/getting-started/ssr-and-nuxt/
