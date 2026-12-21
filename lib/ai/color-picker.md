# Color Picker (`bc-color-picker`)

Docs: https://bcq-ui.brandcompete.com/ui/color-picker/

The `color-picker` [component](https://bcq-ui.brandcompete.com/ui/) opens a panel for choosing a [color](https://bcq-ui.brandcompete.com/content/colors/). The `v-model:value`'s format is detected and kept: an `hsl()` value opens with hue, saturation and lightness sliders for fine tuning, and picked colors come back as `hsl()` too. A dropdown converts the value to another format, unless `allow-format-change` is off. The panel also has a saturation and brightness area, hue and alpha sliders, a text field taking any supported color, optional swatches and, where the browser supports it, an eye dropper.

Supported color spaces: sRGB as hex, `rgb()`/`rgba()`, `hsl()`/`hsla()` and the CSS named colors; CIE Lab as `lab()` and its polar form `lch()`; OKLab as `oklch()`. Lab, LCH and OKLCH reach beyond sRGB: such values are kept as written, the preview shows them clipped into sRGB, and the out-of-sRGB parts of their sliders are hatched (striped): colors most screens can't show, replaced by the nearest one they can. Hovering such a slider says so.

## `<bc-color-picker>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | String | yes | undefined | The color as CSS text: hex (`#rgb`, `#rrggbb`, with alpha `#rgba`, `#rrggbbaa`), `rgb()`/`rgba()`, `hsl()`/`hsla()` (comma or space syntax), `lab()`, `lch()`, `oklch()` or a named color such as `tomato` or `transparent`. Its format is detected and decides what the panel shows, and picked colors are emitted in the same format and syntax |
| `allow-format-change` | Boolean |  | true | Shows a format dropdown in the panel, which converts the value to another format. Without it, the value keeps its format |
| `alpha` | Boolean |  | true | Shows the alpha (opacity) slider. Without it, picked colors are emitted without alpha |
| `area-height` | String |  | '150px' | Height of the saturation and brightness area |
| `block` | Boolean |  | false | Render as `block` or `inline-block` level element |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), for the slider thumbs and focus rings |
| `default-format` | String |  | 'hex' | Format used while the `v-model:value` isn't a color, e.g. an empty string. One of `'hex'`, `'rgb'`, `'hsl'`, `'lab'`, `'lch'`, `'oklch'` or `'named'` |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `elevation` | String |  | 'sm' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes, for the color preview |
| `error` | Boolean |  | false | Shows the error state |
| `eye-dropper` | Boolean |  | true | Shows a button picking a color from the screen, in browsers with the [EyeDropper API](https://developer.mozilla.org/en-US/docs/Web/API/EyeDropper_API) (Chromium-based); hidden elsewhere |
| `eye-dropper-icon` | String |  | 'eyedropper' | Eye dropper button [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `formats` | Array |  | ['hex', 'rgb', 'hsl', 'lab', 'lch', 'oklch', 'named'] | Formats offered by the format dropdown. The `v-model:value`'s own format is always listed; with only one format to offer, the dropdown is disabled (it still shows the format) |
| `hint` | String |  | undefined | Text under the color picker; a failed rule's message replaces it |
| `icon` | String |  | undefined | Optional [icon](https://bcq-ui.brandcompete.com/ui/icon/) on the color preview |
| `icon-color` | String |  | 'secondary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `icon-size` | String |  | 'md' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `label` | Boolean |  | true | Shows the `v-model:value` next to the color preview |
| `label-font-size` | String |  | 'sm' | Check the [typography](https://bcq-ui.brandcompete.com/content/typography/) CSS classes |
| `label-font-weight` | String |  | 'normal' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `label-padding` | Array |  | ['p-2'] | Check the [padding](https://bcq-ui.brandcompete.com/content/utility-css-classes/) utility CSS classes |
| `labels` | Object |  | {} | Texts for screen readers and tooltips, and the labels of the channel sliders, merged over the defaults (so a partial object works, e.g. for translations): `{ alpha: 'Alpha', area: 'Saturation and brightness', blue: 'Blue', blueYellow: 'Blue-yellow', chroma: 'Chroma', dialog: 'Color picker', eyeDropper: 'Pick a color from the screen', format: 'Color format', green: 'Green', greenRed: 'Green-red', hue: 'Hue', lightness: 'Lightness', named: 'Named colors', open: 'Choose a color', outOfGamut: 'Striped: colors most screens can\'t show; the nearest color they can show is used instead', red: 'Red', saturation: 'Saturation', swatches: 'Swatches', text: 'Color value' }` |
| `labels-uppercase` | Boolean |  | true | Shows the channel slider labels (`labels`) in upper case |
| `panel-width` | String |  | '280px' | Width of the panel's content |
| `placement` | String |  | 'bottom-start' | Panel placement, as in [bc-popover](https://bcq-ui.brandcompete.com/ui/popover/) |
| `popover-props` | Object |  | {} | More [bc-popover](https://bcq-ui.brandcompete.com/ui/popover/) props for the panel, e.g. `{ teleportTo: false }`. The panel opens as a centered dialog below 576px of screen width; `{ dialogBelow: 0 }` turns that off |
| `roundness` | String |  | 'sm' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `rules` | Array |  | [] | Validation rules for the `v-model:value` (the color text; an empty string counts as empty), checked in order; the first failed rule's message replaces the hint and marks the color picker invalid. Strings (`'required'`), objects or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `size` | String |  | '32px' | Color preview `width` and `height` |
| `swatches` | Array |  | [] | Preset colors shown at the bottom of the panel, in any supported format; a picked swatch is converted to the current format |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` when the focus leaves the color picker and its panel, `'input'` on every change (also while dragging), `'submit'` only by the form or `validate()` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:value` | String | Emitted on updating the `v-model:value`, also while dragging |
| `change` | String | Emitted when the panel closes with a different value than it opened with |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `open()` | - | Opens the panel. Call the methods through a [template ref](https://vuejs.org/guide/essentials/template-refs.html) |
| `close()` | - | Closes the panel |
| `toggle()` | - | Opens or closes the panel |
| `validate()` | Promise | Checks the `rules` now and shows the first failed rule's message; resolves to whether the value is valid |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- each picker keeps the format of its v-model: hex, rgb(a), hsl(a), lab, lch, oklch or a named color -->
    <bc-container :class="['flex', 'flex-wrap', 'gap-4', 'mb-4']">
      <bc-color-picker v-model:value="brand" :swatches="swatches" />
      <bc-color-picker v-model:value="accent" icon="palette" icon-color="primary" roundness="full" size="40px" />
      <bc-color-picker v-model:value="text" :allow-format-change="false" :alpha="false" @change="changed = $event" />
      <bc-color-picker v-model:value="border" />
      <bc-color-picker value="#9e9e9e" disabled />
    </bc-container>
    <p :class="['mb-4', 'opacity-70']">Last change of the text color: {{ changed || '-' }}</p>
    <!-- live preview of the picked colors -->
    <bc-container :class="['p-4', 'border-round-md']" :style="{ background: brand, color: text, border: `4px solid ${border}` }">
      <p :class="['text-lg', 'font-semibold', 'mb-2']">Spring sale</p>
      <p :class="['mb-4']">Up to 30% off on all running shoes until Sunday.</p>
      <span :class="['inline-block', 'px-3', 'py-1', 'border-round-full']" :style="{ background: accent }">Shop now</span>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      brand: '#1e3a8a',
      accent: 'hsl(38 92% 50%)',
      text: 'white',
      border: 'rgba(255, 255, 255, 0.4)',
      changed: null,
      swatches: ['#1e3a8a', '#0f766e', '#7c2d12', '#581c87', '#111827']
    }
  }
}
</script>
```
