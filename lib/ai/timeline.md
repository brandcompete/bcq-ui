# Timeline (`bc-timeline`)

Docs: https://bcq-ui.brandcompete.com/ui/timeline/

The `timeline` component lays out events in chronological order: milestones, statuses or activities with a date, a tagline and a text beside a bar of markers, round or square, filled or hollow, with or without an icon. The bar is solid, dashed or dotted, the sections sit on both sides of it, on one side or alternating, and the timeline runs top to bottom or, with `horizontal`, from left to right. Ideal for histories, workflows, order tracking or roadmaps.

## `<bc-timeline>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `bar-color` | String |  | undefined | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) for the bar (its solid shade, in the light and the dark theme); an item's `barColor` sets its own segment. Without it the bar has the theme's border color |
| `bar-style` | String |  | 'solid' | The bar's line: `solid`, `dashed` or `dotted`; an item's `barStyle` sets its own segment |
| `bar-width` | Number |  | 4 | Timeline bar width in pixels |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), for the markers |
| `horizontal` | Boolean |  | false | Lays the timeline out from left to right: the bar runs across, the sections sit above and below it, and the timeline scrolls sideways when the items don't fit |
| `icon-provider` | String |  | 'mdi' | The icon font of the markers' icons, see [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `item-min-width` | String |  | '12rem' | The narrowest an item gets when `horizontal`; wider timelines share the space equally |
| `items` | Array |  | [] | Timeline items array: `[{ label: { date: String, dateSize: String, tagline: String, taglineSize: String, icon: String }, event: { text: String }, barColor: String, barStyle: String, filled: Boolean, markerSize: String }]`; `barColor`, `barStyle`, `filled` and `markerSize` override `bar-color`, `bar-style`, `marker-filled` and `marker-size` for the item's segment of the bar and its marker; `icon` puts an icon in the marker, scaled with it, so it suits the larger sizes |
| `label-width` | String |  | undefined | A fixed width (CSS length) for the label side of a vertical timeline with `position` `both` or `alternate`; the event side takes the rest. Without it both sides are equally wide |
| `marker-clickable` | Boolean |  | false | Applies `cursor: pointer` to the markers |
| `marker-elevation` | String |  | undefined | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes; no shadow when not set |
| `marker-filled` | Boolean |  | true | Filled markers take the `color` and `variant`; hollow ones are a ring in the color around `--timeline-marker-hollow-background` (light) and `--timeline-marker-hollow-background-dark` in `variables.css`, the card background by default |
| `marker-roundness` | String |  | 'full' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/): circles by default, squares with `none` |
| `marker-size` | String |  | 'md' | `xs` (10px), `sm` (12px), `md` (16px), `lg` (20px), `xl` (24px) or any CSS length; an item's `markerSize` sets its own marker |
| `marker-y-align` | String |  | 'middle' | Where the markers sit beside their sections in a vertical timeline: `'middle'`, or `'top'` to line them and the sections up at the top, for long sections |
| `padding` | Array |  | ['p-1'] | An array of CSS padding classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `padding-vertical` | Array |  | ['pt-4', 'pb-4'] | First and last item paddings (vertical timelines), available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `position` | String |  | 'both' | Where the sections go: `both` (date left, text right), `left` or `right` of the bar (date and text together), or `alternate` (the sides swap every other item); above the bar for `left` and below it for `right` when `horizontal` |
| `unselectable` | Boolean |  | true | Applies `user-select: none` to the root element |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants, for the markers |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `marker-click` | Object | Emitted on marker click |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `label` | An item's label section instead of its `date` and `tagline`. Slot props: `item` and `index` |
| `event` | An item's event section instead of its `text`, e.g. for links and lists (the item needs no `event` then), with the same slot props |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-timeline :items="releases" position="alternate" bar-style="dashed" marker-clickable @marker-click="selected = $event" :class="['mb-4']" />
    <p :class="['opacity-70']">{{ selected ? `Clicked: ${selected.label.date}, ${selected.label.tagline}` : 'Click a marker' }}</p>
    <bc-timeline :items="order" horizontal position="right" color="success" :class="['mt-4']" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      selected: null,
      releases: [
        { label: { date: 'MARCH 2026', tagline: 'Version 3.0', dateSize: 'lg' }, event: { text: 'New theming system with CSS variables and a dark mode for every component.' } },
        { label: { date: 'JANUARY 2026', tagline: 'Version 2.4' }, event: { text: 'Data table with sorting, search and virtual scrolling.' } },
        { label: { date: 'OCTOBER 2025', tagline: 'Version 2.0' }, event: { text: 'Rewritten for Vue 3, with the Options API kept for every component.' } }
      ],
      order: [
        { label: { date: 'Monday', tagline: 'Ordered' }, event: { text: 'Order #10482 confirmed and paid.' } },
        { label: { date: 'Yesterday', tagline: 'Shipped' }, event: { text: 'Handed over to the carrier in Hamburg.' } },
        { label: { date: 'Today, 09:12', tagline: 'Out for delivery' }, event: { text: 'Arrives before 6 pm.' } },
        { label: { date: 'Today', tagline: 'Delivered' }, event: { text: 'Waiting for the parcel.' }, barStyle: 'dashed', filled: false }
      ]
    }
  }
}
</script>
```
