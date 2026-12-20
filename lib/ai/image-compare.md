# Image Compare (`bc-image-compare`)

Docs: https://bcq-ui.brandcompete.com/ui/image-compare/

The `image-compare` [component](https://bcq-ui.brandcompete.com/ui/) shows two images on top of each other with a divider between them, for before and after photos, edits, redesigns or light and dark themes. Drag the divider or press anywhere to move it there; it can also follow the mouse, or run vertically. The handle is a slider for the keyboard and screen readers. Instead of images, the before and after slots take any content.

## `<bc-image-compare>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:position` | Number |  | 50 | How much of the before image is shown, in percent from the left (from the top when `vertical`) |
| `after` | String |  | undefined | The after image's URL; it sets the component's size unless `aspect-ratio` is given |
| `after-alt` | String |  | '' | The after image's alternative text |
| `aspect-ratio` | String |  | undefined | A fixed shape, e.g. `'16/9'`: both images cover it (`object-fit: cover`); needed when the slots hold other content |
| `before` | String |  | undefined | The before image's URL, shown over the after image up to the divider; it should have the same proportions |
| `before-alt` | String |  | '' | The before image's alternative text |
| `color` | String |  | 'primary' | The divider's and the handle's [UI color](https://bcq-ui.brandcompete.com/content/colors/) |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `follow-pointer` | Boolean |  | false | The divider follows the mouse without pressing; touch and pen still drag |
| `handle-icon` | String |  | undefined | The handle's [icon](https://bcq-ui.brandcompete.com/ui/icon/); without it, arrows matching the direction |
| `icon-provider` | String |  | 'mdi' | The icon font |
| `inert` | Boolean |  | false | Sets the component to inert |
| `labels` | Object |  | {} | Texts merged over `{ slider: 'Comparison divider', before: 'Before', after: 'After' }`: `slider` names the handle for screen readers, `before`/`after` are the labels on the images (and the handle's value text) |
| `roundness` | String |  | 'md' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `show-labels` | Boolean |  | true | Shows the before and after labels in the corners; each fades out while the divider covers it |
| `step` | Number |  | 1 | Percent per arrow key; PageUp/PageDown move ten times as far, Home/End to the ends |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants, for the divider and the handle |
| `vertical` | Boolean |  | false | The before image on top and the divider moving up and down |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:position` | Number | Emitted on updating the `v-model:position`, while dragging too |
| `change` | Number | Emitted with the new position when a drag ends, on every key press that moves the divider, and (with `follow-pointer`) when the mouse leaves |

### Slots

| Slot | Description |
| --- | --- |
| `after` | Content instead of the after image (give the component an `aspect-ratio` for content without its own height); an `<img>` with the `bc-image-compare-image` class gets the built-in image styles |
| `before` | Content instead of the before image, e.g. the same image through a CSS filter |
| `handle` | The handle's content instead of the arrows icon |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-image-compare v-model:position="position" :before="`${photo}?grayscale`" :after="photo" before-alt="A lake in the mountains, black and white" after-alt="A lake in the mountains" :class="['mb-2']" @change="changed = $event" />
    <p :class="['text-sm', 'mb-4']">position: {{ position }}, last change: {{ changed }}</p>
    <!-- vertical, a filter on the before side (the slot), fixed proportions -->
    <bc-image-compare vertical aspect-ratio="16/9" color="info" :after="photo" after-alt="The photo in color" :labels="{ before: 'Black and white', after: 'Color' }" :style="{ maxWidth: '480px' }">
      <template v-slot:before>
        <img :src="photo" alt="The photo in black and white" draggable="false" :class="['bc-image-compare-image', 'block']" :style="{ filter: 'grayscale(1)' }" />
      </template>
    </bc-image-compare>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      // any image URL
      photo: 'https://picsum.photos/id/1018/1200/800',
      position: 50,
      changed: null
    }
  }
}
</script>
```
