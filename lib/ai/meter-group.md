# Meter Group (`bc-meter-group`, `bc-meter-group-item`)

Docs: https://bcq-ui.brandcompete.com/ui/meter-group/

Our `meter-group` [component](https://bcq-ui.brandcompete.com/ui/) displays scalar measurements within a known range. The `meter-group-item` sub-components support `@item-click`, `label`, `icon`, `color` array (using more than one color value will create a gradient) and much more.

## `<bc-meter-group>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `clickable` | Boolean |  | false | Sets the `<bc-meter-group-item />` sub-components to clickable via the `.cursor-pointer` [utility class](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `elevation` | String |  | 'none' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `height` | String |  | '6px' | Items height in any suitable CSS unit |
| `hint` | String |  | undefined | Optional component hint, rendered at the bottom right |
| `label` | String |  | undefined | Optional component label, rendered at the top left |
| `labels-uppercase` | Boolean |  | false | Sets `label` and `hint` to uppercase |
| `meter-label-size` | String |  | 'sm' | Item labels size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `roundness` | String |  | 'full' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `label` | Custom label that can be formatted via the `slotProps.data` object |
| `default` | The default Vue slot |

## `<bc-meter-group-item>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `color` | Array |  | [ '#ababab' ] | Any supported CSS `color` value (hex, named, hsl(a), rgb(a), etc.) |
| `icon` | String |  | undefined | Optional component [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `label` | String |  | undefined | Optional component label |
| `value` | String | yes | undefined | Item value in percentage, e.g: `'50%'` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `item-click` | Object | Emitted on item click |
| `default` | Default | Default JavaScript events |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- the item labels are rendered through the label slot -->
    <bc-meter-group label="Storage" hint="1 TB" :class="['mb-6']">
      <template v-slot:label="slotProps">
        <bc-icon :name="slotProps.data.icon" :style="{ color: slotProps.data.color[0] }" :class="['m-1', 'align-middle']" />
        <span :class="['align-middle', 'mr-2']">{{ slotProps.data.label }} ({{ slotProps.data.value }})</span>
      </template>
      <bc-meter-group-item v-for="item in storage" :key="item.label" :value="item.value" :color="item.color" :label="item.label" :icon="item.icon" />
    </bc-meter-group>
    <bc-meter-group label="Framework share" hint="of 1,200 survey answers" height="10px" clickable labels-uppercase>
      <template v-slot:label="slotProps">
        <span :class="['inline-block', 'm-1']" :style="{ color: slotProps.data.color[0] }">{{ slotProps.data.label }}: {{ slotProps.data.value }}</span>
      </template>
      <bc-meter-group-item v-for="item in frameworks" :key="item.label" :value="item.value" :color="item.color" :label="item.label" @item-click="onItemClick" />
    </bc-meter-group>
    <p :class="['mt-2', 'opacity-70']">Clicked: {{ clicked || '-' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      clicked: null,
      storage: [
        { label: 'Apps', value: '25%', color: ['#34d399', '#fbbf24'], icon: 'apps' },
        { label: 'Messages', value: '15%', color: ['#fbbf24', '#60a5fa'], icon: 'message' },
        { label: 'Media', value: '20%', color: ['#60a5fa', '#c084fc'], icon: 'multimedia' },
        { label: 'System', value: '20%', color: ['#c084fc'], icon: 'cog' }
      ],
      frameworks: [
        { label: 'Vue', value: '45%', color: ['#42d392'] },
        { label: 'React', value: '35%', color: ['#58c4dc'] },
        { label: 'Angular', value: '20%', color: ['#e8255a'] }
      ]
    }
  },
  methods: {
    onItemClick (item) {
      this.clicked = item.label ? `${item.label} (${item.value})` : JSON.stringify(item)
    }
  }
}
</script>
```
