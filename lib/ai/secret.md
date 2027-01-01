# Secret (`bc-secret`)

Docs: https://bcq-ui.brandcompete.com/ui/secret/

The `secret` [UI component](https://bcq-ui.brandcompete.com/ui/) hides a sensitive value, such as an API key, an IBAN or a salary, until someone asks to see it. It can leave a few characters readable, hide itself again after a while and copy the value without showing it. A `value` given as text is still in the page's memory, so it is only safe from people looking at the screen; give a function instead, and the value is loaded only when it is revealed or copied.

## `<bc-secret>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:revealed` | Boolean |  | false | Whether the value is shown |
| `color` | String |  | 'primary' | The theme color of the buttons |
| `copyable` | Boolean |  | false | Adds a [copy button](https://bcq-ui.brandcompete.com/ui/copy-btn/), which copies the value without showing it |
| `disabled` | Boolean |  | false | Disables the buttons |
| `hide-after` | Number |  | 0 | Hides a shown value again after so many milliseconds; `0` leaves it |
| `icon-hide` | String |  | 'eye-off-outline' | The icon of the button while the value is shown |
| `icon-provider` | String |  | 'mdi' | [Icon](https://bcq-ui.brandcompete.com/content/icon/) provider |
| `icon-reveal` | String |  | 'eye-outline' | The icon of the button while the value is hidden |
| `inert` | Boolean |  | false | Makes the buttons unusable without changing their look |
| `label` | String |  | undefined | What the value is, e.g. `IBAN`: part of the buttons' names and tooltips (Show IBAN), so several on a page can be told apart |
| `labels` | Object |  | {} | Texts merged over `{ reveal: 'Show {label}', hide: 'Hide {label}', copy: 'Copy {label}', copied: 'Copied', copyFailed: 'Copy failed', hidden: 'hidden', failed: 'The value could not be loaded', value: 'value' }`: `hidden` is read by screen readers in place of the dots, `value` stands in for a missing `label` |
| `mask-char` | String |  | '•' | The character the value is hidden with |
| `mask-length` | Number |  | 8 | How many of them are shown: always the same number, so the mask doesn't tell how long the value is |
| `masked` | String |  | undefined | Your own text while the value is hidden, e.g. `•••• 3000` sent by the server next to a `value` function |
| `monospace` | Boolean |  | false | A monospaced font, for keys and tokens |
| `revealable` | Boolean |  | true | Turn it off for values that can only be copied |
| `size` | String |  | 'sm' | The size of the text and buttons: any [font size](https://bcq-ui.brandcompete.com/content/typography/) |
| `value` | String \| Number \| Function |  | undefined | The value, or a function giving it (also as a Promise), called each time it is revealed or copied; a loaded value is forgotten when hidden. Another text value is hidden again; in a list whose rows are reused give components with a function a `:key` |
| `visible-end` | Number |  | 0 | How many characters stay readable at the end. None do when they would be more than half of the value together with `visible-start`; not for functions, see `masked` |
| `visible-start` | Number |  | 0 | How many characters stay readable at the beginning |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `copy` | undefined | The value was copied; none of the events carries it, so they are safe to log |
| `default` | Default | Default JavaScript events |
| `error` | Error | The value function failed or gave nothing, or the browser refused to copy |
| `hide` | undefined | The value was hidden again, also by `hide-after` |
| `reveal` | undefined | The value is shown, e.g. to log who looked at it |
| `update:revealed` | Boolean | The value was shown or hidden |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `hide()` | undefined | Hides the value |
| `reveal()` | Promise | Shows the value, loading it first when it is a function; resolves to `true` once it is shown |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <p>IBAN: <bc-secret label="IBAN" value="DE89 3704 0044 0532 0130 00" :visible-end="5" copyable /></p>
    <!-- hidden again after 5 seconds -->
    <p :class="['mt-3']">Salary: <bc-secret label="salary" value="€ 64,000" :hide-after="5000" color="success" /></p>
    <!-- loaded only when it is revealed or copied -->
    <p :class="['mt-3']">API key: <bc-secret label="API key" :value="loadKey" masked="key_••••••••" monospace copyable @reveal="log('shown')" @copy="log('copied')" /></p>
    <p :class="['mt-3', 'opacity-70']">{{ message }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      message: 'Show or copy the API key'
    }
  },
  methods: {
    // your request goes here: fetch('/api/key').then(response => response.text())
    loadKey () {
      return new Promise(resolve => setTimeout(() => resolve('key_example_3f9a71c2'), 800))
    },
    log (action) {
      this.message = `API key ${action} at ${new Date().toLocaleTimeString()}`
    }
  }
}
</script>
```
