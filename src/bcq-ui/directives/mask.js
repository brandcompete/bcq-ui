import { applyMask, formatMaskInput, isMaskComplete, isNumericMask, maskPlaceholder } from '../components/text-field/mask.js'

// v-mask: the input mask of <bc-text-field> for a plain <input> (or the first input inside the element), over the
// same helpers. The value is a pattern, a function of the current text returning one, or
// { mask, case: 'upper' | 'lower', placeholder: '_' }. Its input listener runs in the capture phase, so the text is
// formatted before v-model's listener on the same element reads it; a value set from outside is only shown formatted
// (as in the text field). A mask-complete event (detail: true or false, bubbling) says whether every token is filled.
const Mask = {
  mounted (element, binding) {
    const input = element.tagName === 'INPUT' ? element : element.querySelector('input')
    if (!input) {
      return
    }
    const state = {
      input,
      options: Mask.options(binding.value),
      masked: '',
      complete: false,
      ownInputMode: !input.hasAttribute('inputmode')
    }
    state.onInput = $event => Mask.onInput(state, $event)
    input.addEventListener('input', state.onInput, true)
    element._bcMask = state
    Mask.sync(state)
  },
  updated (element, binding) {
    const state = element._bcMask
    if (state) {
      state.options = Mask.options(binding.value)
      Mask.sync(state)
    }
  },
  beforeUnmount (element) {
    const state = element._bcMask
    if (state) {
      state.input.removeEventListener('input', state.onInput, true)
      delete element._bcMask
    }
  },
  options (value) {
    if (typeof value === 'string' || typeof value === 'function') {
      return {
        mask: value
      }
    }
    return value || {}
  },
  pattern (state, text) {
    const mask = state.options.mask
    return typeof mask === 'function' ? String(mask(text == null ? '' : String(text)) || '') : String(mask || '')
  },
  onInput (state, $event) {
    if (!state.options.mask) {
      return
    }
    const input = state.input
    const caret = input.selectionStart == null ? input.value.length : input.selectionStart
    const { masked, position } = formatMaskInput(input.value, caret, $event.inputType, state.masked, text => Mask.pattern(state, text), state.options.case)
    input.value = masked
    if (document.activeElement === input) {
      input.setSelectionRange(position, position)
    }
    state.masked = masked
    Mask.updateComplete(state)
  },
  // the current value formatted (a value set from outside, a changed mask), the placeholder and the keyboard
  sync (state) {
    const input = state.input
    if (!state.options.mask) {
      state.masked = input.value
      return
    }
    const masked = applyMask(input.value, Mask.pattern(state, input.value), state.options.case)
    if (masked !== input.value) {
      input.value = masked
    }
    state.masked = masked
    if (state.options.placeholder) {
      input.placeholder = maskPlaceholder(Mask.pattern(state, ''), state.options.placeholder)
    }
    // a numeric keyboard on touch devices for digit-only masks, unless the input has an inputmode of its own
    if (state.ownInputMode) {
      const numeric = typeof state.options.mask === 'string' && isNumericMask(state.options.mask)
      if (numeric) {
        input.setAttribute('inputmode', 'numeric')
      } else {
        input.removeAttribute('inputmode')
      }
    }
    Mask.updateComplete(state)
  },
  updateComplete (state) {
    const complete = isMaskComplete(state.masked, Mask.pattern(state, state.masked))
    if (complete !== state.complete) {
      state.complete = complete
      state.input.dispatchEvent(new CustomEvent('mask-complete', {
        bubbles: true,
        detail: complete
      }))
    }
  }
}

export default Mask
