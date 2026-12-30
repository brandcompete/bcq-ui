# Image Cropper (`bc-image-cropper`)

Docs: https://bcq-ui.brandcompete.com/ui/image-cropper/

Cuts a photo to a fixed ratio or a free one, for avatars, covers and product images. The frame stays in place and the image moves under it: drag it, zoom with the slider, the wheel or two fingers, and rotate, straighten or mirror it. The keyboard works too. You get the result as a file, for example for [bc-upload](https://bcq-ui.brandcompete.com/forms/upload/), or only the numbers (`v-model:crop`) to cut on your server or to restore later. The image never leaves the browser.

## `<bc-image-cropper>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:crop` | Object |  | undefined | What is cut out, in pixels of the original: `{ x, y, width, height, rotation, flipped }`. To cut on a server, mirror first (`flipped`), then rotate clockwise (`rotation`, in degrees), then extract the rectangle. Photos from phones often store their rotation in the file (EXIF), which the browser applies before the crop: the server has to apply it first too. Set it to restore a saved crop; with another ratio than `aspect-ratio` its width counts |
| `aspect-ratio` | Number \| String |  | 1 | Width divided by height, e.g. `16 / 9`, or `'free'` for a frame that can be resized |
| `background` | String |  | #ffffff | Color behind transparent images when `format` is `jpeg` |
| `color` | String |  | primary | Color of the sliders and buttons |
| `controls` | Boolean |  | true | The zoom slider and the buttons to rotate, mirror and reset |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `downloadable` | Boolean |  | false | A button in the controls that saves the cropped image on the visitor's device |
| `format` | String |  | jpeg | Format of the exported image: `jpeg`, `png` or `webp` (a browser that can not write `webp` gives `png`) |
| `grid` | Boolean |  | false | Lines at the thirds of the frame |
| `height` | String |  | 320px | Height of the area the image is moved in |
| `image` | String \| Object |  | undefined | The image: a URL, or a `File` or `Blob`, e.g. from [bc-upload](https://bcq-ui.brandcompete.com/forms/upload/). An image of another site must allow it (CORS), otherwise it fails to load |
| `labels` | Object |  | {} | Texts, merged over the defaults: `stage`, `help`, `helpFree`, `controls`, `zoom`, `straighten`, `rotateLeft`, `rotateRight`, `flip`, `reset`, `download`, `empty` and `failed` |
| `max-zoom` | Number |  | 4 | The largest zoom; 1 is where the image just covers the frame |
| `output-width` | Number |  | undefined | Width of the exported image in pixels, the height follows from the ratio. By default the pixels of the original, at most 4096 on the longer side |
| `quality` | Number |  | 0.9 | Quality of `jpeg` and `webp`, from 0 to 1 |
| `roundness` | String |  | md | Roundness of the area |
| `shape` | String |  | rect | `rect` or `circle`: the look of the frame. The exported image is always a rectangle, so show avatars with `border-radius` |
| `straighten` | Boolean |  | false | A second slider turning the image by up to 45 degrees |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `error` | undefined | The image could not be loaded |
| `load` | Object | The image is ready: `{ width, height }`, its own size |
| `update:crop` | Object | The crop changed, also while dragging: `{ x, y, width, height, rotation, flipped }` |

### Slots

| Slot | Description |
| --- | --- |
| `controls` | More buttons after the built-in ones |
| `empty` | Shown without an `image` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `download(name)` | Promise | Saves the cropped image on the visitor's device, named as with `toFile()` |
| `flip()` | undefined | Mirrors the image as it is seen |
| `reset()` | undefined | Back to the start: whole image, not turned |
| `rotate(degrees)` | undefined | Turns by quarter turns: `90` (default), `-90`, `180` |
| `toBlob()` | Promise | The cropped image as a `Blob`; rejects without an image |
| `toCanvas()` | HTMLCanvasElement | The cropped image as a canvas, `null` without an image |
| `toFile(name)` | Promise | The cropped image as a `File`, named after the original unless `name` is given |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-image-cropper ref="cropper" :image="photo" shape="circle" :output-width="256" straighten :class="['mb-3']" />
    <bc-upload label="Another photo..." :mime-types="['image/*']" @files="files => { photo = files[0] || photo }" />
    <bc-btn icon-left="crop" :class="['mt-3']" @click="crop">Crop</bc-btn>
    <p v-if="result"><img :src="result" alt="The cropped photo" width="128" :style="{ borderRadius: '50%' }" /></p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      // a URL (its server must allow CORS) or a file
      photo: 'https://picsum.photos/id/1025/1200/800',
      result: null
    }
  },
  methods: {
    crop () {
      // send the file to your server, or show it
      this.$refs.cropper.toFile('avatar.jpg').then(file => {
        this.result = URL.createObjectURL(file)
      })
    }
  }
}
</script>
```
