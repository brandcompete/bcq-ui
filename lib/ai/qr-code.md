# QR Code (`bc-qr-code`)

Docs: https://bcq-ui.brandcompete.com/ui/qr-code/

The `qr-code` [UI component](https://bcq-ui.brandcompete.com/ui/) draws a QR code of a text, a URL, a Wi-Fi login or a phone number as a sharp SVG at any size. The encoder is part of the library, with no dependencies: it picks the smallest code for the text and the best mask, with four error correction levels. Square, rounded or dotted modules come in any color, a logo or an icon can sit in the middle, and `download()` saves the code as a PNG or SVG file.

## `<bc-qr-code>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `background` | String |  | 'white' | The background: a CSS color, a theme color name or `transparent` |
| `color` | String |  | 'primary' | The modules' color: a CSS color or a theme color name (its light theme value in both themes: scanners need dark modules on a light background) |
| `labels` | Object |  | {} | The built-in texts, merged over the defaults: `{ code: 'QR code' }`; the code's name for screen readers is this text and the `value` |
| `level` | String |  | undefined | The lowest error correction level: `L` (7%), `M` (15%), `Q` (25%) or `H` (30% of the code can be damaged); `M` by default, `H` with a logo. It is raised as long as the code keeps its size |
| `logo` | String |  | undefined | An image URL shown in the middle; the modules under it are left out. Part of the exports (from another origin it needs CORS headers for PNG) |
| `logo-size` | Number |  | 0.2 | The logo's share of the code's width, at most 0.3; the code gets as many modules as it needs to stay readable around the logo |
| `quiet-zone` | Number |  | 4 | The empty margin around the code, in modules; scanners need 4 on a busy background |
| `roundness` | String |  | 'none' | The corner roundness |
| `shape` | String |  | 'square' | The modules' shape: `square`, `rounded` or `dots` (the finder patterns are rounded squares then; dots read a little less reliably in small printed codes) |
| `size` | String |  | '160px' | The width and height |
| `value` | String |  | '' | The text to encode: a URL, a Wi-Fi login, a phone number, any text (UTF-8, up to 2953 bytes) |
| `version` | Number |  | undefined | The smallest version (1 to 40, the code's size: 21 modules for 1, 4 more per version); the one the text (and a logo) needs by default |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `encoded` | Object | Emitted for every new code: `{ version, level, modules, mask }`, `modules` being the width in modules |
| `error` | RangeError | Emitted when the text is too long for a QR code (nothing is drawn then) |

### Slots

| Slot | Description |
| --- | --- |
| `logo` | Content in the middle instead of the `logo` image, e.g. an icon (not part of the exports) |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `download(fileName, format, exportSize)` | Promise | Saves the code as a file: `png` (the default) of `exportSize` px (1024) or `svg` |
| `toBlob(format, exportSize)` | Promise | The code as a Blob: `png` (the default) or `svg`, e.g. for an upload |
| `toDataURL(format, exportSize)` | Promise | The code as a data URL: `png` (the default) or `svg` |
| `toSVG()` | String | The code as svg markup |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-text-field v-model:value="text" label="Text or URL" block />
    <bc-container :class="['mt-3', 'flex', 'gap-4', 'align-items-center', 'flex-wrap']">
      <bc-qr-code ref="code" :value="text" shape="rounded" color="info" size="200px" @encoded="details = $event" />
      <bc-qr-code :value="text" shape="dots" size="200px">
        <template v-slot:logo>
          <bc-icon name="vuejs" :size="2" />
        </template>
      </bc-qr-code>
    </bc-container>
    <p v-if="details" :class="['mt-2']">Version {{ details.version }}, level {{ details.level }}, {{ details.modules }} modules wide</p>
    <bc-btn variant="soft" :class="['mt-2']" @click="$refs.code.download('my-code', 'png')">Download as PNG</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      text: 'https://vuejs.org',
      details: null
    }
  }
}
</script>
```
