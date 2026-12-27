# Watermark (`bc-watermark`)

Docs: https://bcq-ui.brandcompete.com/ui/watermark/

The `watermark` [component](https://bcq-ui.brandcompete.com/ui/) repeats a text or a logo over content: "Confidential", "Draft", or the name of the person looking. It wraps what is in its slot, covers an existing element (`target`) or the whole `page`. Color, opacity, angle and spacing are yours to set, and the content below stays clickable and selectable. The marks are drawn as SVG, so they are sharp at any zoom and also appear in print. A watermark discourages sharing but doesn't prevent it: anyone can remove it with the browser's developer tools.

## `<bc-watermark>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `color` | String |  | 'primary' | Color of the text. One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `font-weight` | String |  | 'semibold' | One of the font weight [typography](https://bcq-ui.brandcompete.com/content/typography/) CSS classes |
| `gap` | Number \| Array |  | 80 | Pixels between the marks, or `[horizontal, vertical]` |
| `image` | String |  | undefined | URL of an image, e.g. a logo, shown above the text or alone; any origin works |
| `image-height` | Number |  | 40 | Height of the image in pixels; the image keeps its proportions inside this box |
| `image-width` | Number |  | 120 | Width of the image in pixels |
| `opacity` | Number |  | 0.12 | Opacity of the watermark, from 0 to 1 |
| `page` | Boolean |  | false | Covers the whole window, above everything including dialogs, and is repeated on every printed page |
| `rotate` | Number |  | -22 | Angle in degrees |
| `size` | String |  | 'xl' | Font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `staggered` | Boolean |  | true | Shifts every second row by half a mark |
| `target` | String |  | undefined | CSS selector of an element to cover, instead of wrapping content in the slot |
| `teleport-to` | String \| Boolean |  | '.bc-app' | Selector of the element a `page` watermark is moved into, so no parent can cover it; `false` leaves it in place |
| `text` | String \| Array |  | undefined | The text; for several lines, an array or a text with line breaks |
| `z-index` | Number |  | undefined | Its `z-index`; by default 1, and 9999 with `page` |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The content under the watermark. Without it (and without `target` or `page`), the watermark covers its parent element |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- around content, which stays clickable and selectable -->
    <bc-watermark text="Becquerel UI">
      <bc-card elevation="none">
        <bc-card-text :class="['p-4']">
          <bc-lorem-ipsum :repeats="4" />
          <bc-btn :class="['mt-3']" @click="clicks++">Clicked {{ clicks }} times</bc-btn>
        </bc-card-text>
      </bc-card>
    </bc-watermark>
    <bc-divider :class="['my-4']" />
    <!-- over an existing element -->
    <bc-card id="report" elevation="none">
      <bc-card-text :class="['p-4']">
        <bc-lorem-ipsum :repeats="4" />
      </bc-card-text>
    </bc-card>
    <bc-watermark target="#report" text="DRAFT" color="danger" size="4xl" :rotate="-30" :gap="[60, 40]" />
    <bc-divider :class="['my-4']" />
    <!-- over the whole page, in two lines -->
    <bc-checkbox v-model:checked="page" label="Cover the whole page" />
    <bc-watermark v-if="page" page :text="['ada@example.com', 'Internal use only']" size="sm" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      clicks: 0,
      page: false
    }
  }
}
</script>
```
