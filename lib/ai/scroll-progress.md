# Scroll Progress (`bc-scroll-progress`)

Docs: https://bcq-ui.brandcompete.com/ui/scroll-progress/

The `scroll-progress` [component](https://bcq-ui.brandcompete.com/ui/) is a thin bar showing how far a page has been read: the whole window, a scroll container, or only one element such as an article between its intro and the comments. It is fixed at the top or bottom of the window, or sits in the flow, e.g. inside a sticky header. It follows scrolling once per frame without re-rendering, reports whole percents, and is decorative unless given a label for screen readers.

## `<bc-scroll-progress>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) (its solid shade; the track uses the soft one) |
| `content` | String\|Object |  | undefined | Measures only this element (a selector or an element), e.g. an article between an intro and comments: 0 while its top is below the top of the window (or `scroll-target`), 100 once its bottom is in view |
| `fixed` | Boolean |  | true | Fixed at the top or bottom of the window (`position`); `false` puts the bar in the flow, as wide as its container, e.g. above a scroll box or inside a sticky header |
| `height` | Number |  | 3 | The bar's height in pixels |
| `horizontal` | Boolean |  | false | Follows sideways scrolling instead |
| `label` | String |  | undefined | A name for screen readers, e.g. `'Reading progress'`: the bar becomes a `progressbar` with its value; without it the bar is decorative and hidden from them |
| `position` | String |  | 'top' | `top` or `bottom` of the window, with `fixed` |
| `reversed` | Boolean |  | false | Fills from right to left |
| `roundness` | String |  | 'none' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `scroll-target` | String\|Object |  | undefined | The scroll container (a selector or an element); without it, the window |
| `teleport-to` | String\|Boolean |  | '.bc-app' | With `fixed`: CSS selector of the element the bar is moved into (with Vue's [Teleport](https://vuejs.org/guide/built-ins/teleport.html)), so a parent with its own stacking context (a `z-index` or `transform`) can't put it under the rest of the page. `false` renders it in place |
| `track` | Boolean |  | false | Shows a faint line (the color's soft shade) under the whole width |
| `z-index` | Number |  | 1390 | The CSS `z-index` with `fixed`, just below the [ajax bar](https://bcq-ui.brandcompete.com/ui/ajax-bar/) |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `progress` | Number | Emitted when the progress changes by a whole percent, with the new value (0 to 100) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- the window's progress, fixed at the top -->
    <bc-scroll-progress label="Page read" color="success" />
    <!-- a scroll box's progress, in the flow above it -->
    <bc-scroll-progress :fixed="false" scroll-target="#example-box" :height="4" track @progress="percent = $event" />
    <p :class="['text-sm', 'my-2']">{{ percent }}% read</p>
    <div id="example-box" tabindex="0" :style="{ height: '240px', overflow: 'auto' }" :class="['p-3', 'border-round-md', 'shadow-sm']">
      <bc-lorem-ipsum :repeats="6" />
    </div>
    <!-- a long page, so the window scrolls too -->
    <bc-lorem-ipsum :repeats="12" :class="['mt-4']" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      percent: 0
    }
  }
}
</script>
```
