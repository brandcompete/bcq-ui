# KPI (`bc-kpi`)

Docs: https://bcq-ui.brandcompete.com/ui/kpi/

Our KPI [component](https://bcq-ui.brandcompete.com/ui/) is a flexible UI element designed to display key performance indicators with rich visual context. It supports trend indicators, icons, and labels to clearly communicate changes and meaning at a glance. The component is locale-aware, enabling proper formatting for numbers, dates, and currencies across regions. It also offers customizable colors and color variants, making it easy to match different statuses, themes, or branding requirements.

## `<bc-kpi>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `border-width` | String \| Number |  | 2 | One of the border width [utility](https://bcq-ui.brandcompete.com/content/utility-css-classes/) CSS classes |
| `color` | String |  | undefined | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `comparison-label` | String |  | undefined | Comparison label for the `trend` prop, e.g: `'vs. last week'` |
| `decimals` | Number |  | 2 | `value` prop trailing decimals |
| `elevation` | String |  | 'md' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `href` | String |  | undefined | URL/URI if `tag` is `'a'` |
| `icon-trend-down` | String |  | 'arrow-down-thick' | Trend down [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `icon-trend-down-color` | String |  | undefined | Trend down icon color. One of the lightness modifier [colors](https://bcq-ui.brandcompete.com/content/colors/), e.g. `'red'` |
| `icon-trend-flat` | String |  | 'minus-box' | Trend flat [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `icon-trend-flat-color` | String |  | undefined | Trend flat icon color. One of the lightness modifier [colors](https://bcq-ui.brandcompete.com/content/colors/), e.g. `'orange'` |
| `icon-trend-up` | String |  | 'arrow-up-thick' | Trend up [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `icon-trend-up-color` | String |  | undefined | Trend up icon color. One of the lightness modifier [colors](https://bcq-ui.brandcompete.com/content/colors/), e.g. `'green'` |
| `icons-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `label` | String | yes | undefined | KPI label, e.g: `'Revenue'` |
| `label-divider` | Boolean |  | false | Render [divider](https://bcq-ui.brandcompete.com/ui/divider/) below the label |
| `label-divider-margin` | Array |  | [] | [Divider](https://bcq-ui.brandcompete.com/ui/divider/) margin. An array of CSS `margin` classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `label-font-size` | String |  | 'md' | Label font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `label-font-weight` | String |  | 'normal' | Label font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-weight treatments |
| `label-icon` | String |  | undefined | Optional `label` [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `label-truncate` | Boolean |  | true | Apply CSS `ellipsis` to the `label` |
| `locale` | String |  | 'en-US' | Default locale |
| `padding` | Array |  | ['p-1'] | An array of CSS `padding` classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `postfix` | String |  | undefined | Value postfix, e.g. `'%'` |
| `prefix` | String |  | undefined | Value prefix, e.g. `'$'` |
| `roundness` | String |  | 'md' | One of the roundness utility CSS classes |
| `tag` | String |  | 'div' | HTML tag or Vue component. If you set `'a'` or `'router-link'`, you need to provide `'href'` or `'to'` attributes |
| `to` | String |  | undefined | Route if `tag` is `'router-link'` |
| `trend` | Number |  | undefined | KPI trend |
| `trend-font-size` | String |  | 'xs' | `trend` font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `value` | Number \| String | yes | undefined | KPI value |
| `value-font-weight` | String |  | 'semibold' | `value` font weight. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-weight treatments |
| `value-font-size` | String |  | 'xl' | `value` font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `value-margin` | Array |  | ['my-1'] | `value` margin. An array of CSS `margin` classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |
| `x-align` | String |  | 'left' | Horizontal alignment, one of `left`, `center`, `right` or `justify` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col v-for="kpi in kpis" :key="kpi.label" :span="12" :sm="6" :lg="3" :class="['p-1']">
        <bc-kpi
          :label="kpi.label"
          :label-icon="kpi.icon"
          :value="kpi.value"
          :prefix="kpi.prefix"
          :postfix="kpi.postfix"
          :decimals="kpi.decimals"
          :trend="kpi.trend"
          :comparison-label="kpi.comparisonLabel"
          :color="kpi.color"
          icon-trend-up-color="green"
          icon-trend-down-color="red"
          icon-trend-flat-color="orange"
          variant="soft" />
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      kpis: [
        { label: 'Revenue', icon: 'cash-multiple', value: 24500, prefix: '$', decimals: 0, trend: 12.4, comparisonLabel: 'vs. last month', color: 'primary' },
        { label: 'Conversion Rate', icon: 'chart-box-outline', value: 3.82, postfix: '%', decimals: 2, trend: 0, comparisonLabel: 'vs. last week', color: 'secondary' },
        { label: 'Active Users', icon: 'account-multiple', value: 18234, decimals: 0, trend: 4.1, comparisonLabel: 'vs. yesterday', color: 'success' },
        { label: 'Avg Response Time', icon: 'clock-fast', value: 312, postfix: 'ms', decimals: 0, trend: -18, comparisonLabel: 'vs. last deploy', color: 'info' }
      ]
    }
  }
}
</script>
```
