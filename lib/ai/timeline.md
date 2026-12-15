# Timeline (`bc-timeline`)

Docs: https://bcq-ui.brandcompete.com/ui/timeline/

The `timeline` component visually organizes events in chronological order, helping users quickly understand progression over time. It can display milestones, statuses, or activities using vertical or horizontal layouts with clear markers and connectors. Ideal for histories, workflows, or roadmaps, it improves readability and adds structure to sequential information. If you are looking for a real-life integration of the component, check our [roadmap](https://bcq-ui.brandcompete.com/getting-started/roadmap/) page.

## `<bc-timeline>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `bar-width` | Number |  | 4 | Timeline bar width |
| `items` | Array |  | [] | Timeline items array: `[{ label: { date: String, dateSize: String, tagline: String, taglineSize: String, icon: String, iconSize: String }, event: { text: String }]` |
| `marker-clickable` | Boolean |  | false | Applies `cursor: pointer` to the markers |
| `marker-elevation` | String |  | 'sm' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `marker-roundness` | String |  | 'sm' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `padding` | Array |  | ['p-1'] | An array of CSS padding classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `padding-vertical` | Array |  | ['pt-4', 'pb-4'] | First and last item paddings, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `unselectable` | Boolean |  | true | Applies `user-select: none` to the root element |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `marker-click` | Object | Emitted on marker click |
| `default` | Default | Default JavaScript events |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-timeline :items="releases" marker-clickable @marker-click="selected = $event" :class="['mb-4']" />
    <p :class="['opacity-70']">{{ selected ? `Clicked: ${selected.label.date}, ${selected.label.tagline}` : 'Click a marker' }}</p>
    <bc-timeline :items="order" color="success" variant="soft" marker-roundness="full" :bar-width="2" :class="['mt-4']" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      selected: null,
      releases: [
        { label: { date: 'MARCH 2026', tagline: 'Version 3.0', dateSize: 'lg', icon: 'rocket-launch' }, event: { text: 'New theming system with CSS variables and a dark mode for every component.' } },
        { label: { date: 'JANUARY 2026', tagline: 'Version 2.4', icon: 'table' }, event: { text: 'Data table with sorting, search and virtual scrolling.' } },
        { label: { date: 'OCTOBER 2025', tagline: 'Version 2.0', icon: 'vuejs' }, event: { text: 'Rewritten for Vue 3, with the Options API kept for every component.' } }
      ],
      order: [
        { label: { date: 'Today, 09:12', tagline: 'Out for delivery', icon: 'truck-delivery' }, event: { text: 'The parcel is on its way and arrives before 6 pm.' } },
        { label: { date: 'Yesterday', tagline: 'Shipped', icon: 'package-variant' }, event: { text: 'Handed over to the carrier in Hamburg.' } },
        { label: { date: 'Monday', tagline: 'Ordered', icon: 'cart-check' }, event: { text: 'Order #10482 confirmed and paid.' } }
      ]
    }
  }
}
</script>
```
