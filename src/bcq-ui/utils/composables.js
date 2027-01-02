import { getCurrentInstance } from 'vue'
import { createBcqApi } from './api.js'
import { appEmitter } from './emitter.js'

// this.$bcq and this.$emitter for <script setup>, where there is no `this`. Both read the app's global properties, so
// they give the same objects, an app's own included; missing ones are created, for apps without app.use(BcqUi)
const currentApp = name => {
  const instance = getCurrentInstance()
  if (!instance) {
    throw new Error(`[bcq-ui] ${name}() only works while a component is set up: call it at the top of <script setup> or setup(), and use what it returns in handlers and after an await`)
  }
  return instance.appContext.app
}

export function useBcq () {
  const app = currentApp('useBcq')
  const globals = app.config.globalProperties
  if (!globals.$bcq) {
    globals.$bcq = createBcqApi(app)
  }
  return globals.$bcq
}

export function useEmitter () {
  return appEmitter(currentApp('useEmitter'))
}
