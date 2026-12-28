Becquerel UI can be rendered on a server, so pages arrive as finished HTML: visible before the JavaScript has loaded, and
readable for search engines. Vue then takes the page over in the browser (hydration). This works with
<a href="https://nuxt.com" target="_blank" rel="noopener">Nuxt</a>, with Vue's own server renderer and with tools that
pre-render static pages, from version 3.40.0 on.

## Nuxt

A new project with everything below already set up:

```bash
npm create becquerel@latest my-app -- --nuxt
```

On the first start Nuxt asks in the terminal whether it may collect anonymous usage data: pages load only after you answer.

The <a href="/getting-started/project-configurator" v-link>project configurator</a> builds this command with more options.

In an existing Nuxt project there is no module to install: a plugin and a few style sheets are enough. Add the packages:

```bash
npm install @martin.ivanov.brandcompete/bcq-ui vue-virtual-scroller @mdi/font
```

Copy <code>node_modules/@martin.ivanov.brandcompete/bcq-ui/lib/variables.css</code> to
<code>app/assets/css/variables.css</code>, change its colors and fonts if needed, and list the style sheets in
<code>nuxt.config.ts</code>, the variables before the library's styles:

```js
export default defineNuxtConfig({
  css: [
    '~/assets/css/variables.css',
    '@martin.ivanov.brandcompete/bcq-ui/style.css',
    '@mdi/font/css/materialdesignicons.css',
    'vue-virtual-scroller/dist/vue-virtual-scroller.css'
  ]
})
```

Register the library in <code>app/plugins/bcq-ui.js</code>. The plugin must run on the server too, so don't name it
<code>bcq-ui.client.js</code>:

```js
import BcqUi from '@martin.ivanov.brandcompete/bcq-ui'
import { RecycleScroller } from 'vue-virtual-scroller'

export default defineNuxtPlugin(nuxtApp => {
  // used by <bc-dropdown> and <bc-data-table>
  nuxtApp.vueApp.component('RecycleScroller', RecycleScroller)
  nuxtApp.vueApp.use(BcqUi, { locale: 'en-US' })
})
```

Then wrap the pages in <code>&lt;bc-app&gt;</code> in <code>app/app.vue</code>:

```html
<template>
  <bc-app :dark="true">
    <NuxtPage />
  </bc-app>
</template>
```

Nuxt 3 projects work the same way, without the <code>app/</code> folder in these paths.

### Importing only what you use

With <code>unplugin-vue-components</code>, the components and directives in your templates import themselves, and the
rest of the library stays out of the bundle. Install it with <code>npm install -D unplugin-vue-components</code> and add
it to <code>nuxt.config.ts</code>:

```js
import { BcqUiResolver } from '@martin.ivanov.brandcompete/bcq-ui/resolver'

export default defineNuxtConfig({
  modules: [
    // dirs: [] leaves your own components to Nuxt
    ['unplugin-vue-components/nuxt', { dirs: [], dts: false, resolvers: [BcqUiResolver()] }]
  ],
  css: [/* as above */]
})
```

The plugin then sets up only what the components share:

```js
import { BcqDefaults, createBcqApi, createEmitter } from '@martin.ivanov.brandcompete/bcq-ui'
import { RecycleScroller } from 'vue-virtual-scroller'

export default defineNuxtPlugin(nuxtApp => {
  const app = nuxtApp.vueApp
  app.component('RecycleScroller', RecycleScroller)
  app.config.globalProperties.$emitter = createEmitter()
  app.config.globalProperties.$bcq = createBcqApi(app)
  app.use(BcqDefaults, { locale: 'en-US' })
})
```

### Links

Use <code>tag="router-link"</code> with <code>to</code> on buttons, cards, list items and the other components that take
a <code>tag</code>. The server renders them with a real address, which search engines can follow:

```html
<bc-btn tag="router-link" to="/about">About</bc-btn>
```

## Light and dark theme

A server can't read <code>localStorage</code> or the visitor's system setting. If the choice is stored there, the page
arrives in one theme and switches to the other. Keep it in a cookie, which the server gets with the request:

```html
<template>
  <bc-app :dark="dark">
    <bc-theme-toggle v-model:dark="dark" />
    <NuxtPage />
  </bc-app>
</template>
<script setup>
const dark = useCookie('dark', { default: () => true })
</script>
```

Leave out the toggle's <code>storage-key</code> and <code>follow-system</code> here, as both are only known in the
browser.

## Custom colors

The <code>theme</code> option of <code>app.use(BcqUi)</code> sets the colors on the page in the browser, so a
server-rendered page would first show the default ones. Put them in the page's head instead, e.g. in
<code>app/app.vue</code>, with a theme from the <a href="/api/theme-builder" v-link>theme builder</a>:

```js
import { createTheme, themeToCss } from '@martin.ivanov.brandcompete/bcq-ui'

useHead({
  style: [{ innerHTML: themeToCss(createTheme({ primary: '#3366ff' })), tagPosition: 'bodyClose' }]
})
```

Colors changed directly in <code>variables.css</code> need nothing else.

## Keeping server and browser in line

Hydration expects the browser to render exactly what the server sent. These values can differ between the two:

- **Language**: without a <code>locale</code>, dates and times follow the server's language first and the visitor's after.
  Set it for the whole app, as above, or per component (see <a href="/api/global-defaults" v-link>global defaults</a>).
- **Screen width**: a server doesn't know it. Set <code>floating-sidebars</code>, an <code>expanded</code> sidebar and
  similar props in <code>mounted</code> when they depend on it, or use the responsive
  <a href="/content/utility-css-classes" v-link>utility classes</a>.
- **The current time and random values**: "today" on the server may be yesterday for the visitor. Fill such values in
  <code>mounted</code>.
- **Date helpers**: <code>formatDate()</code> and the others don't know the app's <code>locale</code>. Pass them one.
- **Teleports**: your own <code>&lt;teleport&gt;</code> into an element of the page, and dialogs or menus that are open from
  the start, can't be rendered by the server. Wrap them in <code>&lt;ClientOnly&gt;</code> or open them in
  <code>mounted</code>.
- **Several Vue apps on one page**: element ids are counted per app, so give each its own
  <code>app.config.idPrefix</code>.

The shortcuts in the tooltips of <code>&lt;bc-editor&gt;</code> (<code>⌘</code> or <code>Ctrl</code>) are only known in the
browser, and Vue reports the difference in the console. To avoid it, render the component in the browser only:

```html
<ClientOnly>
  <bc-editor v-model:value="text" />
</ClientOnly>
```

## What works only in the browser

Dialogs, menus, snackbars and everything else that opens on a click appear once the page is hydrated, and so do
measurements: charts, carousels and long tables adjust to their real size at that moment. Call
<code>this.$bcq</code> (<code>snackbar()</code>, <code>confirm()</code>, ...) and <code>this.$emitter</code> from event
handlers or <code>mounted</code>, not while rendering.

## Without Nuxt

With Vue's server renderer, create the app in one function used by both sides. Every request needs an app of its own:

```js
// app.js
import { createSSRApp } from 'vue'
import { RecycleScroller } from 'vue-virtual-scroller'
import BcqUi from '@martin.ivanov.brandcompete/bcq-ui'
import App from './App.vue'

export function createApp () {
  const app = createSSRApp(App)
  app.component('RecycleScroller', RecycleScroller)
  app.use(BcqUi, { locale: 'en-US' })
  return app
}

// on the server
import { renderToString } from 'vue/server-renderer'
renderToString(createApp()).then(html => { /* put it into <div id="app"> */ })

// in the browser
createApp().mount('#app')
```

Import the style sheets in the browser's entry file, as in the <a href="/getting-started/quick-start" v-link>quick
start</a>, and link the built CSS in the page the server sends.

## Troubleshooting

- <code>document is not defined</code> on import: the installed version is older than 3.40.0.
- The page looks unstyled until it has loaded: the style sheets aren't in <code>css</code> in <code>nuxt.config.ts</code>.
- <code>SvgoParserError</code> warnings while building: harmless, the minifier skips the SVG filters of
  <a href="/directives/liquid-glass" v-link><code>v-liquid-glass</code></a> and leaves them as they are.
- <code>Failed to resolve component: bc-...</code> in the server's log: the plugin only runs in the browser. Remove
  <code>.client</code> from its file name.
- <code>Hydration ... mismatch</code> in the console: the message names the component and both values. Compare them with
  the list above.
