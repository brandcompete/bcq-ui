# Parallax (`bc-parallax`, `bc-parallax-layer`)

Docs: https://bcq-ui.brandcompete.com/ui/parallax/

A section whose background moves slower than the page as you scroll, for hero areas, landing pages and section breaks. Give it a `src` image (or any background through a slot), a `speed` and your content on top, with an `overlay` to keep the text readable. Stack `bc-parallax-layer`s, each at its own speed, for depth, and let them follow the mouse with `pointer`. Only transforms move, only while the section is on screen, and nothing moves with the system's reduced-motion setting.

## `<bc-parallax>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `alt` | String |  | '' | Text alternative of the background image; empty marks it decorative |
| `disabled` | Boolean |  | false | No movement; the system's reduced-motion setting does the same |
| `elevation` | String |  | none | Elevation |
| `fit` | String |  | cover | `object-fit` of the background image |
| `height` | String |  | 400px | CSS height |
| `overlay` | String |  | undefined | A color over the background, e.g. `rgba(0, 0, 0, 0.4)` to keep light text readable on a photo |
| `pointer` | Boolean |  | true | The background and the layers also shift with the mouse, each by its speed (not on touch screens) |
| `position` | String |  | center | `object-position` of the background image |
| `roundness` | String |  | none | Roundness |
| `speed` | Number |  | 0.5 | How the background moves: `0` with the page, `1` standing still, in between slower than the page; negative values move faster (in front) |
| `src` | String |  | undefined | Background image |
| `x-align` | String |  | center | Horizontal alignment of the content: `start`, `center` or `end` |
| `y-align` | String |  | center | Vertical alignment of the content: `top`, `center` or `bottom` |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The content over the background (and the `bc-parallax-layer`s, which stay behind the content placed after them) |
| `background` | Any background (a gradient, a video, an SVG), moving like `src` |

## `<bc-parallax-layer>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `alt` | String |  | '' | Text alternative of the image (the layer is decorative and hidden from screen readers: put text in the parallax's content) |
| `fit` | String |  | cover | `object-fit` of the image |
| `position` | String |  | center | `object-position` of the image |
| `speed` | Number |  | 0.3 | Like the parallax's `speed`: farther layers higher, nearer ones lower |
| `src` | String |  | undefined | An image filling the layer, e.g. a transparent PNG of a ridge |
| `z-index` | Number |  | undefined | Stacking order among the layers (by default their order in the markup) |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The layer's content, e.g. an SVG, laid out in a frame the size of the parallax (it may draw past the frame's edges, e.g. a ridge reaching down, so moving shows no gap) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <p>Scroll down.</p>
    <div :class="['parallax-example-spacer']" />
    <bc-parallax src="https://picsum.photos/id/1018/1600/1000" :speed="0.5" overlay="rgba(0, 0, 0, 0.35)" roundness="md" pointer>
      <h2 :class="['text-4xl', 'font-bold', 'text-white', 'm-0']">Mountains</h2>
    </bc-parallax>
    <div :class="['parallax-example-spacer']" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample'
}
</script>
<style>
.parallax-example-spacer
{
  height: 80vh;
}
</style>
```
