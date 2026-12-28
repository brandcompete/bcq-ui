// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: [
    // more Nuxt modules go here
  ],
  app: {
    head: {
      title: 'Becquerel App',
      htmlAttrs: { lang: 'en' }
    }
  },
  css: [
    // Becquerel UI theme variables (colors, fonts, etc.), customize them there. They must come BEFORE the library's styles
    '~/assets/css/variables.css',
    '@martin.ivanov.brandcompete/bcq-ui/style.css',
    // Material Design Icons, used by <bc-icon />
    '@mdi/font/css/materialdesignicons.css',
    // RecycleScroller styles, used by <bc-dropdown /> and <bc-data-table />
    'vue-virtual-scroller/dist/vue-virtual-scroller.css'
  ]
})
