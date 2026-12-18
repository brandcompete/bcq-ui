/// <reference types="vite/client" />
import type { Emitter } from '@martin.ivanov.brandcompete/bcq-ui'

// Type for this.$emitter (the event bus app.use(BcqUi) creates), used by Becquerel UI components and available in your own components
declare module 'vue' {
  interface ComponentCustomProperties {
    $emitter: Emitter
  }
}
