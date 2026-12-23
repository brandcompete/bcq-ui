# Chip (`bc-chip`)

Docs: https://bcq-ui.brandcompete.com/ui/chip/

Chips are compact elements that represent an input, attribute, or action. A chip can also act as a toggle: `selected` draws it with a check icon and its own `selected-variant`. For a set of chips to pick from, one or several at a time, use the [chip group](https://bcq-ui.brandcompete.com/ui/chip-group/).

## `<bc-chip>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:visible` | Boolean |  | true | Component visibility model |
| `block` | Boolean |  | false | Render as `block` or `inline-block` level element |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `clickable` | Boolean |  | false | Sets the cursor to `pointer` |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `dismiss-icon` | String |  | 'close-circle' | Dismiss icon |
| `dismissible` | Boolean |  | true | Allows component dismissal via the `dismiss-icon` |
| `elevation` | String |  | 'sm' | Component elevation. One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) postfixes |
| `font-size` | String |  | 'sm' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `font-weight` | String |  | 'normal' | Component font weight. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-weight treatments |
| `icon` | String |  | undefined | Optional component [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `labels` | Object |  | {} | Texts for screen readers and tooltips, merged over the defaults (so a partial object works, e.g. for translations): `{ dismiss: 'Remove' }`, the name of the dismiss button |
| `padding` | Array |  | ['p-1'] | An array of CSS padding classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `roundness` | String |  | 'full' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `selected` | Boolean |  | false | Draws the chip as selected: `selected-icon` in place of the `icon` and `selected-variant`, e.g. for a chip used as a toggle ([bc-chip-group](https://bcq-ui.brandcompete.com/ui/chip-group/) sets it) |
| `selected-icon` | String |  | 'check' | Icon of a selected chip, so the selection doesn't rely on the color alone (empty: the `icon` stays) |
| `selected-variant` | String |  | undefined | Color variant of a selected chip (without one, `variant`) |
| `tag` | String |  | 'div' | HTML tag or Vue component. If you set `'a'` or `'router-link'`, you need to provide `'href'` or `'to'` attributes |
| `uppercase` | Boolean |  | false | Sets the content of the component to uppercase |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |
| `width` | String |  | undefined | Component CSS `width` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |
| `update:visible` | Boolean | Emitted on model change |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-2']">
      <bc-chip v-for="tag in tags" :key="tag.label" v-model:visible="tag.visible" variant="soft" icon="tag-outline">{{ tag.label }}</bc-chip>
    </bc-container>
    <p :class="['mb-4', 'opacity-70']">Tags: {{ tags.filter(tag => tag.visible).map(tag => tag.label).join(', ') || 'none' }}</p>
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-4']">
      <bc-chip :dismissible="false" color="success" icon="check-circle">Paid</bc-chip>
      <bc-chip :dismissible="false" color="caution" variant="soft" icon="clock-outline">Pending</bc-chip>
      <bc-chip :dismissible="false" color="danger" variant="outline" icon="alert-circle-outline">Overdue</bc-chip>
      <bc-chip :dismissible="false" color="info" variant="ghost" uppercase font-weight="semibold" font-size="xs">Beta</bc-chip>
      <bc-chip :dismissible="false" disabled>Archived</bc-chip>
    </bc-container>
    <bc-container :class="['flex', 'flex-wrap', 'gap-2']">
      <bc-chip
        v-for="size in sizes"
        :key="size"
        :dismissible="false"
        :variant="size === selectedSize ? 'solid' : 'outline'"
        clickable
        color="secondary"
        width="4rem"
        @click="selectedSize = size">{{ size }}</bc-chip>
    </bc-container>
    <p :class="['mt-2', 'opacity-70']">Size: {{ selectedSize }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      tags: [
        { label: 'Vue', visible: true },
        { label: 'JavaScript', visible: true },
        { label: 'CSS', visible: true },
        { label: 'Accessibility', visible: true }
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      selectedSize: 'M'
    }
  }
}
</script>
```
