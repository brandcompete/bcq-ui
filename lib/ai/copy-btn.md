# Copy Button (`bc-copy-btn`)

Docs: https://bcq-ui.brandcompete.com/ui/copy-btn/

The `copy-btn` [component](https://bcq-ui.brandcompete.com/ui/) is a [button](https://bcq-ui.brandcompete.com/ui/btn/) that copies a text to the clipboard: a fixed string, the result of a function, or the value or text of another element on the page. After a click it briefly shows a check mark (or that copying failed) and announces the result to screen readers. It shows only its icon by default, named and with a tooltip, or a label next to it. On plain http pages, where browsers offer no clipboard API, it falls back to the older copy command.

## `<bc-copy-btn>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `block` | Boolean |  | false | Makes the button as wide as its container |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `copied-color` | String |  | 'success' | The color while showing that the text was copied; an empty string keeps `color` |
| `copied-duration` | Number |  | 2000 | How long (ms) the copied or failed state is shown before the button goes back to its icon and label |
| `copied-icon` | String |  | 'check' | The icon while showing that the text was copied |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `elevation` | String |  | 'none' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `failed-color` | String |  | 'danger' | The color while showing that copying failed; an empty string keeps `color` |
| `failed-icon` | String |  | 'close' | The icon while showing that copying failed |
| `font-weight` | String |  | 'medium' | The label's font weight |
| `icon` | String |  | 'content-copy' | The button's icon |
| `icon-provider` | String |  | 'mdi' | The icon font |
| `inert` | Boolean |  | false | Sets the component to inert |
| `label` | String |  | undefined | A visible label next to the icon, e.g. `'Copy link'`; while copied it reads `labels.copied`. Without it (and without the default slot) the button shows only the icon, named by `labels.copy` |
| `labels` | Object |  | {} | Texts for the tooltip and screen readers, merged over `{ copy: 'Copy', copied: 'Copied', failed: 'Copy failed' }`: `copy` names an icon-only button, `copied`/`failed` are announced after a click and shown in the tooltip (and as the label) meanwhile |
| `roundness` | String |  | 'full' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `size` | String |  | 'sm' | Component size: the font size and the paddings. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `target` | String |  | undefined | Selector of an element to copy from when there is no `text`: the value of an input, textarea or select, else the element's text content |
| `text` | String\|Function |  | undefined | The text to copy, or a function returning it (or a Promise of it), called on each click |
| `uppercase` | Boolean |  | false | Renders the label uppercase |
| `variant` | String |  | 'soft' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `copy` | String | Emitted with the copied text |
| `error` | Error | Emitted when the browser refused to copy (e.g. denied permission) or the `text` function failed |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The label instead of `label`, scoped with `{ state }` (`'idle'`, `'copied'` or `'failed'`) |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `copy()` | Promise | Copies like a click; resolves to `true` when copied, `false` when there was nothing to copy or it failed |
| `reset()` | undefined | Ends the copied or failed state at once |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <p :class="['mb-2']">
      <code>{{ command }}</code>
      <bc-copy-btn :text="command" :class="['ml-2']" @copy="onCopy" @error="onError" />
    </p>
    <bc-text-field id="example-copy-field" v-model:value="message" label="Message" :class="['mb-2']" />
    <bc-copy-btn target="#example-copy-field input" label="Copy message" variant="outline" @copy="onCopy" @error="onError" />
    <p :class="['mt-4', 'text-sm']">{{ status }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      command: 'npm install @martin.ivanov.brandcompete/bcq-ui',
      message: 'Hello from bc-copy-btn',
      status: 'Nothing copied yet'
    }
  },
  methods: {
    onCopy (text) {
      this.status = `Copied: ${text}`
    },
    onError () {
      this.status = 'The browser refused to copy'
    }
  }
}
</script>
```
