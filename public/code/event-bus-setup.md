// main.js: app.use(BcqUi) creates this.$emitter, nothing else to set up
app.use(BcqUi)

// a bus of your own: set it before app.use(BcqUi), the library then uses it
import { createEmitter } from '@martin.ivanov.brandcompete/bcq-ui'
app.config.globalProperties.$emitter = createEmitter()
app.use(BcqUi)

// without app.use(BcqUi) (imported or auto-imported components): the first component that needs the bus creates it;
// create it yourself, so this.$emitter also exists for your code before that
app.config.globalProperties.$emitter = createEmitter()

// Composition API: the same bus in <script setup>
import { onUnmounted } from 'vue'
import { useEmitter } from '@martin.ivanov.brandcompete/bcq-ui'

const emitter = useEmitter()
const onSaved = data => console.log(data)
emitter.on('my-app:saved', onSaved)
onUnmounted(() => emitter.off('my-app:saved', onSaved))

// TypeScript: type this.$emitter, e.g. in src/env.d.ts
import type { Emitter } from '@martin.ivanov.brandcompete/bcq-ui'

declare module 'vue' {
  interface ComponentCustomProperties {
    $emitter: Emitter
  }
}

// note: a mitt() instance set up before 3.26.0 keeps working in place of createEmitter() (the same API)
