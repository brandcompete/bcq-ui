# 3D Model Viewer (`bc-model-viewer`)

Docs: https://bcq-ui.brandcompete.com/ui/model-viewer/

The `model-viewer` [component](https://bcq-ui.brandcompete.com/ui/) shows 3D models in the formats GLB, glTF, OBJ and STL, from a URL or from the visitor's own files, which never leave the browser. Turn the model freely in every direction, move and zoom it with the mouse, touch or keyboard, jump to a side, let it turn on its own, and save what you see as an image. The 3D engine, built on [three.js](https://threejs.org/), is a separate import, so only apps that show models load it.

## `<bc-model-viewer>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:auto-rotate` | Boolean |  | false | The model turns on its own, and waits while it is held. Visitors who prefer reduced motion have to start it themselves |
| `v-model:axes` | Boolean |  | false | The axes of the file at the corner of the model: x red, y green, z blue |
| `v-model:grid` | Boolean |  | false | A grid under the model |
| `v-model:upright` | Boolean |  | false | Keeps the model level: it turns around and tips up and down, but never leans to the side |
| `v-model:view` | String |  | 3d | The side the model is seen from: `3d`, `front`, `back`, `left`, `right`, `top` or `bottom`; becomes `null` once the model is turned by hand |
| `v-model:wireframe` | Boolean |  | false | Only the edges of the triangles |
| `color` | String |  | primary | Color of the buttons and the progress bar |
| `controls` | Boolean |  | true | The buttons under the model |
| `downloadable` | Boolean |  | false | A button that saves an image of the model on the visitor's device |
| `engine` | Function \| Object |  | undefined | The 3D engine, a separate import: `() => import('@martin.ivanov.brandcompete/bcq-ui/model-viewer-engine')`. It needs [three](https://www.npmjs.com/package/three) (0.180 or newer) in your project: `npm install three`. Set it once for the whole app with [global defaults](https://bcq-ui.brandcompete.com/api/global-defaults/) |
| `height` | String |  | 400px | Height of the area the model is shown in |
| `label` | String |  | undefined | What the model is, for screen readers |
| `labels` | Object |  | {} | Texts, merged over the defaults: `stage`, `help`, `controls`, `open`, `fit`, `reset`, `view`, `autoRotate`, `upright`, `wireframe`, `grid`, `axes`, `download`, `fullscreen`, `loading`, `loaded`, `empty`, `drop`, `missing`, `views` (an object, by the names of `view`) and `errors` (an object, by the codes of the `error` event) |
| `openable` | Boolean |  | true | Visitors can open files of their own, with a button or by dropping them. On computers the file dialog offers only the supported models and the files that belong to them (BIN, MTL and textures). The files never leave the browser |
| `roundness` | String |  | md | Roundness of the area |
| `show-labels` | Boolean |  | true | Texts on the buttons, which are then equally wide and spread evenly over as few rows as fit. Without them the buttons are icons, with the text as a tooltip |
| `src` | String \| Object \| Array |  | undefined | The model, as GLB, glTF, OBJ or STL: a URL, a `File` or `Blob`, or an array of files that belong together (e.g. OBJ, MTL and textures). A URL of another site must allow it (CORS). Models compressed with Draco, Meshopt or Basis are not supported |
| `up` | String |  | auto | The axis of the file that points up, `y` or `z`; `auto` takes z for STL and y for the others |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `error` | Object | The model can't be shown: `{ code, message, files, cause }`. `code` is `engine`, `webgl`, `network`, `format`, `missing` (with the missing `files`), `compressed`, `empty` or `failed`, `message` the text shown |
| `load` | Object | The model is shown: `{ name, format, meshes, triangles, size, missing }`. `size` is `{ x, y, z }` in the units of the file, `missing` the names of textures and materials that were not found |
| `progress` | Object | While downloading a URL: `{ loaded, total, percent }`, in bytes; `total` and `percent` are `null` when the server doesn't tell the size |
| `update:autoRotate` | Boolean | Emitted on updating the `v-model:auto-rotate` |
| `update:axes` | Boolean | Emitted on updating the `v-model:axes` |
| `update:grid` | Boolean | Emitted on updating the `v-model:grid` |
| `update:upright` | Boolean | Emitted on updating the `v-model:upright` |
| `update:view` | String | Emitted on updating the `v-model:view`; `null` when the model was turned by hand |
| `update:wireframe` | Boolean | Emitted on updating the `v-model:wireframe` |

### Slots

| Slot | Description |
| --- | --- |
| `empty` | Shown without a model; gets `open`, a function that opens the file dialog |
| `toolbar` | More buttons after the built-in ones; gets `loaded` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `download(fileName, format, scale, background)` | Promise | Saves an image on the visitor's device, by default named after the model; the other arguments as in `toBlob()` |
| `fit()` | undefined | Shows the whole model, from the side it is seen from |
| `open(source)` | Promise | Shows a URL, a `File` or several files, `null` for none. Resolves with what the `load` event gives, or `null` if it failed |
| `openDialog()` | undefined | Opens the file dialog (with `openable`); only in a click handler, browsers block it otherwise |
| `reset()` | undefined | Back to the view it started with |
| `setView(name)` | undefined | Turns the model to one of the views, see `view` |
| `toBlob(format, scale, background)` | Promise | An image of what is shown, as a `Blob`: `png` (default) or `jpeg`, `scale` times its size on the page (default 2), on a CSS color or `'transparent'` (by default the theme's background) |
| `toCanvas(scale, background)` | HTMLCanvasElement | The same as a canvas, `null` without a model |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-model-viewer
      ref="viewer"
      v-model:view="view"
      :engine="engine"
      :src="model"
      label="An axle with two wheels"
      grid
      downloadable
      @load="info = $event"
      @error="info = null" />
    <p v-if="info" :class="['my-3']">{{ info.name }}: {{ info.triangles }} triangles, seen from: {{ view || 'your own angle' }}</p>
    <bc-btn icon-left="arrow-collapse-down" @click="view = 'top'">From the top</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      // the 3D engine isn't part of the component and needs three (npm install three); for the whole app at once:
      // app.use(BcqUi, { defaults: { BcModelViewer: { engine: () => import(...) } } })
      engine: () => import('@martin.ivanov.brandcompete/bcq-ui/model-viewer-engine'),
      // your own file, e.g. in public/, or a URL (its server must allow CORS)
      model: 'https://cdn.jsdelivr.net/gh/brandcompete/bcq-ui@main/public/models/axle.glb',
      view: '3d',
      info: null
    }
  }
}
</script>
```
