import { RecycleScroller } from 'vue-virtual-scroller'
import BcqUi from '@martin.ivanov.brandcompete/bcq-ui'

// runs on the server and in the browser: don't rename it to bcq-ui.client.js, the server couldn't render the components
export default defineNuxtPlugin(nuxtApp => {
  const app = nuxtApp.vueApp

  // <bc-dropdown /> renders its options and <bc-data-table /> its rows with <recycle-scroller />
  app.component('RecycleScroller', RecycleScroller)

  // the locale of dates and times: without one the server's could differ from the visitor's
  app.use(BcqUi, { locale: 'en-US' })
})
