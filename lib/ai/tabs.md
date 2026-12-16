# Tabs (`bc-tabs`, `bc-tabs-panel`)

Docs: https://bcq-ui.brandcompete.com/ui/tabs/

A `tabs` component is a user interface element that organizes content into multiple sections, allowing users to switch between them without leaving the page. Each tab acts as a trigger that reveals its associated content panel while hiding others. Tabs help reduce clutter and improve navigation by grouping related information in a compact space. They are commonly used in dashboards, settings pages, and content-heavy applications.

## `<bc-tabs>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:default-tab` | Number |  | 0 | Default selected tab |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `compact` | Boolean |  | false | Controls the prominence of the tab buttons |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `font-weight` | String |  | 'semibold' | One of the font weight [typography](https://bcq-ui.brandcompete.com/content/typography/) CSS classes |
| `icons-provider` | String |  | 'mdi' | Icons provider prefix |
| `inert` | Boolean |  | false | Applies the HTML `inert` attribute |
| `labels` | Object |  | {} | Tooltips of the scroll buttons, merged over the defaults: `{ previous: 'Scroll tabs back', next: 'Scroll tabs forward' }` |
| `next-icon` | String |  | 'chevron-right' | Icon of the scroll button at the end |
| `placement` | String |  | 'start' | Where the tabs are: `'top'` (above the panels) or `'bottom'` (below) for horizontal tabs, `'start'` (left of the panels) or `'end'` (right) for vertical ones; the selected tab marker is on the edge facing the panels. Other values mean top or start, so vertical tabs turning horizontal under `wrap-below` go on top |
| `previous-icon` | String |  | 'chevron-left' | Icon of the scroll button at the start |
| `scrollable` | Boolean |  | true | Horizontal tabs are at least as wide as the longest label; when they don't fit, the tab list scrolls sideways and arrow buttons appear at both ends, and the selected tab is scrolled into view. `false`: the tabs always share the width and long labels are truncated |
| `selected-tab-marker-height` | Number |  | 3 | Height of the selected tab marker |
| `size` | String |  | 'sm' | One of the text size typography CSS classes |
| `swipeable` | Boolean |  | false | The panels slide when the tab changes, and swiping a panel to the side (touch or pen) selects the next or previous tab, skipping disabled ones; the panels take the current panel's height, animated. Needs `v-model:default-tab`. Also on vertical tabs, with a horizontal swipe |
| `tab-panel-height` | String |  | undefined |  |
| `tabs-width` | String |  | 'max-content' | CSS width of the vertical tab column, e.g. `'200px'` (long labels are truncated); at most half of the tabs' width |
| `uppercase` | Boolean |  | true | Sets the tab button labels to uppercase |
| `vertical` | Boolean |  | false | Shows the tabs as a column next to the panels, with the selected tab marker on the edge facing them (`selected-tab-marker-height` is its width) and Up/Down arrow keys moving between the tabs |
| `wrap-below` | Number |  | 0 | A viewport width in pixels under which vertical tabs show horizontally, e.g. `576` for phones; 0 never |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |
| `update:default-tab` | Number | Triggered on model update |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## `<bc-tabs-panel>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `disabled` | Boolean |  | false | Controls the disabled state of the tab |
| `icon` | String |  | undefined | Optional component [icon](https://bcq-ui.brandcompete.com/ui/icons/) |
| `label` | String |  | undefined | Tab label |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- swipeable: swipe the panels on a touch screen, they slide when the tab changes -->
    <bc-tabs v-model:default-tab="tab" swipeable :class="['mb-4']">
      <bc-tabs-panel v-for="panel in panels" :key="panel.label" :label="panel.label" :icon="panel.icon" :disabled="panel.disabled" :class="['p-2']">
        <p>{{ panel.text }}</p>
      </bc-tabs-panel>
    </bc-tabs>
    <p :class="['mb-4', 'opacity-70']">Selected tab: {{ panels[tab].label }}</p>
    <!-- the panels are read from a v-for list -->
    <bc-tabs color="info" size="xs" :uppercase="false" compact tab-panel-height="80px">
      <bc-tabs-panel v-for="panel in product" :key="panel.label" :label="panel.label" :class="['p-2']">
        <p>{{ panel.text }}</p>
      </bc-tabs-panel>
    </bc-tabs>
    <!-- many tabs: when they don't fit, the tab list scrolls between arrow buttons -->
    <bc-tabs v-model:default-tab="monthTab" compact :class="['mt-4']">
      <bc-tabs-panel v-for="month in months" :key="month" :label="month" :class="['p-2']">
        <p>Reports for {{ month }}</p>
      </bc-tabs-panel>
    </bc-tabs>
    <!-- vertical: the tabs as a column next to the panels, horizontal on phones -->
    <bc-tabs vertical :wrap-below="576" tabs-width="180px" compact :uppercase="false" font-weight="normal" :class="['mt-4']">
      <bc-tabs-panel v-for="panel in panels" :key="panel.label" :label="panel.label" :icon="panel.icon" :disabled="panel.disabled" :class="['px-4', 'py-2']">
        <p>{{ panel.text }}</p>
      </bc-tabs-panel>
    </bc-tabs>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      tab: 0,
      monthTab: 0,
      months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      panels: [
        { label: 'Profile', icon: 'account', text: 'Name, photo and contact details shown to your team.' },
        { label: 'Notifications', icon: 'bell', text: 'Choose which updates arrive by email and which in the app.' },
        { label: 'Security', icon: 'shield-lock', text: 'Password, two-factor authentication and active sessions.' },
        { label: 'Billing', icon: 'credit-card', text: 'Only account owners can change the billing details.', disabled: true }
      ],
      product: [
        { label: 'Description', text: 'Lightweight running shoe with a breathable mesh upper and a cushioned sole for long distances.' },
        { label: 'Size guide', text: 'Fits true to size. Between sizes, pick the larger one for trail runs.' },
        { label: 'Reviews (128)', text: '4.6 out of 5 stars. "Comfortable from the first run."' }
      ]
    }
  }
}
</script>
```
