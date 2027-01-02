# Lightbox (`bc-lightbox`)

Docs: https://bcq-ui.brandcompete.com/ui/lightbox/

The `lightbox` [component](https://bcq-ui.brandcompete.com/ui/) shows images in full screen, over the page. Swipe or use the arrow keys to browse, pinch, double tap or turn the mouse wheel to zoom, and drag a zoomed image around. Thumbnails, captions, a counter and a download button are built in, a [loupe](https://bcq-ui.brandcompete.com/ui/image-loupe/) is optional, and a slot takes videos or anything else. It is built on the [carousel](https://bcq-ui.brandcompete.com/ui/carousel/) and loads only the current image and its neighbors, so large galleries open fast.

## `<bc-lightbox>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:slide` | Number |  | 0 | Index of the shown image, from 0 |
| `v-model:visible` | Boolean |  | false | Shows the lightbox |
| `arrows` | Boolean |  | true | The previous and next buttons beside the image |
| `downloadable` | Boolean |  | false | A download button. Browsers only download files of your own site directly, others open in a new tab |
| `items` | Array |  | [] | The images, as addresses or objects: `{ src, alt, caption, thumbnail, download, zoomSrc, zoomable }`. `thumbnail` is a smaller file for the strip, `download` a larger one for the download button (both `src` by default), `zoomSrc` a larger one for the loupe, `zoomable: false` turns the zoom and the loupe off for one item. Your own fields are passed to the slots |
| `label` | String |  | undefined | What the images are, for screen readers, e.g. `'Photos of the hotel'` |
| `labels` | Object |  | {} | Texts, merged over the defaults: `close`, `dialog` (the name without a `label`), `download`, `error`, `goTo` (with `{index}`), `loupe`, `loupeHelp` (the explanation of its keys for screen readers), `next`, `previous`, `thumbnails`, `zoomIn` and `zoomOut` |
| `loop` | Boolean |  | false | The last image is followed by the first one |
| `loupe` | Boolean |  | false | A button that turns the cursor into a [loupe](https://bcq-ui.brandcompete.com/ui/image-loupe/) over the image; on touch screens it shows while a finger is held on the image. The mouse wheel or + and - change its zoom. Not for content in the `item` slot |
| `max-zoom` | Number |  | 4 | How far an image can be zoomed, in times its fitted size |
| `persistent` | Boolean |  | false | Closes only with the close button or Escape, not with a click beside the image or a swipe down |
| `show-counter` | Boolean |  | true | The position, e.g. 3 / 8 |
| `teleport-to` | String\|Boolean |  | '.bc-app' | CSS selector of the element the lightbox is moved into (with Vue's [Teleport](https://vuejs.org/guide/built-ins/teleport.html)); `false` renders it in place |
| `thumbnails` | Boolean |  | true | A strip of thumbnails under the image, with more than one |
| `transition` | String |  | 'slide' | `slide` or `fade` |
| `z-index` | Number |  | 1200 | The CSS `z-index` |
| `zoomable` | Boolean |  | true | Zoom with two fingers, a double tap or double click, the mouse wheel, the buttons or + and -; a zoomed image is moved by dragging or with the arrow keys |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:slide` | Number | Emitted on updating the `v-model:slide` |
| `update:visible` | Boolean | Emitted on updating the `v-model:visible` |

### Slots

| Slot | Description |
| --- | --- |
| `activator` | What opens the lightbox, e.g. your thumbnails; gets `open(index)` and `visible` |
| `caption` | The text under the image, instead of the item's `caption`; gets `item` and `index` |
| `item` | Your own content instead of the image, e.g. a video: one element, limited to 100% of the width and height; gets `item`, `index` and `active` (shown now) |
| `toolbar` | More buttons before the built-in ones; gets `item` and `index` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `close()` | undefined | Closes the lightbox |
| `goTo(index)` | undefined | Shows an image |
| `next()` | undefined | Shows the next image |
| `open(index)` | undefined | Opens the lightbox, with the image of that index if given |
| `previous()` | undefined | Shows the previous image |
| `zoomIn()` | undefined | Zooms the current image in by a step |
| `zoomOut()` | undefined | Zooms the current image out by a step |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-lightbox v-model:slide="slide" :items="photos" label="Guitars" loop downloadable>
      <template v-slot:activator="{ open }">
        <bc-auto-grid min-item-width="140px" :gap="2">
          <bc-btn v-for="(photo, index) in photos" :key="photo.src" aria-haspopup="dialog" @click="open(index)">{{ photo.caption }}</bc-btn>
        </bc-auto-grid>
      </template>
    </bc-lightbox>
    <p :class="['my-3']">Last shown: {{ photos[slide].caption }}</p>
  </bc-container>
</template>
<script>
const folder = 'https://cdn.jsdelivr.net/gh/brandcompete/bcq-ui@main/public/images/guitars'

export default {
  name: 'PageExample',
  data () {
    return {
      slide: 0,
      // thumbnail: a smaller file for the strip, if you have one
      photos: [
        { src: `${folder}/strandberg-boden-prog-7/image-01.jpg`, alt: 'Strandberg Boden Prog 7', caption: 'Strandberg Boden' },
        { src: `${folder}/aurellia-egotalker-iv/image-01.jpg`, alt: 'Aurellia Egotalker IV', caption: 'Egotalker IV' },
        { src: `${folder}/ibanez-s520wk/image-01.jpg`, alt: 'Ibanez S520WK', caption: 'Ibanez S520WK' }
      ]
    }
  }
}
</script>
```
