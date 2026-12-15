# Pricing Table (`bc-pricing-table`, `bc-pricing-plan`)

Docs: https://bcq-ui.brandcompete.com/ui/pricing-table/

The `pricing-table` [component](https://bcq-ui.brandcompete.com/ui/) compares plans side by side, as on a pricing page, and lets one of them stand out as the most popular. Each `<bc-pricing-plan>` has a name, a price formatted in its currency and locale, a feature list with included and excluded features, and a button. With `periods` a switch above the plans changes between e.g. monthly and yearly prices. The plans sit side by side as long as they fit and wrap on narrow screens, with their buttons lined up.

## `<bc-pricing-table>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:period` | String |  | undefined | The `value` of the selected period; without it the first of `periods` |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), for the period switch and the plans (each plan's own `color` wins) |
| `disabled` | Boolean |  | false | Disables the period switch |
| `equal-height` | Boolean |  | true | Plans in a row get the same height, so their buttons line up; otherwise each is as tall as its content |
| `gap` | Number |  | 16 | Space between the plans, in pixels |
| `inert` | Boolean |  | false | Makes the table inert |
| `labels` | Object |  | {} | Texts for screen readers, merged over the defaults (so a partial object works, e.g. for translations): `{ periods: 'Billing period' }`, the period switch's name |
| `min-plan-width` | Number |  | 200 | Smallest width of a plan in pixels: the plans sit side by side as long as they fit, then wrap (one per row on phones) |
| `periods` | Array |  | [] | The billing periods, `[{ value, label, badge }]`, e.g. monthly and yearly with a `'-20%'` badge; two or more show a switch above the plans. Plans take prices per period as objects keyed by `value` |
| `periods-variant` | String |  | 'outline' | The [button group](https://bcq-ui.brandcompete.com/ui/btn-group/) variant of the period switch |
| `roundness` | String |  | 'md' | Roundness of the period switch and the plans (each plan's own `roundness` wins) |
| `size` | String |  | 'sm' | Size of the period switch |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:period` | String | Emitted on updating the `v-model:period` |
| `select` | Object | Emitted when a plan's button is clicked, with `{ value, period }` (also emitted by the plan itself) |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The plans, `<bc-pricing-plan>` components |

## `<bc-pricing-plan>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `button-label` | String |  | 'Get started' | Text of the plan's button |
| `button-props` | Object |  | {} | Props for the plan's [button](https://bcq-ui.brandcompete.com/ui/btn/), e.g. `{ iconRight: 'arrow-right' }` or `{ href }` |
| `color` | String |  | undefined | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), for the button, the feature icons and, when featured, the border and badge; defaults to the table's |
| `currency` | String |  | 'EUR' | ISO currency code for numeric prices, e.g. `'USD'` |
| `description` | String |  | undefined | Short text under the name |
| `disabled` | Boolean |  | false | Disables the plan's button, e.g. for the current plan or a sold-out one |
| `elevation` | String |  | 'none' | Shadow of the plan |
| `feature-icon` | String |  | 'check' | Icon of included features |
| `feature-icon-excluded` | String |  | 'close' | Icon of features that aren't included |
| `featured` | Boolean |  | false | Makes the plan stand out: a border and a badge in its color, a larger shadow and a solid button |
| `featured-elevation` | String |  | 'lg' | Shadow of a featured plan |
| `featured-label` | String |  | 'Most popular' | Text of a featured plan's badge |
| `features` | Array |  | [] | The features, strings or `{ text, included, hint }`: `included: false` shows it crossed out with `feature-icon-excluded`, `hint` as small text under it |
| `icon-provider` | String |  | 'mdi' | Icon provider of the feature icons |
| `inert` | Boolean |  | false | Makes the plan inert |
| `labels` | Object |  | {} | Texts for screen readers, merged over the defaults (so a partial object works, e.g. for translations): `{ notIncluded: 'Not included' }`, read before excluded features |
| `locale` | String |  | undefined | Locale for formatting numeric prices (`Intl.NumberFormat`), e.g. `'de-DE'`; defaults to the browser's |
| `name` | String |  | undefined | The plan's name, shown at the top and naming it for screen readers |
| `period` | String |  | undefined | The period to show prices for, for a plan outside a pricing table (inside one it follows the table's `period`) |
| `period-label` | String\|Object |  | undefined | Text after the price, e.g. `'/ month'`, or one per period: `{ monthly: '/ month', yearly: '/ year' }` |
| `price` | Number\|String\|Object |  | undefined | A number (formatted in `currency` and `locale`), a text such as `'Custom'`, or one per period: `{ monthly: 9, yearly: 86 }` |
| `price-note` | String\|Object |  | undefined | Small text under the price, e.g. `'billed yearly'`, or one per period |
| `roundness` | String |  | undefined | Roundness of the plan and its button; defaults to the table's |
| `value` | String\|Number |  | undefined | Identifies the plan in the `select` event (without it the `name`) |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `select` | Object | Emitted when the plan's button is clicked, with `{ value, period }` |

### Slots

| Slot | Description |
| --- | --- |
| `header` | The name and description |
| `badge` | Content of a featured plan's badge |
| `price` | The price; slot props `{ price, formatted, period }` |
| `features` | The feature list; slot props `{ features }` (normalized to `{ text, included, hint }`) |
| `footer` | The button; slot props `{ select }`, a function emitting `select` |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-pricing-table v-model:period="period" :periods="periods" @select="onSelect">
      <bc-pricing-plan
        value="free"
        name="Free"
        description="For trying things out"
        :price="0"
        button-label="Start for free"
        :features="['1 project', 'Community support', { text: 'Custom domains', included: false }]" />
      <bc-pricing-plan
        value="pro"
        name="Pro"
        description="For growing teams"
        featured
        :price="{ monthly: 29, yearly: 278.4 }"
        :period-label="{ monthly: '/ month', yearly: '/ year' }"
        :price-note="{ monthly: 'billed monthly', yearly: 'billed yearly' }"
        :features="['Unlimited projects', 'Priority support', 'Custom domains']" />
      <bc-pricing-plan
        value="business"
        name="Business"
        description="For large organizations"
        price="Custom"
        button-label="Contact sales"
        :features="['Everything in Pro', 'Single sign-on (SSO)', 'Dedicated account manager']" />
    </bc-pricing-table>
    <bc-container :class="['mt-3', 'text-sm', 'text-center', 'opacity-70']">{{ message }}</bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      period: 'monthly',
      periods: [
        { value: 'monthly', label: 'Monthly' },
        { value: 'yearly', label: 'Yearly', badge: '-20%' }
      ],
      message: 'Pick a plan'
    }
  },
  methods: {
    onSelect ({ value, period }) {
      this.message = `Selected: ${value} (${period})`
    }
  }
}
</script>
```
