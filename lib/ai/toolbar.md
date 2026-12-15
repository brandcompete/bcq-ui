# Toolbar (`bc-toolbar`, `bc-toolbar-actions`, `bc-toolbar-icon`, `bc-toolbar-title`)

Docs: https://bcq-ui.brandcompete.com/ui/toolbar/

The `toolbar` component is pivotal to any user interface, as it generally is the primary source of site navigation.

## `<bc-toolbar>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `color` | String |  | 'secondary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `elevation` | String |  | 'md' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `height` | String |  | undefined | CSS `height` in any suitable unit |
| `inert` | Boolean |  | false |  |
| `padding` | Array |  | ['py-1', 'px-2'] | An array of CSS padding classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `roundness` | String |  | 'sm' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `size` | String |  | 'md' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## `<bc-toolbar-actions>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `x-align` | String |  | 'right' | Horizontal alignment, one of `left`, `center`, `right` or `justify` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## `<bc-toolbar-icon>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `width` | String |  | '40px' | CSS `height` in any suitable unit |
| `x-align` | String |  | 'center' | Horizontal alignment, one of `left`, `center`, `right` or `justify` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## `<bc-toolbar-title>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `font-weight` | String |  | 'semibold' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `width` | String |  | 'w-full' | One of the CSS `width` classes, available in the [utility styles](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `x-align` | String |  | 'left' | Horizontal alignment, one of `left`, `center`, `right` or `justify` |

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
    <bc-toolbar :class="['mb-4']">
      <bc-toolbar-icon>
        <bc-icon name="menu" />
      </bc-toolbar-icon>
      <bc-toolbar-title>Inbox</bc-toolbar-title>
      <bc-toolbar-actions>
        <!-- the actions cell is as narrow as its content: keep the buttons on one line -->
        <bc-container :class="['white-space-nowrap']">
          <bc-btn icon="magnify" variant="ghost" color="secondary" title="Search" :class="['ml-1']" />
          <bc-btn icon="bell" variant="ghost" color="secondary" title="Mark notifications as read" :class="['ml-1']" @click="unread = 0" />
        </bc-container>
      </bc-toolbar-actions>
    </bc-toolbar>
    <bc-toolbar color="discovery" variant="soft" elevation="none" :class="['mb-4']">
      <bc-toolbar-title>{{ selected }} files selected</bc-toolbar-title>
      <bc-toolbar-actions>
        <bc-container :class="['white-space-nowrap']">
          <bc-btn size="xs" variant="ghost" color="discovery" icon-left="download" :class="['ml-1']">Download</bc-btn>
          <bc-btn size="xs" variant="ghost" color="danger" icon-left="delete" :class="['ml-1']" @click="selected = 0">Delete</bc-btn>
        </bc-container>
      </bc-toolbar-actions>
    </bc-toolbar>
    <bc-toolbar color="info" variant="outline" size="sm" roundness="md" elevation="none">
      <bc-toolbar-icon>
        <bc-icon name="information" />
      </bc-toolbar-icon>
      <bc-toolbar-title font-weight="normal">You have {{ unread }} unread notifications.</bc-toolbar-title>
    </bc-toolbar>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      selected: 3,
      unread: 5
    }
  }
}
</script>
```
