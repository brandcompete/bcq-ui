# Progressbar (`bc-progressbar`)

Docs: https://bcq-ui.brandcompete.com/ui/progressbar/

The `progressbar` component is used to convey data visually to users. They can also represent an indeterminate amount, such as [loading](https://bcq-ui.brandcompete.com/ui/loading-overlay/) or processing. For different application scenarios, you should also have a look at our [skeleton-loader](https://bcq-ui.brandcompete.com/ui/skeleton-loader/) component.

## `<bc-progressbar>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | Number |  | 0 | Component value model |
| `block` | Boolean |  | true | Render as `block` or `inline-block` level element |
| `comparator` | Number |  | 100 | The `comparator`, along with `v-model:value` against which the progress will be calculated |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `elevation` | String |  | 'none' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `height` | String |  | '8px' | CSS `height` of the component in any suitable unit |
| `hint` | String |  | undefined | Optional component hint, rendered at the bottom right |
| `icon-cursor` | String |  | 'default' | Icon CSS `cursor` |
| `icon-left` | String |  | undefined | Optional left icon |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `icon-right` | String |  | undefined | Optional right icon |
| `indeterminate` | Boolean |  | false | Sets progress to indeterminate |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `label` | String |  | undefined | Optional component label, rendered at the top left |
| `labels` | Object |  | {} | Texts for screen readers, merged over the defaults (so a partial object works, e.g. for translations): `{ progress: 'Progress' }`, the name of the progress bar when there is no `label` |
| `labels-uppercase` | Boolean |  | false | Sets `label` and `hint` to uppercase |
| `percentage-to-fixed` | Number |  | 0 | Formats the percentage number using fixed-point notation |
| `progress-color` | String |  | 'secondary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `reversed` | Boolean |  | false | Render the progressbar reversed (right to left) |
| `roundness` | String |  | 'full' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `size` | String |  | 'sm' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `tag` | String |  | 'div' | Topmost HTML tag or Vue component |
| `width` | String |  | undefined | Component CSS `width` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:value` | Number | Progress value |
| `icon-left-click` | HTMLElement | Left icon click |
| `icon-right-click` | HTMLElement | Right icon click |
| `default` | Default | Default JavaScript events |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-progressbar v-model:value="upload" label="Uploading report-2026.pdf" :hint="`${upload}%`" progress-color="primary" :class="['mb-6']" />
    <bc-progressbar :value="storage" :comparator="128" label="Storage" :hint="`${storage} of 128 GB`" progress-color="caution" height="12px" :class="['mb-6']" />
    <bc-progressbar indeterminate label="Syncing" progress-color="discovery" labels-uppercase :class="['mb-6']" />
    <bc-progressbar v-model:value="volume" icon-left="volume-minus" icon-right="volume-plus" icon-cursor="pointer" progress-color="success" @icon-left-click="changeVolume(-10)" @icon-right-click="changeVolume(10)" />
    <p :class="['mt-2', 'opacity-70']">Volume: {{ volume }}% (click the icons)</p>
    <bc-btn size="sm" icon-left="upload" :class="['mt-4']" @click="startUpload">Upload again</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      upload: 0,
      storage: 92,
      volume: 40,
      timer: null
    }
  },
  mounted () {
    this.startUpload()
  },
  beforeUnmount () {
    clearInterval(this.timer)
  },
  methods: {
    startUpload () {
      clearInterval(this.timer)
      this.upload = 0
      this.timer = setInterval(() => {
        this.upload = Math.min(this.upload + 5, 100)
        if (this.upload === 100) {
          clearInterval(this.timer)
        }
      }, 200)
    },
    changeVolume (step) {
      this.volume = Math.min(Math.max(this.volume + step, 0), 100)
    }
  }
}
</script>
```
