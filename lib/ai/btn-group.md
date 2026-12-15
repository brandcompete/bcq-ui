# Button Group (`bc-btn-group`)

Docs: https://bcq-ui.brandcompete.com/ui/btn-group/

A versatile component that supports both mutually exclusive and multi-select interaction patterns. It enables grouping related actions into a cohesive control, with clear visual feedback for active and inactive states. The behavior can be configured to enforce single selection or allow multiple simultaneous selections, depending on context. Designed for flexibility, it integrates seamlessly into toolbars and control panels where grouped actions are required. An exclusive group works as a radio group: one Tab stop, the arrow keys move the choice. Built on top of the [btn](https://bcq-ui.brandcompete.com/ui/btn/) component.

## `<bc-btn-group>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:selection` | Array |  | [] | The selected buttons' `name`s (one with `exclusive`). A new array is emitted on every change; the bound one is never changed in place |
| `block` | Boolean |  | true | Render as `block` or `inline-block` level element |
| `buttons` | Array |  | [] | `[{ name: String (required), label: String, hint: String, icon: String, disabled: Boolean, inert: Boolean }`. A button without a `label` is named for screen readers by its `hint`, else its `name` |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `disabled` | Boolean |  | false | Disables every button (also for the keyboard and screen readers) |
| `elevation` | String |  | 'sm' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `exclusive` | Boolean |  | false | One selected button at a time: the group is a radio group for screen readers, with one Tab stop and the arrow keys (and Home/End) moving the choice. Otherwise every button toggles on its own and is a Tab stop. Name the group with an `aria-label` (e.g. `aria-label="Text alignment"`) |
| `font-weight` | String |  | 'medium' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `roundness` | String |  | 'full' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `selected-variant` | String |  | undefined | Variant of the selected buttons, e.g. `'solid'` with `variant="soft"`; without it, the selected buttons get a light overlay. The [segmented control](https://bcq-ui.brandcompete.com/forms/segmented-control/) uses it |
| `size` | String |  | 'sm' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `uppercase` | Boolean |  | false | Sets button labels to uppercase |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |
| `width` | String |  | undefined | Component CSS `width` in any suitable unit |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:selection` | Array | Triggered upon button (de)selection |
| `default` | Default | Default JavaScript events |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- exclusive: a radio group, one Tab stop, the arrow keys choose -->
    <bc-btn-group v-model:selection="view" exclusive aria-label="View" :buttons="views" :class="['mb-2']" />
    <p :class="['mb-4', 'text-sm', 'opacity-70']">View: {{ view.join(', ') }}</p>
    <bc-btn-group v-model:selection="formats" aria-label="Text formatting" :buttons="textFormats" width="240px" color="secondary" variant="soft" :class="['mb-2']" />
    <p :class="['mb-4', 'text-sm', 'opacity-70']">Formats: {{ formats.length ? formats.join(', ') : 'none' }}</p>
    <bc-btn-group v-model:selection="period" exclusive aria-label="Period" :buttons="periods" color="info" variant="outline" roundness="md" elevation="none" uppercase :class="['mb-4']" />
    <bc-btn-group aria-label="View (disabled)" :buttons="views" disabled />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      view: ['list'],
      formats: ['bold'],
      period: ['week'],
      views: [
        { name: 'list', label: 'List', icon: 'format-list-bulleted' },
        { name: 'grid', label: 'Grid', icon: 'view-grid-outline' },
        { name: 'map', label: 'Map', icon: 'map-outline', disabled: true }
      ],
      textFormats: [
        { name: 'bold', icon: 'format-bold', hint: 'Bold' },
        { name: 'italic', icon: 'format-italic', hint: 'Italic' },
        { name: 'underline', icon: 'format-underline', hint: 'Underline' }
      ],
      periods: [
        { name: 'day', label: 'Day' },
        { name: 'week', label: 'Week' },
        { name: 'month', label: 'Month' },
        { name: 'year', label: 'Year' }
      ]
    }
  }
}
</script>
```
