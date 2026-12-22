# Range Slider (`bc-range-slider`)

Docs: https://bcq-ui.brandcompete.com/forms/range-slider/

A customizable range [slider](https://bcq-ui.brandcompete.com/forms/slider/) component built on top of the native `input[type="range"]`, extended to support two thumbs for selecting value intervals. It provides smooth interactions, accessible keyboard and touch controls. The component supports flexible styling and can adapt to different scales, including linear and custom mappings. Designed to be lightweight and easy to integrate into modern UI frameworks.

## `<bc-range-slider>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | Array |  | [0, 100] | Min and max slider values |
| `block` | Boolean |  | true | Render as `block` or `inline-block` level element |
| `color` | String |  | 'primary' | Thumbs and selected range color. One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `error` | Boolean |  | false | Shows the error state |
| `font-size` | String |  | 'sm' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `height` | Number |  | 8 | Height of the component in pixels. Unit is appended automatically |
| `hint` | String |  | undefined | Optional component hint, rendered at the bottom right; a failed rule's message replaces it |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `label` | String |  | undefined | Optional component label, rendered at the top left |
| `labels` | Object |  | {} | Texts for screen readers, merged over the defaults (so a partial object works, e.g. for translations): `{ maximum: 'maximum', minimum: 'minimum' }`, the names of the two thumbs, after the `label` |
| `labels-uppercase` | Boolean |  | false | Sets `label` and `hint` to uppercase |
| `length` | String |  | '200px' | The track's length in any CSS unit when `vertical` |
| `max` | Number \| String |  | 100 | Max possible value. Negative value is allowed |
| `min` | Number |  | 0 | Min possible value. Negative value is allowed |
| `min-max-labels` | Boolean |  | true | Toggle the `min` and `max` value labels |
| `name` | String |  | undefined | Optional input `name` attribute |
| `persistent-tooltip` | Boolean |  | false | Show the tooltips all the time, not only on hover, keyboard focus and drag; a horizontal slider makes room for them above the track |
| `rounded` | Boolean |  | true | Render the slider and the slider thumb rounded or square |
| `rules` | Array |  | [] | Validation rules for the value, checked in order; the first failed rule's message replaces the hint and marks the slider invalid. Functions of the value, which is both ends as `[low, high]`, returning `true`, a message or a Promise (the built-in `min`/`max` rules compare one number, so they don't apply to the pair); see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `show-selected-range` | Boolean |  | true | Render a colored baw between the thumbs |
| `show-thumb` | Boolean |  | true | Show the thumbs; hidden, they still take presses, drags and the keyboard, e.g. for a progress-like look |
| `step` | Number \| String |  | 1 | Input `step` attribute |
| `tooltip` | Boolean |  | true | Show each end's value in a tooltip that follows its thumb, on hover, keyboard focus and drag (always with `persistent-tooltip`) |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on focus out, `'input'` on every change (also while dragging), `'submit'` only by the form or `validate()`. While a message is shown, every change checks again |
| `variant` | String |  | 'solid' | Thumbs and selected range color variant. One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |
| `vertical` | Boolean |  | false | Render the slider upright, the minimum at the bottom (Up/Down arrows move the thumbs); the length comes from `length`, the tooltips show on the right |
| `width` | String |  | undefined | Optional CSS `width` in any unit |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:value` | Number | Emitted on slider input |
| `default` | Default | Default JavaScript events |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `validate()` | Promise | Checks the `rules` now and shows the first failed rule's message; resolves to whether the value is valid |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-range-slider v-model:value="price" label="Price (EUR)" hint="Drag both handles" :min="0" :max="500" :step="10" />
        <p :class="['mt-2', 'opacity-70']">From {{ price[0] }} to {{ price[1] }} EUR</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-range-slider v-model:value="temperature" label="Temperature (°C)" color="info" variant="soft" :min="-20" :max="40" />
        <p :class="['mt-2', 'opacity-70']">Value: {{ JSON.stringify(temperature) }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-range-slider v-model:value="hours" label="Opening hours" color="success" :min="0" :max="24" :min-max-labels="false" :rounded="false" />
        <p :class="['mt-2', 'opacity-70']">Open {{ hours[0] }}:00 - {{ hours[1] }}:00</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-range-slider :value="[20, 60]" label="Disabled" color="secondary" disabled />
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      price: [50, 250],
      temperature: [18, 24],
      hours: [9, 17]
    }
  }
}
</script>
```
