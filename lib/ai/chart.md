# Chart (`bc-chart`)

Docs: https://bcq-ui.brandcompete.com/ui/chart/

The chart [component](https://bcq-ui.brandcompete.com/ui/) draws bar, line, area, pie, donut and gauge charts as SVG, with no charting library; for a small trend line inside text or a stat card, use the [sparklines](https://bcq-ui.brandcompete.com/ui/sparklines/). Items carry their values under item keys, one per series, so bars can be grouped or stacked and lines can be stacked into areas, with axis titles. Bars and pies can be drawn in 3D, and the legend hides and shows items or series. Tooltips, keyboard navigation and screen reader names cover every bar, slice and point, and the chart downloads as PNG, JPEG or SVG with the page's fonts.

## `<bc-chart>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:hidden-items` | Array |  | [] | The indexes in `items` of the bars or slices left out; `toggle-legend` changes them |
| `v-model:hidden-series` | Array |  | [] | The indexes in `series` of the series left out; `toggle-legend` changes them |
| `animated` | Boolean |  | true | Bars grow from the zero line, pies turn in, lines are drawn from the left and gauges fill after mounting; never under reduced motion |
| `category-title` | String |  | undefined | Bars, lines and areas: a title along the category axis, e.g. `Month` |
| `colors` | Array |  | ['info', 'success', 'caution', 'danger', 'discovery', 'secondary'] | The palette: theme colors, which follow the light and dark theme, or CSS colors; when there are more items or series than colors it repeats lighter. Series take one each; bars and lines without series the first one unless `vary-colors` |
| `depth` | Number |  | 16 | With `three-d`: how deep the bars are, or how thick the pie is (px) |
| `format` | Function |  | undefined | `(value, item) => text` for the values, the value axis (`item` undefined), the tooltip and screen readers; Intl.NumberFormat in the `locale` by default |
| `height` | String |  | '320px' | The height of the plot in any CSS unit; the legend comes below it |
| `inner-radius` | Number |  | 0 | Pies: the hole of a donut chart as a share of the radius, 0 to 0.9 |
| `item-color` | String |  | 'color' | The item key of an item's own color (a theme or CSS color); bars and pies without `series` |
| `item-label` | String |  | 'label' | The item key of the label |
| `item-value` | String |  | 'value' | The item key of the value without `series` (with them every series names its own key); items without a number are left out, and pies also leave out zero and negative values |
| `items` | Array |  | [] | The data, one object per bar, slice or point, e.g. `[{ label: 'Jan', value: 42 }, { label: 'Feb', value: 38, color: 'danger' }]`; with `series` each holds a value per series under the series' keys, e.g. `{ label: 'Jan', y2025: 35, y2026: 42 }`; gauges show the first one |
| `labels` | Object |  | {} | Texts merged over `{ chart: 'Chart', empty: 'No data', legend: 'Legend', item: '{label}: {value}', itemPercent: '{label}: {value}, {percent}', itemSeries: '{series}, {label}: {value}', itemValues: '{label}: {values}', seriesValue: '{series} {value}', gauge: '{label}: {value} of {max}' }`: `chart` names the chart for screen readers (set it to its title), `legend` names the legend's buttons (with `toggle-legend`), the others name the bars, slices, points (`itemValues` lists a category's `seriesValue`s) and gauges |
| `locale` | String |  | undefined | The language of the numbers; the browser's by default |
| `max` | Number |  | undefined | The top of the value axis, e.g. 100 for percentages, rounded up from the highest value by default; gauges: the end of the range (100) |
| `min` | Number |  | undefined | The bottom of the value axis; bars and areas include zero by default, lines fit their values; gauges: the start of the range (0) |
| `orientation` | String |  | 'vertical' | Bars: `vertical` (columns) or `horizontal` |
| `series` | Array |  | [] | Bars, lines and areas: several values per item, `[{ key: 'y2025', label: '2025', color: 'info' }, ...]` (`key` the item key of the series' values, `label` and `color` optional) or just the keys, `['y2025', 'y2026']`; bars are grouped (or `stacked`), and the legend shows the series |
| `show-grid` | Boolean |  | true | Bars, lines and areas: grid lines at the value axis' steps, on the back wall in 3d |
| `show-legend` | Boolean |  | true | The legend below the plot, for pies, bars with `vary-colors` and charts with `series` |
| `show-points` | Boolean |  | true | Lines and areas: a dot on every point; the hovered category's always show |
| `show-values` | Boolean |  | false | Bars: the value at each bar's end (stacked: inside the segment, where it fits); pies: the share inside each slice (from 4%); lines without series: the value above each point |
| `smooth` | Boolean |  | false | Lines and areas: curves through the points instead of straight segments |
| `stacked` | Boolean |  | false | With `series`: the series' values on top of each other, bars as stacked segments, areas as layers |
| `three-d` | Boolean |  | false | Draws the bars as boxes and the pie as a tilted disc |
| `tilt` | Number |  | 55 | 3d pies: the viewing angle in degrees, 0 from straight above |
| `toggle-legend` | Boolean |  | false | The legend's entries become toggle buttons that hide and show their bars, slices or series (pies share out the shown ones); hidden ones stay in the legend, faded, and keep their colors |
| `tooltip` | Boolean |  | true | A tooltip with the label and value (all series' values on lines and areas) of the hovered or focused item; turn it off to show them elsewhere through the `hover` event; gauges have none |
| `type` | String |  | 'bar' | `bar`, `line`, `area`, `pie` or `gauge` (one value on a 240° arc from `min` to `max`) |
| `value-title` | String |  | undefined | Bars, lines and areas: a title along the value axis, e.g. `Revenue (k€)` |
| `vary-colors` | Boolean |  | false | Bars without `series`: a palette color per bar, with a legend (pies always vary them) |
| `width` | String |  | '100%' | Component width in any CSS unit |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `hover` | Object | Emitted with `{ item, index, label, value, percent, series, values }` (`series` the bar's series; lines and areas: `values`, every series' `{ series, value }` of the category) when another bar, slice or category is hovered or focused, and with `null` when none is |
| `select` | Object | Emitted with the same object when a bar, slice or category is clicked or chosen with Enter/Space |
| `update:hidden-items` | Array | Emitted on updating the `v-model:hidden-items` |
| `update:hidden-series` | Array | Emitted on updating the `v-model:hidden-series` |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `tooltip` | The tooltip's content, with `{ item, index, label, value, percent, series, values }` (`series` the bar's series; lines and areas: `values`, every series' `{ series, value }` of the category) |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `download(fileName, format, scale, background)` | Promise | Saves the chart with its legend as a file: `png` (the default), `jpeg` or `svg`, the images at `scale` times the size on the page (2); `background` a CSS color, transparent by default (jpeg: the theme's background); the page's web fonts are embedded, from stylesheets of the same origin |
| `toBlob(format, scale, background)` | Promise | The chart as a Blob, e.g. for an upload |
| `toDataURL(format, scale, background)` | Promise | The chart as a data URL |
| `toggleItem(index)` | undefined | Hides or shows the item at that index in `items`, as a legend click does |
| `toggleSeries(index)` | undefined | Hides or shows the series at that index in `series`, as a legend click does |
| `toSVG(background, css)` | String | The chart as svg markup, its look inlined, so it shows the same outside the page; `css` goes in its style element (web fonts are only embedded by the other methods, which are asynchronous) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <bc-card>
          <bc-card-text>
            <bc-container :class="['font-bold', 'mb-2']">Sales by region</bc-container>
            <bc-chart type="pie" :items="regions" :inner-radius="0.5" :labels="{ chart: 'Sales by region' }" height="240px" show-values three-d />
          </bc-card-text>
        </bc-card>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <bc-card>
          <bc-card-text>
            <!-- the hovered bar, or the total -->
            <bc-container :class="['flex', 'justify-content-between', 'mb-2']">
              <span :class="['font-bold']">Orders per weekday</span>
              <span>{{ hovered ? `${hovered.label}: ${hovered.value}` : `${total} in all` }}</span>
            </bc-container>
            <bc-chart ref="orders" :items="orders" :labels="{ chart: 'Orders per weekday' }" :show-legend="false" height="240px" vary-colors @hover="hovered = $event" />
          </bc-card-text>
        </bc-card>
      </bc-grid-col>
      <bc-grid-col :span="12" :class="['p-1']">
        <bc-card>
          <bc-card-text>
            <!-- series read their values from the item keys; the legend hides and shows them -->
            <bc-container :class="['font-bold', 'mb-2']">Visits per channel</bc-container>
            <bc-chart type="area" :items="visits" :series="channels" :labels="{ chart: 'Visits per channel' }" height="260px" value-title="Visits" stacked smooth toggle-legend />
          </bc-card-text>
        </bc-card>
      </bc-grid-col>
    </bc-grid>
    <bc-btn size="sm" icon-left="download" :class="['mt-4']" @click="$refs.orders.download('orders', 'png')">Download PNG</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      hovered: null,
      regions: [
        { label: 'Europe', value: 420 },
        { label: 'Americas', value: 310 },
        { label: 'Asia', value: 260 },
        { label: 'Africa', value: 90 },
        { label: 'Oceania', value: 45 }
      ],
      orders: [
        { label: 'Mon', value: 120 },
        { label: 'Tue', value: 98 },
        { label: 'Wed', value: 134 },
        { label: 'Thu', value: 112 },
        { label: 'Fri', value: 156 },
        { label: 'Sat', value: 88 },
        { label: 'Sun', value: 61 }
      ],
      channels: [
        { key: 'search', label: 'Search' },
        { key: 'social', label: 'Social' },
        { key: 'email', label: 'Email' }
      ],
      visits: [
        { label: 'Jan', search: 820, social: 410, email: 160 },
        { label: 'Feb', search: 760, social: 480, email: 150 },
        { label: 'Mar', search: 910, social: 530, email: 210 },
        { label: 'Apr', search: 980, social: 610, email: 190 },
        { label: 'May', search: 1040, social: 590, email: 240 },
        { label: 'Jun', search: 1120, social: 680, email: 260 }
      ]
    }
  },
  computed: {
    total () {
      return this.orders.reduce((sum, item) => sum + item.value, 0)
    }
  }
}
</script>
```
