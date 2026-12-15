# Slider (`bc-slider`)

Docs: https://bcq-ui.brandcompete.com/forms/slider/

The `slider` component is regarded as a better visualization of the number [input](https://bcq-ui.brandcompete.com/forms/text-field/). It is used for gathering numerical user data and usable both in [ui](https://bcq-ui.brandcompete.com/ui/) and [form](https://bcq-ui.brandcompete.com/forms/) scenarios. Make sure you check [range-slider](https://bcq-ui.brandcompete.com/forms/range-slider/) if you are looking for additional functionality for selecting value intervals.

## `<bc-slider>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | Number \| String |  | 0 | Input `value` attribute |
| `block` | Boolean |  | true | Render as `block` or `inline-block` level element |
| `color` | String |  | 'primary' | Thumbs and selected range color. One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `font-size` | String |  | 'sm' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `height` | Number |  | 8 | Height of the component in pixels. Unit is appended automatically |
| `hint` | String |  | undefined | Optional component hint, rendered at the bottom right |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `label` | String |  | undefined | Optional component label, rendered at the top left |
| `labels-uppercase` | Boolean |  | false | Sets `label` and `hint` to uppercase |
| `max` | Number \| String |  | 100 | Max possible value. Negative value is allowed |
| `min` | Number |  | 0 | Min possible value. Negative value is allowed |
| `min-max-labels` | Boolean |  | true | Toggle the `min` and `max` value labels |
| `name` | String |  | undefined | Optional input `name` attribute |
| `rounded` | Boolean |  | true | Render the slider and the slider thumb rounded or square |
| `show-selected-range` | Boolean |  | true | Render a colored baw between the thumbs |
| `step` | Number \| String |  | 1 | Input `step` attribute |
| `tooltip` | Boolean |  | true | Show tooltip with the selected value |
| `variant` | String |  | 'solid' | Thumbs and selected range color variant. One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |
| `width` | String |  | undefined | Optional CSS `width` in any unit |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:value` | Number | Emitted on slider input |
| `default` | Default | Default JavaScript events |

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
