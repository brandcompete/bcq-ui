# Signature Pad (`bc-signature-pad`)

Docs: https://bcq-ui.brandcompete.com/forms/signature-pad/

The `signature-pad` [form component](https://bcq-ui.brandcompete.com/forms/) is a pad to sign on with a mouse, a finger or a pen: the ink is smoothed, thins out on fast strokes and follows a pen's pressure. Undo and clear are built in, and keyboard users can type their name instead, drawn in a handwriting font. The value is the signature as a PNG, SVG or JPEG data URL, `toBlob()` gives a file for uploads, and validation rules such as `required` work as in the other form fields.

## `<bc-signature-pad>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | String |  | undefined | The signature as a data URL in `format` (`null` while empty), emitted when a stroke ends, on undo, clear and typing; a data URL or image URL set from outside is shown on the pad, and new strokes go on top of it |
| `v-model:mode` | String |  | 'draw' | `draw` on the pad, or `type` the name, drawn in `typed-font` (the keyboard users' way to sign) |
| `allow-typed` | Boolean |  | true | Shows the button switching between drawing and typing |
| `baseline` | Boolean |  | true | Shows the line to sign on (not exported) |
| `block` | Boolean |  | true | Takes the whole width |
| `border-width` | Number |  | 1 | The pad's border width in px |
| `color` | String |  | 'secondary' | The buttons' color |
| `disabled` | Boolean |  | false | Disables the pad |
| `error` | Boolean |  | false | Shows the pad in the error state |
| `export-background` | String |  | undefined | The exported image's background (a CSS or theme color); transparent by default, white for `jpeg` |
| `export-scale` | Number |  | 2 | The exported image's pixels against the pad's size, so it stays sharp on high-density screens and in print |
| `format` | String |  | 'png' | The value's format: `png`, `svg` (the strokes as paths) or `jpeg` |
| `height` | String |  | '180px' | The pad's height |
| `hint` | String |  | undefined | A hint below the pad (replaced by a rule's message) |
| `icon-clear` | String |  | 'eraser' | The clear button's icon |
| `icon-draw` | String |  | 'draw' | The icon of the button switching to drawing |
| `icon-provider` | String |  | 'mdi' | The icon font |
| `icon-type` | String |  | 'keyboard-outline' | The icon of the button switching to typing |
| `icon-undo` | String |  | 'undo' | The undo button's icon |
| `inert` | Boolean |  | false | Makes the pad inert |
| `label` | String |  | undefined | The label above the pad, also its name for screen readers |
| `labels` | Object |  | {} | The built-in texts, merged over the defaults: `{ clear: 'Clear signature', drawInstead: 'Draw instead', empty: 'Not signed yet', pad: 'Signature', placeholder: 'Sign here', signed: 'Signed', typedName: 'Type your name', typeInstead: 'Type instead', undo: 'Undo the last stroke' }` |
| `labels-uppercase` | Boolean |  | false | Uppercase label and hint |
| `max-width` | Number |  | 3.5 | The widest ink in px (slow strokes, or a pen pressed hard) |
| `min-width` | Number |  | 1 | The thinnest ink in px (fast strokes, or a pen pressed lightly) |
| `name` | String |  | undefined | Adds a hidden input with the value for a native form submit |
| `paper-color` | String |  | undefined | The pad's background (a CSS color); a light paper in both themes by default |
| `pen-color` | String |  | '#1d2b53' | The ink: a CSS color or a theme color name (a dark blue ink by default) |
| `placeholder` | String |  | undefined | The prompt on the empty pad (else `labels.placeholder`) |
| `readonly` | Boolean |  | false | Shows the signature without drawing or buttons |
| `roundness` | String |  | 'sm' | The pad's corner roundness |
| `rules` | Array |  | [] | Validation rules, as in the [async form](https://bcq-ui.brandcompete.com/forms/async-form/), e.g. `['required']` |
| `typed-font` | String |  | '"Segoe Script", "Bradley Hand", "Brush Script MT", "Snell Roundhand", cursive' | The font of a typed name (a handwriting font from the system by default) |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `blur`, `input` or `submit` |
| `width` | String |  | undefined | The pad's width (with `block` false) |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `begin` |  | Emitted when a stroke starts |
| `change` | String\|null | Emitted with the new value after a stroke, undo, clear or typing |
| `end` |  | Emitted when a stroke ends |
| `update:mode` | String | Emitted on updating the `v-model:mode` |
| `update:value` | String\|null | Emitted on updating the `v-model:value` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `clear()` | undefined | Empties the pad and the typed name |
| `focus()` | undefined | Focuses the typed name's field, else the mode button |
| `setMode(mode)` | undefined | Switches to `draw` or `type` |
| `toBlob(format)` | Promise | The signature as a Blob in `format` (or the given one), `null` while empty, e.g. for an upload |
| `toDataURL(format)` | String | The signature as a data URL in `format` (or the given one), `null` while empty |
| `toSVG()` | String | The signature as svg markup |
| `undo()` | undefined | Removes the last stroke |
| `validate()` | Promise | Checks the rules and shows the first failed rule's message; resolves to whether the value is valid |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-signature-pad ref="pad" v-model:value="signature" label="Signature" hint="Draw, or type your name instead" />
    <bc-btn variant="soft" :disabled="!signature" :class="['mt-3']" @click="upload">Upload as a file</bc-btn>
    <p v-if="file" :class="['mt-2']">{{ file }}</p>
    <img v-if="signature" :src="signature" alt="Your signature" :class="['mt-2']" style="max-width: 240px">
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      signature: null,
      file: ''
    }
  },
  methods: {
    // toBlob() gives a file, e.g. for a FormData upload
    upload () {
      this.$refs.pad.toBlob('png').then(blob => {
        this.file = `A ${blob.type} file of ${Math.round(blob.size / 1024)} KB is ready to upload`
      })
    }
  }
}
</script>
```
