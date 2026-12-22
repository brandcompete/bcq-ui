import { shallowReactive } from 'vue'
import { appEmitter } from './emitter.js'

// the events $bcq emits; the components listening to them must be on the page (usually once, in App.vue)
const LISTENERS = {
  'bc-snackbar:message': '<bc-snackbar>',
  'bc-notification': '<bc-notification>',
  'bc-loading-overlay:show': '<bc-loading-overlay event-bus>',
  'bc-confirm-dialog:open': '<bc-confirm-dialog>',
  'bc-confetti:burst': '<bc-confetti>'
}

// a string is the message itself
const toOptions = (value, key) => typeof value === 'string' ? { [key]: value } : { ...(value || {}) }

// this.$bcq: one-line calls for the app-wide components, a layer over the event bus: every call emits the event the
// component already listens to, so $bcq and this.$emitter.emit() can be mixed. The bus is looked up on every call
// (an app may replace $emitter after app.use()).
export function createBcqApi (app) {
  const bus = () => appEmitter(app)
  // the theme of the app's <bc-app :dark>, reactive, so isDarkTheme() in a template updates with it
  const theme = shallowReactive({ dark: false })
  // whether a component listens (with an emitter that has mitt's all map); without one the call would do nothing
  const isHeard = type => {
    const all = bus().all
    const heard = !all || !!(all.get(type) || []).length
    if (!heard && typeof console !== 'undefined') {
      console.warn(`[bcq-ui] $bcq: nothing listens to '${type}'; render ${LISTENERS[type]} once in the app (e.g. in App.vue)`)
    }
    return heard
  }
  // alert(), confirm() and prompt(): the dialog resolves the Promise; without a dialog on the page, the answer is "cancel"
  const ask = (type, options, cancelValue) => new Promise(resolve => {
    if (!isHeard('bc-confirm-dialog:open')) {
      resolve(cancelValue)
      return
    }
    bus().emit('bc-confirm-dialog:open', { ...options, type, resolve })
  })
  return {
    // snackbar('Saved', { color: 'success', autoCloseDelay: 3000 })
    snackbar (message, options = {}) {
      isHeard('bc-snackbar:message')
      bus().emit('bc-snackbar:message', { ...options, message })
    },
    // notify({ title, text, icon, color, dismissible, autoCloseDelay }) or notify('text')
    notify (options) {
      isHeard('bc-notification')
      bus().emit('bc-notification', toOptions(options, 'text'))
    },
    // loading() / loading(true, { message }) shows the app's loading overlay, loading(false) hides it; counted, so
    // every loading(true) needs its loading(false)
    loading (visible = true, options = {}) {
      if (visible) {
        isHeard('bc-loading-overlay:show')
        bus().emit('bc-loading-overlay:show', { ...options })
      } else {
        bus().emit('bc-loading-overlay:hide')
      }
    },
    // confetti() from the window's center, confetti({ source, colors, count, spread }): source an element, a selector,
    // a pointer event or a viewport point { x, y }
    confetti (options = {}) {
      isHeard('bc-confetti:burst')
      bus().emit('bc-confetti:burst', { ...(options || {}) })
    },
    // await alert({ title, message, confirmLabel, color, icon, appearance }) or alert('Saved'): resolves once closed
    alert (options) {
      return ask('alert', toOptions(options, 'message'), undefined)
    },
    // await confirm({ title, message, confirmLabel, cancelLabel, color, icon, appearance }) or confirm('Delete?'):
    // true or false
    confirm (options) {
      return ask('confirm', toOptions(options, 'message'), false)
    },
    // await prompt({ title, message, value, label, placeholder, hint, type, rules, ... }): the text, or null
    prompt (options) {
      return ask('prompt', toOptions(options, 'message'), null)
    },
    // isDarkTheme() ? 'a' : 'b': whether <bc-app> shows the dark theme (false without a <bc-app>)
    isDarkTheme () {
      return theme.dark
    },
    // internal: set by <bc-app> whenever its dark prop changes, and to false when it unmounts
    setDarkTheme (dark) {
      theme.dark = Boolean(dark)
    }
  }
}
