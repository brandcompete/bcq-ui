// npm install -D unplugin-vue-components
// vite.config.js: every <bc-*> component and v-* directive in your templates imports itself from Becquerel UI,
// so the bundle contains only what the app uses
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import Components from 'unplugin-vue-components/vite'
import { BcqUiResolver } from '@martin.ivanov.brandcompete/bcq-ui/resolver'

export default defineConfig({
  plugins: [
    vue(),
    // dirs: [] leaves your own components to explicit imports
    Components({ dirs: [], resolvers: [BcqUiResolver()] })
  ]
})

// main.js: as above (styles, RecycleScroller), but without app.use(BcqUi), which would create the event bus;
// create it yourself, so this.$emitter exists before the first component needs it
import { createEmitter } from '@martin.ivanov.brandcompete/bcq-ui'
app.config.globalProperties.$emitter = createEmitter()
