// the library's event bus, compatible with mitt (https://github.com/developit/mitt): the same on/off/emit/all,
// the '*' wildcard (its handlers get the type and the event), off(type) without a handler removing every handler
// of the type, and handlers added or removed during an emit not changing that emit (it runs over a copy)
export function createEmitter (all = new Map()) {
  return {
    all,
    on (type, handler) {
      const handlers = all.get(type)
      if (handlers) {
        handlers.push(handler)
      } else {
        all.set(type, [handler])
      }
    },
    off (type, handler) {
      const handlers = all.get(type)
      if (!handlers) {
        return
      }
      if (!handler) {
        all.set(type, [])
        return
      }
      const index = handlers.indexOf(handler)
      if (index > -1) {
        handlers.splice(index, 1)
      }
    },
    emit (type, event) {
      const handlers = all.get(type)
      if (handlers) {
        handlers.slice().forEach(handler => handler(event))
      }
      const wildcardHandlers = all.get('*')
      if (wildcardHandlers) {
        wildcardHandlers.slice().forEach(handler => handler(type, event))
      }
    }
  }
}

// the app's bus, this.$emitter: the app's own (e.g. a mitt instance set before app.use()), else one created now and
// kept in the app's global properties, so app code and every component share it. Looked up on every call, never
// kept: an app that sets its own $emitter later replaces it for the components too.
export function appEmitter (app) {
  const globals = app.config.globalProperties
  if (!globals.$emitter) {
    globals.$emitter = createEmitter()
  }
  return globals.$emitter
}
