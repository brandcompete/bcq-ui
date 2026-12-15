# Circular Progress (`bc-circular-progress`)

Docs: https://bcq-ui.brandcompete.com/ui/circular-progress/

The `circular-progress` [component](https://bcq-ui.brandcompete.com/ui/) is a ring version of the [progressbar](https://bcq-ui.brandcompete.com/ui/progressbar/), for places too small for a bar: buttons, cards, list items or a [loading overlay](https://bcq-ui.brandcompete.com/ui/loading-overlay/). It fills up to `value` out of `comparator`, optionally showing the percentage in the middle, which the default slot can replace with an icon or a count. `indeterminate` turns it into a spinner. Sizes, thickness, start angle, direction and the UI colors shape its look, and screen readers announce it as a progress bar.

## `<bc-circular-progress>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `comparator` | Number |  | 100 | The maximum: the ring is full at `value` = `comparator`, as in the [progressbar](https://bcq-ui.brandcompete.com/ui/progressbar/) |
| `diameter` | String |  | undefined | Any CSS length, e.g. `'1em'` to match the text around it; overrides `size` |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `indeterminate` | Boolean |  | false | A spinning arc for work of unknown length; under reduced motion a still arc with a slow pulse |
| `inert` | Boolean |  | false | Sets the component to inert |
| `label` | String |  | undefined | A text below the ring, which also names it for screen readers |
| `labels` | Object |  | {} | Texts for screen readers, merged over `{ progress: 'Progress' }`: `progress` names the ring when it has no `label` |
| `labels-uppercase` | Boolean |  | false | Uppercase `label` |
| `percentage-to-fixed` | Number |  | 0 | Decimals of the percentage shown by `show-value` and read by screen readers |
| `progress-color` | String |  | 'primary' | One of the UI colors, or `'current'` for the text color (with a faint track in it), e.g. inside a button |
| `reversed` | Boolean |  | false | Fills counter-clockwise |
| `rotate` | Number |  | 0 | Start angle in degrees, clockwise from the top |
| `rounded` | Boolean |  | true | Rounded ends of the arc |
| `show-value` | Boolean |  | false | Shows the percentage in the middle (not while `indeterminate`) |
| `size` | String |  | 'md' | `xs`, `sm`, `md`, `lg` or `xl`: the ring's diameter, from 1.25rem to 6rem |
| `thickness` | Number |  | 10 | The ring's width as a percentage of the diameter, so it keeps its proportions at every size |
| `track-color` | String |  | undefined | One of the UI colors for the track (its soft shade); by default the progressbar's track color |
| `value` | Number |  | 0 | The progress, from 0 to `comparator` |

### Slots

| Slot | Description |
| --- | --- |
| `default` | Content in the middle instead of the percentage, e.g. an icon or a count; gets `{ value, percentage }`. The CSS variable `--bc-circular-progress-diameter` lets it scale with the ring |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4', 'text-center']">
    <bc-circular-progress :value="progress" size="xl" progress-color="discovery" show-value label="Upload" :class="['m-2']" />
    <bc-circular-progress :value="step" :comparator="5" size="xl" progress-color="success" label="Steps" :class="['m-2']">
      <template v-slot="{ value }">
        <strong>{{ value }}/5</strong>
      </template>
    </bc-circular-progress>
    <bc-circular-progress indeterminate size="xl" label="Loading" :class="['m-2']" />
    <bc-container :class="['mt-3']">
      <bc-btn :disabled="saving" @click="save">
        <bc-circular-progress v-if="saving" indeterminate diameter="1em" :thickness="14" progress-color="current" :labels="{ progress: 'Saving' }" :class="['mr-1']" />
        {{ saving ? 'Saving' : 'Save' }}
      </bc-btn>
      <bc-btn :class="['ml-2']" @click="step = (step + 1) % 6">Next step</bc-btn>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      progress: 0,
      step: 2,
      saving: false,
      timer: null
    }
  },
  mounted () {
    // a fake upload, starting over when done
    this.timer = setInterval(() => {
      this.progress = this.progress >= 100 ? 0 : Math.min(100, this.progress + 7)
    }, 400)
  },
  beforeUnmount () {
    clearInterval(this.timer)
  },
  methods: {
    save () {
      this.saving = true
      setTimeout(() => {
        this.saving = false
      }, 2000)
    }
  }
}
</script>
```
