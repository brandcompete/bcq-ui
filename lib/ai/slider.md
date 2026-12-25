# Slider (`bc-slider`)

Docs: https://bcq-ui.brandcompete.com/forms/slider/

The `slider` component is regarded as a better visualization of the number [input](https://bcq-ui.brandcompete.com/forms/text-field/). It is used for gathering numerical user data and usable both in [ui](https://bcq-ui.brandcompete.com/ui/) and [form](https://bcq-ui.brandcompete.com/forms/) scenarios. Make sure you check [range-slider](https://bcq-ui.brandcompete.com/forms/range-slider/) if you are looking for additional functionality for selecting value intervals.

## `<bc-slider>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | Number \| String |  | 0 | Input `value` attribute |
| `aria-label` | String |  | undefined | The input's name for screen readers when there is no visible `label`, e.g. a seek bar |
| `block` | Boolean |  | true | Render as `block` or `inline-block` level element |
| `color` | String |  | 'primary' | Thumbs and selected range color. One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `error` | Boolean |  | false | Shows the error state |
| `font-size` | String |  | 'sm' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `height` | Number |  | 8 | Height of the component in pixels. Unit is appended automatically |
| `hint` | String |  | undefined | Optional component hint, rendered at the bottom right; a failed rule's message replaces it |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `label` | String |  | undefined | Optional component label, rendered at the top left |
| `labels-uppercase` | Boolean |  | false | Sets `label` and `hint` to uppercase |
| `length` | String |  | '200px' | The track's length in any CSS unit when `vertical` |
| `max` | Number \| String |  | 100 | Max possible value. Negative value is allowed |
| `min` | Number |  | 0 | Min possible value. Negative value is allowed |
| `min-max-labels` | Boolean |  | true | Toggle the `min` and `max` value labels |
| `name` | String |  | undefined | Optional input `name` attribute |
| `persistent-tooltip` | Boolean |  | false | Show the tooltip all the time, not only on hover, keyboard focus and drag; a horizontal slider makes room for it above the track |
| `rounded` | Boolean |  | true | Render the slider and the slider thumb rounded or square |
| `rules` | Array |  | [] | Validation rules for the value, checked in order; the first failed rule's message replaces the hint and marks the slider invalid. Objects (`{ min: 10 }`, `{ max: 80, message: '...' }`) or functions of the value returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `show-selected-range` | Boolean |  | true | Render a colored baw between the thumbs |
| `show-thumb` | Boolean |  | true | Show the thumb; hidden, it still takes presses, drags and the keyboard, e.g. for a progress-like look |
| `step` | Number \| String |  | 1 | Input `step` attribute |
| `tooltip` | Boolean |  | true | Show the value in a tooltip that follows the thumb, on hover, keyboard focus and drag (always with `persistent-tooltip`) |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on focus out, `'input'` on every change (also while dragging), `'submit'` only by the form or `validate()`. While a message is shown, every change checks again |
| `value-template` | Function |  | undefined | Formats the value shown in the tooltip and read by screen readers (`aria-valuetext`), e.g. `value => `${value}%`` |
| `variant` | String |  | 'solid' | Thumbs and selected range color variant. One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |
| `vertical` | Boolean |  | false | Render the slider upright, the minimum at the bottom (Up/Down arrows move the thumb); the length comes from `length`, the tooltip shows on the right |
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
        <bc-slider v-model:value="volume" label="Volume" hint="0 to 100" :min="0" :max="100" />
        <p :class="['mt-2', 'opacity-70']">Volume: {{ volume }}%</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-slider v-model:value="brightness" label="Brightness" color="caution" variant="soft" :min="0" :max="100" :step="10" />
        <p :class="['mt-2', 'opacity-70']">Brightness: {{ brightness }}% (steps of 10)</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-slider v-model:value="guests" label="Guests" color="discovery" :min="1" :max="12" :min-max-labels="false" :tooltip="false" />
        <p :class="['mt-2', 'opacity-70']">{{ guests }} {{ guests === 1 ? 'guest' : 'guests' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-slider :value="40" label="Disabled" color="secondary" disabled />
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      volume: 65,
      brightness: 70,
      guests: 4
    }
  }
}
</script>
```
