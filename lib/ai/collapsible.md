# Collapsible (`bc-collapsible`, `bc-collapsible-item`)

Docs: https://bcq-ui.brandcompete.com/ui/collapsible/

The `collapsible` is a lightweight container that may either stand alone or be connected to a larger surface, such as [card](https://bcq-ui.brandcompete.com/ui/card/) that replaces the standard HTML5 `details` and `summary` elements.

## `<bc-collapsible>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `animation-speed` | Number |  | 200 | Expand/collapse animation speed. One of the `transition-duration` [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `content-max-height` | String |  | undefined | `bc-collapsible-item` sub-component `max-height` in any suitable CSS unit |
| `content-size` | String |  | 'sm' | `bc-collapsible-item` CSS `font-size`. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) `font-size` treatments |
| `content-padding` | Array |  | ['p-1'] | `bc-collapsible-item` CSS padding. One of the [utility](https://bcq-ui.brandcompete.com/content/utility-css-classes/) paddings |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `elevation` | String |  | 'md' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `header-font-weight` | String |  | 'semibold' | `bc-collapsible-item` font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) `font-weight` treatments |
| `header-size` | String |  | 'sm' | Header `font-size`. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) `font-size` treatments |
| `icon-collapse` | String |  | 'chevron-up' | Collapse [icon](https://bcq-ui.brandcompete.com/ui/icons/) |
| `icon-expand` | String |  | 'chevron-down' | Expand [icon](https://bcq-ui.brandcompete.com/ui/icons/) |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `multiple` | Boolean |  | true | Single or multiple expanded items |
| `roundness` | String |  | 'md' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The `bc-collapsible-item` sub-components |

## `<bc-collapsible-item>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:expanded` | Boolean |  | false | Expanded/collapsed state |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `icon` | String |  | undefined | Optional component header [icon](https://bcq-ui.brandcompete.com/ui/icons/) |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `label` | String |  | undefined | Optional component header label |
| `sub-label` | String |  | undefined | Optional component header sub-label |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |
| `update:expanded` | Boolean | Triggered on `v-model:expanded` update |
| `bc-collapsible:expand-all` | undefined | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), listened to: opens every item |
| `bc-collapsible:collapse-all` | undefined | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), listened to: closes every item |
| `bc-collapsible-item:collapse` | Object \| null | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), emitted and listened to: an item opening in a collapsible without `multiple` emits `{ id, collapsible }`, and that collapsible's other items close; `null` closes every item |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The item's content, shown while it is expanded |
| `top` | Content above the default slot, inside the expanded area |
| `bottom` | Content below the default slot, inside the expanded area |
| `left` | Content in the header, before the label (after the `icon`); clicks on it don't toggle the item, so it can hold its own controls |
| `right` | Content in the header, after the label and before the expand icon, e.g. a [badge](https://bcq-ui.brandcompete.com/ui/badge/) or a button; clicks on it don't toggle the item |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'gap-2', 'mb-4']">
      <bc-btn size="sm" variant="soft" icon-left="unfold-more-horizontal" @click="$emitter.emit('bc-collapsible:expand-all')">Expand all</bc-btn>
      <bc-btn size="sm" variant="soft" icon-left="unfold-less-horizontal" @click="$emitter.emit('bc-collapsible:collapse-all')">Collapse all</bc-btn>
    </bc-container>
    <bc-collapsible content-max-height="10rem">
      <bc-collapsible-item
        v-for="item in faq"
        :key="item.label"
        v-model:expanded="item.expanded"
        :icon="item.icon"
        :label="item.label"
        :sub-label="item.subLabel">
        {{ item.answer }}
        <template v-if="item.badge" v-slot:right>
          <bc-chip :dismissible="false" color="success" variant="soft" font-size="xs">{{ item.badge }}</bc-chip>
        </template>
      </bc-collapsible-item>
      <bc-collapsible-item icon="lock-outline" label="Enterprise plans" sub-label="Contact sales" disabled />
    </bc-collapsible>
    <p :class="['mt-4', 'opacity-70']">Open: {{ faq.filter(item => item.expanded).map(item => item.label).join(', ') || 'none' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      faq: [
        { label: 'Shipping', subLabel: 'Delivery times and costs', icon: 'truck-outline', expanded: true, answer: 'Orders placed before 2 pm ship the same day. Standard delivery takes 2-4 business days and is free above 50 EUR.' },
        { label: 'Returns', subLabel: '30-day return policy', icon: 'keyboard-return', expanded: false, badge: 'Free', answer: 'Return unused items within 30 days. Print the prepaid label from your account and drop the parcel at any post office.' },
        { label: 'Payment', subLabel: 'Cards, PayPal, invoice', icon: 'credit-card-outline', expanded: false, answer: 'We accept Visa, Mastercard, American Express, PayPal and, for registered business customers, payment by invoice within 14 days.' }
      ]
    }
  }
}
</script>
```
