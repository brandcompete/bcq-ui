# Stepper (`bc-stepper`, `bc-stepper-step`)

Docs: https://bcq-ui.brandcompete.com/ui/stepper/

The `stepper` component guides users through a process one step at a time: sign-ups, checkouts, setup wizards or long forms split into parts. Each `<bc-stepper-step>` has a `label` in the header and its content in the default slot; `v-model:step` holds the current one. Steps can require a condition before moving on (`valid`, or an async `before-leave` check), headers can be made clickable (`editable`), and the steps can be stacked `vertical`ly for narrow layouts. Built on top of our [button](https://bcq-ui.brandcompete.com/ui/btn/) and [icon](https://bcq-ui.brandcompete.com/ui/icon/) components.

## `<bc-stepper>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:step` | Number |  | 0 | The current step, zero-based |
| `actions` | Boolean |  | true | Shows the built-in previous and next buttons below the content (the next button reads `finish-label` on the last step). Without them, move with the `next()`, `previous()` and `goTo()` methods or with `v-model:step` |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), used for the current step, the connectors between the passed steps and the buttons |
| `complete-color` | String |  | 'success' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), used for the indicator of completed steps |
| `complete-icon` | String |  | 'check' | [Icon](https://bcq-ui.brandcompete.com/ui/icon/) shown on completed steps. Change it together with `icon-provider` |
| `disabled` | Boolean |  | false | Sets the component to disabled: no step can be selected and the buttons are disabled |
| `editable` | Boolean |  | false | Makes the step headers clickable. Without it the headers only show the progress, and the user moves with the buttons |
| `error-icon` | String |  | 'alert' | [Icon](https://bcq-ui.brandcompete.com/ui/icon/) shown on steps in the error state. Change it together with `icon-provider` |
| `finish-icon` | String |  | 'check' | [Icon](https://bcq-ui.brandcompete.com/ui/icon/) on the right of the next button on the last step, replacing `next-icon`. Set it to an empty string to hide the icon. Change it together with `icon-provider` |
| `finish-label` | String |  | 'Finish' | Label of the next button on the last step |
| `font-weight` | String |  | 'semibold' | Font weight of the step labels, one of the font weight [typography](https://bcq-ui.brandcompete.com/content/typography/) CSS classes |
| `icon-provider` | String |  | 'mdi' | Component [icons](https://bcq-ui.brandcompete.com/ui/icon/) `provider`, for the step icons, `complete-icon`, `error-icon` and the loading button. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `inert` | Boolean |  | false | Applies the HTML `inert` attribute |
| `keep-alive` | Boolean |  | false | Keeps the content of visited steps rendered (hidden) after leaving them, so components inside keep their internal state, e.g. a selected file or an expanded panel. Without it, a step's content is created again each time the step is shown; values bound with `v-model` to your own data are kept either way. Switching `vertical` recreates the content |
| `labels` | Object |  | {} | Texts for screen readers, merged over the defaults (so a partial object works, e.g. for translations): `{ complete: 'completed', error: 'error' }`, read after the label of a completed step or a step with an error (which only their icons show) |
| `labels-uppercase` | Boolean |  | false | Sets the step labels, hints and button labels to uppercase |
| `next-icon` | String |  | 'chevron-right' | [Icon](https://bcq-ui.brandcompete.com/ui/icon/) on the right of the next button. Set it to an empty string to hide the icon. Change it together with `icon-provider` |
| `next-label` | String |  | 'Next' | Label of the next button |
| `non-linear` | Boolean |  | false | Lets the clickable headers (`editable`) and `goTo()` jump to any step. By default only the previous steps and the next one can be selected, so no step and none of its `valid`/`before-leave` conditions can be skipped; only the current step's conditions are checked when jumping ahead |
| `previous-icon` | String |  | 'chevron-left' | [Icon](https://bcq-ui.brandcompete.com/ui/icon/) on the left of the previous button. Set it to an empty string to hide the icon. Change it together with `icon-provider` |
| `previous-label` | String |  | 'Previous' | Label of the previous button |
| `size` | String |  | 'sm' | One of the text size [typography](https://bcq-ui.brandcompete.com/content/typography/) CSS classes, also used for the buttons |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants, applied to both buttons |
| `vertical` | Boolean |  | false | Stacks the steps vertically, showing the current step's content and buttons under its header |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:step` | Number | Emitted on updating the `v-model:step` |
| `complete` | - | Emitted when the next button (or `next()`) is used on the last step and its conditions are fulfilled |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The `<bc-stepper-step>` components, directly or through `v-for`/`<template>`; other content is ignored |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `next()` | Promise | Moves to the next step, or emits `complete` on the last one, if the current step's `valid` and `before-leave` allow it. Resolves to `true` if it moved. Call it through a [template ref](https://vuejs.org/guide/essentials/template-refs.html), e.g. `this.$refs.stepper.next()` |
| `previous()` | Promise | Moves to the previous step (without checking any conditions). Resolves to `true` if it moved |
| `goTo(index)` | Promise | Moves to the step with the zero-based `index`, only to the previous steps or the next one unless `non-linear`, never to disabled steps; moving forward checks the current step's conditions first. Resolves to `true` if it moved |
| `getSteps()` | Array | Returns the props of all `<bc-stepper-step>` components, in order, with their defaults applied |

## `<bc-stepper-step>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `before-leave` | Function |  | undefined | Called with `{ from, to }` before moving forward from this step (`to` is `null` when finishing). Return `false`, or a Promise resolving to `false`, to stay on the step; the next button shows a loading state while the Promise is pending. For checks that need code, e.g. validating a form on the server |
| `complete` | Boolean |  | false | Shows the step as completed (the steps before the current one are always shown as completed) |
| `disabled` | Boolean |  | false | The step can't be selected |
| `error` | Boolean |  | false | Shows the step in the error state |
| `hint` | String |  | undefined | Smaller text under the label |
| `icon` | String |  | undefined | [Icon](https://bcq-ui.brandcompete.com/ui/icon/) shown instead of the step number |
| `label` | String | yes | undefined | Step label shown in the header |
| `valid` | Boolean |  | true | Whether the stepper may move on from this step. Bind it to a condition, e.g. `:valid="form.email !== ''"`: while it is `false`, the next button keeps the user on the step and shows it in the error state |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The step content, shown while the step is the current one |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-stepper v-model:step="step" editable finish-label="Place order" @complete="placeOrder">
      <bc-stepper-step label="Cart" hint="2 items" icon="cart">
        <p :class="['mb-2']">Noise-cancelling headphones, Wireless charger</p>
      </bc-stepper-step>
      <bc-stepper-step label="Shipping" hint="Delivery address" icon="truck" :valid="address.length > 0">
        <bc-text-field v-model:value="address" label="Address (required to continue)" :class="['mb-2']" />
      </bc-stepper-step>
      <bc-stepper-step label="Payment" icon="credit-card" :before-leave="checkCard">
        <bc-checkbox v-model:checked="cardVerified" label="Card verified (checked after a short delay)" :class="['mb-2']" />
      </bc-stepper-step>
      <bc-stepper-step label="Review" icon="check-decagram" :complete="ordered">
        <p :class="['mb-2']">Shipping to: {{ address }}</p>
      </bc-stepper-step>
    </bc-stepper>
    <p :class="['mt-4', 'opacity-70']">Step: {{ step + 1 }} of 4{{ ordered ? ', order placed' : '' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      step: 0,
      address: '',
      cardVerified: false,
      ordered: false
    }
  },
  methods: {
    // before-leave may return a promise: the next button shows a spinner meanwhile
    checkCard () {
      return new Promise(resolve => {
        setTimeout(() => resolve(this.cardVerified), 800)
      })
    },
    placeOrder () {
      this.ordered = true
    }
  }
}
</script>
```
