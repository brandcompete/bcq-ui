// main.js: every axios request runs the bar (the response handlers stop it, also for rejected requests)
// after app.use(BcqUi): the event bus it created
const emitter = app.config.globalProperties.$emitter

axios.interceptors.request.use(config => {
  emitter.emit('bc-ajax-bar:start')
  return config
})
axios.interceptors.response.use(response => {
  emitter.emit('bc-ajax-bar:stop')
  return response
}, error => {
  emitter.emit('bc-ajax-bar:stop')
  return Promise.reject(error)
})

// optional: page navigations too, e.g. lazy loaded pages
router.beforeEach(() => emitter.emit('bc-ajax-bar:start'))
router.afterEach(() => emitter.emit('bc-ajax-bar:stop'))
router.onError(() => emitter.emit('bc-ajax-bar:stop'))
