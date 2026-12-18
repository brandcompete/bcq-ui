import { getCurrentInstance, inject } from 'vue'
import { applyTheme } from './theme.js'

// app-wide defaults: app.use(BcqUi, { locale, ruleMessages, defaults: { '*': {...}, BcBtn: {...} } }), or
// app.use(BcqDefaults, ...) for apps without the plugin. The settings are provided to the app; every library
// component's prop defaults are wrapped (withAppDefaults(), in each component folder's index.js) to look them up when
// a tag doesn't set the prop, so the lookup is per app and needs no code in the components.

// Symbol.for: the same key if the library is loaded twice (e.g. the sources and the bundle)
export const SETTINGS_KEY = Symbol.for('bcq-ui:settings')

const WRAPPED = Symbol.for('bcq-ui:wrapped')

const camelize = name => String(name).replace(/-(\w)/g, (match, letter) => letter.toUpperCase())
// 'bc-btn', 'BcBtn' and 'bcBtn' all become 'BcBtn'; '*' stays
const componentKey = name => {
  if (name === '*') {
    return name
  }
  const camel = camelize(name)
  return camel.charAt(0).toUpperCase() + camel.slice(1)
}

const normalizeDefaults = (defaults = {}) => {
  const result = {}
  Object.keys(defaults || {}).forEach(name => {
    const props = defaults[name] || {}
    const key = componentKey(name)
    result[key] = result[key] || {}
    Object.keys(props).forEach(prop => {
      result[key][camelize(prop)] = props[prop]
    })
  })
  return result
}

// provides the settings to the app; called again (BcqDefaults and BcqUi both used) it merges into the same object
export function setAppDefaults (app, options = {}) {
  const current = app.runWithContext(() => inject(SETTINGS_KEY, null))
  const settings = current || { locale: undefined, ruleMessages: {}, defaults: {} }
  if (options.locale) {
    settings.locale = options.locale
  }
  if (options.ruleMessages) {
    settings.ruleMessages = { ...settings.ruleMessages, ...options.ruleMessages }
  }
  const defaults = normalizeDefaults(options.defaults)
  Object.keys(defaults).forEach(name => {
    settings.defaults[name] = { ...settings.defaults[name], ...defaults[name] }
  })
  if (!current) {
    app.provide(SETTINGS_KEY, settings)
  }
  return settings
}

// the app's default for one prop of a component: its own entry, then '*', then the locale for locale props
export function appDefault (settings, componentName, prop) {
  if (!settings) {
    return undefined
  }
  const own = settings.defaults[componentName]
  if (own && own[prop] !== undefined) {
    return own[prop]
  }
  const all = settings.defaults['*']
  if (all && all[prop] !== undefined) {
    return all[prop]
  }
  return prop === 'locale' ? settings.locale : undefined
}

const isBooleanType = type => type === Boolean || (Array.isArray(type) && type.includes(Boolean))

// replaces a prop's default by one that asks the app first; Vue runs default functions with the instance current,
// so inject() works there. Function props take their default as a value, never called, so they keep theirs.
const wrapProps = props => {
  if (!props || Array.isArray(props)) {
    return
  }
  Object.keys(props).forEach(key => {
    const raw = props[key]
    const option = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : { type: raw }
    if (option[WRAPPED] || option.type === Function || option.skipFactory) {
      return
    }
    const hasDefault = Object.prototype.hasOwnProperty.call(option, 'default')
    const original = option.default
    const prop = camelize(key)
    option.default = function (rawProps) {
      const instance = getCurrentInstance()
      const value = instance ? appDefault(inject(SETTINGS_KEY, null), instance.type.name, prop) : undefined
      if (value !== undefined) {
        return value
      }
      if (!hasDefault) {
        // what Vue gives an absent prop without a default
        return isBooleanType(option.type) ? false : undefined
      }
      return typeof original === 'function' ? original.call(this, rawProps) : original
    }
    option[WRAPPED] = true
    props[key] = option
  })
}

// wraps the props of a component, its mixins and the components it registers locally (once each)
export function withAppDefaults (component) {
  if (!component || typeof component !== 'object' || component[WRAPPED]) {
    return component
  }
  component[WRAPPED] = true
  wrapProps(component.props)
  const mixins = component.mixins || []
  mixins.forEach(mixin => {
    if (mixin && !mixin[WRAPPED]) {
      mixin[WRAPPED] = true
      wrapProps(mixin.props)
    }
  })
  Object.values(component.components || {}).forEach(withAppDefaults)
  return component
}

// the plugin for apps without app.use(BcqUi) (auto-import): app.use(BcqDefaults, { locale, defaults })
export const BcqDefaults = {
  install (app, options = {}) {
    setAppDefaults(app, options)
    if (options.theme) {
      applyTheme(options.theme)
    }
  }
}
