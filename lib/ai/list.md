# List (`bc-list`, `bc-list-item`, `bc-list-item-content`, `bc-list-item-content-sub-title`, `bc-list-item-content-title`, `bc-list-item-icon`)

Docs: https://bcq-ui.brandcompete.com/ui/list/

Lists present content in a way that makes it easy to identify a specific item in a collection. They provide consistent styling for organizing groups of text and images. The `list` component is used to display information. It can contain [icons](https://bcq-ui.brandcompete.com/ui/icon/), [divider](https://bcq-ui.brandcompete.com/ui/divider/), sub-titles and much more. For items with actions behind a swipe, use the [swipeable list](https://bcq-ui.brandcompete.com/ui/swipeable-list/).

## `<bc-list>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `clickable` | Boolean |  | false | Apply `cursor-pointer` class to the root element |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `divider` | Boolean |  | false | Render divider between list items |
| `elevation` | String |  | 'none' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `hoverable` | Boolean |  | false | Apply CSS hover classes to the list items |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `max-height` | String |  | undefined | Apply CSS `max-height` and `overflow: hidden` to the root element |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## `<bc-list-item>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `href` | String |  | undefined | HTML `href` attribute if the `tag` prop is `'a'` |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `tag` | String |  | 'div' | Root element HTML tag |
| `to` | String |  | undefined | Vue `to` prop if the `tag` prop is `'router-link'` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## `<bc-list-item-content>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `padding` | Array |  | ['p-1'] | An array of CSS padding classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## `<bc-list-item-content-sub-title>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `font-size` | String |  | 'xs' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `font-weight` | String |  | 'normal' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `truncate` | Boolean |  | true | Apply CSS ellipsis for long lines |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## `<bc-list-item-content-title>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `font-size` | String |  | 'sm' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `font-weight` | String |  | 'semibold' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `truncate` | Boolean |  | true | Apply CSS ellipsis for long lines |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## `<bc-list-item-icon>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `padding` | Array |  | ['p-1'] | An array of CSS padding classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |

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
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <bc-list divider hoverable clickable elevation="sm">
          <bc-list-item v-for="contact in contacts" :key="contact.email" :disabled="contact.away" @click="selected = contact.name">
            <bc-list-item-icon>
              <bc-icon :name="contact.icon" />
            </bc-list-item-icon>
            <bc-list-item-content>
              <bc-list-item-content-title>{{ contact.name }}</bc-list-item-content-title>
              <bc-list-item-content-sub-title>{{ contact.email }}</bc-list-item-content-sub-title>
            </bc-list-item-content>
            <bc-list-item-icon>
              <bc-icon name="chevron-right" />
            </bc-list-item-icon>
          </bc-list-item>
        </bc-list>
        <p :class="['mt-2', 'opacity-70']">Selected: {{ selected || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <bc-list divider max-height="180px" elevation="sm">
          <bc-list-item v-for="link in links" :key="link.href" tag="a" :href="link.href" target="_blank" rel="noopener">
            <bc-list-item-content>
              <bc-list-item-content-title>{{ link.title }}</bc-list-item-content-title>
            </bc-list-item-content>
            <bc-list-item-icon>
              <bc-icon name="open-in-new" />
            </bc-list-item-icon>
          </bc-list-item>
        </bc-list>
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      selected: null,
      contacts: [
        { name: 'Anna Schmidt', email: 'anna.schmidt@example.com', icon: 'account' },
        { name: 'Lukas Weber', email: 'lukas.weber@example.com', icon: 'account-tie' },
        { name: 'Mia Fischer', email: 'mia.fischer@example.com', icon: 'account-clock', away: true },
        { name: 'Jonas Becker', email: 'jonas.becker@example.com', icon: 'account-star' }
      ],
      links: [
        { title: 'Vue.js', href: 'https://vuejs.org' },
        { title: 'Vite', href: 'https://vite.dev' },
        { title: 'Material Design Icons', href: 'https://pictogrammers.com/library/mdi/' },
        { title: 'MDN Web Docs', href: 'https://developer.mozilla.org' },
        { title: 'npm', href: 'https://www.npmjs.com' }
      ]
    }
  }
}
</script>
```
