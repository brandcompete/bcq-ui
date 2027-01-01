# Image Loupe (`bc-image-loupe`)

Docs: https://bcq-ui.brandcompete.com/ui/image-loupe/

The `image-loupe` [component](https://bcq-ui.brandcompete.com/ui/) turns the mouse cursor into a loupe over an image: it shows the same image enlarged, right where you point. Useful for product photos, maps and scans. Zoom factor, size and shape are up to you, and a larger file can be loaded just for the loupe, so details stay sharp. On touch screens, hold a finger on the image and the loupe appears above it; with the keyboard, move it with the arrow keys. To show images in full screen, use the [lightbox](https://bcq-ui.brandcompete.com/ui/lightbox/).

## `<bc-image-loupe>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:zoom` | Number |  | 2.5 | How much larger the loupe shows the image, in times its size on the page |
| `alt` | String |  | '' | What the image shows, its alternative text |
| `disabled` | Boolean |  | false | Only the image, without the loupe |
| `labels` | Object |  | {} | Texts for screen readers, merged over the defaults: `help`, the explanation of the keys |
| `lens-roundness` | String |  | 'full' | Roundness of the loupe: `full` is a circle; the others are the `border-radius` [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `max-zoom` | Number |  | 8 | The highest zoom of the wheel and the keys |
| `min-zoom` | Number |  | 1.5 | The lowest zoom of the wheel and the keys |
| `roundness` | String |  | 'none' | Roundness of the image |
| `size` | Number |  | 180 | Width and height of the loupe in pixels |
| `src` | String | yes | undefined | Address of the image |
| `wheel` | Boolean |  | false | The mouse wheel over the image changes the zoom, instead of scrolling the page |
| `zoom-src` | String |  | undefined | A larger file of the same image for the loupe, so it stays sharp. It is loaded when the loupe is first shown; until then the loupe enlarges `src` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:zoom` | Number | Emitted on updating the `v-model:zoom`, by the wheel or the + and - keys |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- zoom-src: a larger file of the same image, if you have one -->
    <bc-image-loupe v-model:zoom="zoom" :src="photo" alt="Aurellia Egotalker IV guitar" wheel roundness="md" :style="{ maxWidth: '560px' }" />
    <p :class="['my-3']">Zoom: {{ zoom }} (turn the mouse wheel over the image)</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      zoom: 2.5,
      photo: 'https://cdn.jsdelivr.net/gh/brandcompete/bcq-ui@main/public/images/guitars/aurellia-egotalker-iv/image-01.jpg'
    }
  }
}
</script>
```
