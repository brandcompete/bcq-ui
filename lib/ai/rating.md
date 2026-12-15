# Rating (`bc-rating`)

Docs: https://bcq-ui.brandcompete.com/forms/rating/

The rating component is a specialized but crucial piece in building user widgets. Collecting user feedback via ratings is a simple analytic that can provide a lot of feedback to your product or application.

## `<bc-rating>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | Number |  | undefined | The rating: `0` (none) up to `items`, in steps of `1` or, with `half-increments`, `0.5` |
| `block` | Boolean |  | false | Render as `block` or `inline-block` level element |
| `color-selected` | String |  | '#f59e0b' | Selected color (hex, rgb(a), hsl(a), named, etc. |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `half-increments` | Boolean |  | false | Splits every star into two halves, so values go in steps of `0.5` (clicks on the left or right half, arrow keys by half a star). Values between the steps (e.g. an average of `3.7`) are always drawn exactly |
| `hint` | String |  | undefined | Optional component hint, rendered at the bottom |
| `icon` | String |  | 'star' | Rating [icon](https://bcq-ui.brandcompete.com/ui/icons/) |
| `icon-no-rating` | String |  | 'cancel' | [Icon](https://bcq-ui.brandcompete.com/ui/icons/) for the `no-rating` option |
| `icons-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `icons-size` | Number |  | 2 | Icons size in `em` units (added automatically) |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `items` | Number |  | 5 | Number of the rating items |
| `label` | String |  | undefined | Optional component label, rendered at the top |
| `labels` | Object |  | {} | Texts for screen readers, merged over the defaults (so a partial object works, e.g. for translations): `{ item: '{value} of {items} stars', noRating: 'No rating', rating: 'Rating' }`. `item` names each star, `rating` names the group when there is no `label` |
| `labels-uppercase` | Boolean |  | false | Sets `label` and `hint` to uppercase |
| `no-rating` | Boolean |  | false | Displays an additional icon to set the rating to `0` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:value` | Number | Returns the current v-model:value |
| `default` | Default | Default JavaScript events |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-rating v-model:value="product" label="Rate this product" hint="Click a half star" half-increments />
        <p :class="['mt-2', 'opacity-70']">Rating: {{ product }} of 5</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-rating v-model:value="support" label="Support" icon="heart" color-selected="#e02e2a" no-rating />
        <p :class="['mt-2', 'opacity-70']">{{ support ? `Rating: ${support}` : 'No rating yet' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-rating v-model:value="difficulty" label="Difficulty" icon="fire" color-selected="#9250f7" :items="3" :icons-size="3" />
        <p :class="['mt-2', 'opacity-70']">Difficulty: {{ difficulty }} of 3</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-rating :value="3.7" label="Average (read only)" disabled />
        <p :class="['mt-2', 'opacity-70']">3.7 of 5 from 128 reviews</p>
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      product: 3.5,
      support: 0,
      difficulty: 2
    }
  }
}
</script>
```
