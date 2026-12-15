# Card (`bc-card`, `bc-card-title`, `bc-card-text`, `bc-card-actions`)

Docs: https://bcq-ui.brandcompete.com/ui/card/

The `card` component is a versatile component that can be used for anything from a panel to a static image. It has several sub-components to make the visual and functional separation as easy as possible.

## `<bc-card>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `border-width` | String \| Number |  | 2 | One of the border width [utility](https://bcq-ui.brandcompete.com/content/utility-css-classes/) CSS classes |
| `elevation` | String |  | 'md' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `href` | String |  | undefined | URL/URI if `tag` is `'a'` |
| `roundness` | String |  | 'md' | One of the roundness utility CSS classes |
| `tag` | String |  | 'div' | HTML tag or Vue component. If you set `'a'` or `'router-link'`, you need to provide `'href'` or `'to'` attributes |
| `to` | String |  | undefined | Route if `tag` is `'router-link'` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## `<bc-card-title>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `color` | String |  | 'none' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `font-size` | String |  | 'sm' |  |
| `font-weight` | String |  | 'semibold' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `padding` | Array |  | ['p-1'] | Paddings of the [utility](https://bcq-ui.brandcompete.com/content/utility-css-classes/) CSS classes |
| `tag` | String |  | 'div' |  |
| `truncate` | Boolean |  | true | Apply CSS ellipsis |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |
| `x-align` | String |  | undefined | Horizontal alignment, one of `'left'`, `'center'`, `'right'` and `'justify'` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## `<bc-card-text>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `color` | String |  | 'none' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `font-size` | String |  | 'sm' |  |
| `height` | String |  | undefined | CSS height |
| `overflow` | String |  | undefined | One of the overflow utility CSS classes |
| `padding` | Array |  | ['p-1'] | Paddings of the [utility](https://bcq-ui.brandcompete.com/content/utility-css-classes/) CSS classes |
| `tag` | String |  | 'div' |  |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |
| `x-align` | String |  | undefined | Horizontal alignment, one of `'left'`, `'center'`, `'right'` and `'justify'` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## `<bc-card-actions>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `color` | String |  | 'none' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `font-size` | String |  | 'sm' |  |
| `padding` | Array |  | ['p-1'] | Paddings of the [utility](https://bcq-ui.brandcompete.com/content/utility-css-classes/) CSS classes |
| `tag` | String |  | 'div' |  |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |
| `x-align` | String |  | undefined | Horizontal alignment, one of `'left'`, `'center'`, `'right'` and `'justify'` |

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
      <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12" :class="['p-2']">
        <bc-card>
          <img src="https://picsum.photos/seed/headphones/800/500" alt="Product photo" :class="['block', 'w-full']">
          <bc-card-title truncate>Studio Pro wireless headphones</bc-card-title>
          <bc-card-text>Active noise cancelling, 40 hours of battery life and a foldable design.</bc-card-text>
          <bc-card-actions x-align="right">
            <bc-btn variant="ghost" size="sm" :class="['mr-1']">Details</bc-btn>
            <bc-btn icon-left="cart-outline" size="sm" @click="cart++">Add to cart</bc-btn>
          </bc-card-actions>
        </bc-card>
        <p :class="['mt-2', 'opacity-70']">In cart: {{ cart }}</p>
      </bc-grid-col>
      <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12" :class="['p-2']">
        <bc-card elevation="none" :border-width="1">
          <bc-card-title color="info" variant="soft">Storage</bc-card-title>
          <bc-divider />
          <bc-card-text overflow="auto" height="8rem">
            You are using 38.2 GB of your 50 GB plan. Photos take up 21.4 GB, documents 9.8 GB and backups 7 GB.
            Old backups are removed automatically after 90 days, so the usage may go down without any action.
          </bc-card-text>
          <bc-divider />
          <bc-card-actions x-align="center" color="info" variant="soft">
            <bc-btn color="info" size="sm">Upgrade plan</bc-btn>
          </bc-card-actions>
        </bc-card>
      </bc-grid-col>
      <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12" :class="['p-2']">
        <!-- the whole card is a link -->
        <bc-card tag="a" href="https://vuejs.org" target="_blank" roundness="xl" elevation="lg">
          <bc-card-title font-size="lg">Vue.js guide</bc-card-title>
          <bc-card-text font-size="sm">Read the official guide to learn the Options API used by these components.</bc-card-text>
        </bc-card>
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      cart: 0
    }
  }
}
</script>
```
