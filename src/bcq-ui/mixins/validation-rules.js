// the rules of the shared validation (the rules prop of the form fields, see validation.js): a rule is
// - a function of the value returning true (valid), an error message, false (the invalid message) or a Promise of these
// - a string naming a built-in rule without a parameter: 'required', 'email'
// - an object with one built-in rule and an optional message: { required: true }, { minLength: 3, message: '...' }
// built-in rules other than required pass empty values, so optional fields are only checked once filled in

import { passwordStrength } from '../components/text-field/strength'

export const DEFAULT_RULE_MESSAGES = {
  invalid: 'This value is not valid',
  required: 'This field is required',
  min: 'Enter at least {min}',
  max: 'Enter at most {max}',
  minLength: 'Enter at least {minLength} characters',
  maxLength: 'Enter at most {maxLength} characters',
  minItems: 'Choose at least {minItems}',
  maxItems: 'Choose at most {maxItems}',
  pattern: 'This value does not have the expected format',
  email: 'Enter a valid email address',
  minStrength: 'Choose a stronger password',
  checking: 'Checking…'
}

// the built-in rules, in the order they are checked when an object names more than one
export const BUILT_IN_RULES = [
  'required',
  'min',
  'max',
  'minLength',
  'maxLength',
  'minItems',
  'maxItems',
  'pattern',
  'email',
  'minStrength'
]

// a simple check (something@domain.tld), like the browsers' type="email" but requiring a dot in the domain
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/

// empty: nothing, blank text, an empty list (multiple dropdowns, chips, ranges without both ends) or an unchecked box
export function isEmptyValue (value) {
  if (value == null || value === false) {
    return true
  }
  if (typeof value === 'string') {
    return value.trim() === ''
  }
  if (Array.isArray(value)) {
    return value.length === 0 || value.every(isEmptyValue)
  }
  return false
}

function toNumber (value) {
  if (typeof value === 'number') {
    return value
  }
  const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN
  return number
}

function toPattern (pattern) {
  if (pattern instanceof RegExp) {
    return pattern
  }
  // a string pattern matches the whole value, as the pattern attribute of <input> does
  return new RegExp(`^(?:${pattern})$`)
}

// whether a value passes one built-in rule; context.strength is the field's own strength function (a text field's
// strength prop), so minStrength agrees with its meter
function passes (name, parameter, value, context) {
  if (name === 'required') {
    return !parameter || !isEmptyValue(value)
  }
  if (isEmptyValue(value)) {
    return true
  }
  const length = value == null ? 0 : (Array.isArray(value) ? value.length : String(value).length)
  switch (name) {
    case 'min':
      return toNumber(value) >= parameter
    case 'max':
      return toNumber(value) <= parameter
    case 'minLength':
    case 'minItems':
      return length >= parameter
    case 'maxLength':
    case 'maxItems':
      return length <= parameter
    case 'pattern':
      return toPattern(parameter).test(String(value))
    case 'email':
      return !parameter || EMAIL_PATTERN.test(String(value).trim())
    case 'minStrength':
      return Math.floor(Number((context.strength || passwordStrength)(String(value))) || 0) >= parameter
  }
  return true
}

// the message with {name} placeholders filled from the rule, or the message function's result
function makeMessage (message, rule, value) {
  if (typeof message === 'function') {
    return message(value, rule)
  }
  return String(message).replace(/\{(\w+)\}/g, (match, key) => rule[key] !== undefined ? rule[key] : match)
}

// the result of one rule: true, an error message, or a Promise of either
export function checkRule (rule, value, messages = DEFAULT_RULE_MESSAGES, context = {}) {
  if (typeof rule === 'function') {
    const result = rule(value)
    const toMessage = answer => answer === true ? true : (typeof answer === 'string' && answer ? answer : messages.invalid)
    return result && typeof result.then === 'function' ? result.then(toMessage) : toMessage(result)
  }
  const object = typeof rule === 'string' ? { [rule]: true } : (rule || {})
  const failed = BUILT_IN_RULES.find(name => object[name] !== undefined && !passes(name, object[name], value, context))
  if (!failed) {
    return true
  }
  return makeMessage(object.message || messages[failed] || messages.invalid, object, value)
}

// runs the rules in order and resolves to the first error message, or null when all pass; a rule only runs once the
// ones before it passed, so an async check (e.g. asking a server) isn't made for a value already known to be wrong
export function checkRules (rules, value, messages = DEFAULT_RULE_MESSAGES, context = {}) {
  return (rules || []).reduce((previous, rule) => previous.then(error => {
    return error !== null ? error : Promise.resolve(checkRule(rule, value, messages, context)).then(result => result === true ? null : result)
  }), Promise.resolve(null))
}

// whether the rules contain a required rule (for aria-required)
export function hasRequiredRule (rules) {
  return (rules || []).some(rule => rule === 'required' || (rule && typeof rule === 'object' && rule.required === true))
}
