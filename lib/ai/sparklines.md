# Sparklines (`bc-sparklines`)

Docs: https://bcq-ui.brandcompete.com/ui/sparklines/

The sparklines [component](https://bcq-ui.brandcompete.com/ui/) draws a small, word-sized line chart of a series of numbers, for trends in stat cards, tables and dashboards; for pie, donut and bar charts with axes and a legend, use the [chart](https://bcq-ui.brandcompete.com/ui/chart/). The line keeps its thickness at any size, takes a theme or CSS color, and can have a fading fill, dots on chosen points and a fixed scale. With `interactive`, hovering, touching or the arrow keys show a point's value and label in a tooltip. Screen readers hear a summary, and it downloads as PNG, JPEG or SVG.

## `<bc-sparklines>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `color` | String |  | 'primary' | Line color: a theme color (`primary`, `success`, ...), which follows the light and dark theme, or any CSS [color](https://bcq-ui.brandcompete.com/content/colors/) value (hex, named, rgb(a), hsl(a), etc.) |
| `fill` | Boolean |  | false | Fills the area under the line with the color, fading out downwards |
| `fill-opacity` | Number |  | 0.3 | The opacity of the fill at the top |
| `format` | Function |  | undefined | `(value, index) => text` for the values in the tooltip and for screen readers, e.g. currencies or units |
| `height` | String |  | '128px' | Component height in any suitable CSS unit |
| `interactive` | Boolean |  | false | Hovering, touching or the arrow keys highlight the nearest point with a guide line, a dot and a tooltip with its value; adds the `hover` and `select` events |
| `labels` | Object |  | {} | Texts merged over `{ summary: '{count} values from {min} to {max}, the last one {last}', empty: 'No data', point: 'Value {index} of {count}: {value}', pointLabeled: '{label}: {value}', hint: 'Use the arrow keys to read the values' }`: `summary` names the chart for screen readers, `point`/`pointLabeled` are announced while the arrow keys move, `hint` describes the keys |
| `marker-size` | Number |  | 6 | The diameter of the marker dots in pixels |
| `markers` | String |  | 'none' | Dots on points: `none`, `last`, `minmax` (the lowest and highest value) or `all` |
| `max` | Number |  | undefined | The top of the scale; the highest value by default. Set `min` and `max` to compare several sparklines on the same scale |
| `min` | Number |  | undefined | The bottom of the scale; the lowest value by default |
| `point-labels` | Array |  | [] | A label per series entry, e.g. dates, shown in the tooltip and read by screen readers |
| `series` | Array |  | [] | Series array, e.g: `[53.45, 98.07, 36.16, 28.10, 58.11]` |
| `stroke-width` | Number |  | 2 | Line width in pixels, the same along the whole line |
| `tooltip` | Boolean |  | true | With `interactive`, shows the highlighted value in a tooltip; turn it off to show it elsewhere through the `hover` event |
| `width` | String |  | '100%' | Component width in any suitable CSS unit |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `hover` | Object | With `interactive`, emitted with `{ value, index, label }` when another point is highlighted or the highlighted one gets a new value, and with `null` when none is |
| `select` | Object | With `interactive`, emitted with `{ value, index, label }` when a point is clicked or chosen with Enter/Space |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `tooltip` | The tooltip's content, with `{ value, index, label }` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `download(fileName, format, scale, background)` | Promise | Saves the sparkline (line, fill and markers) as a file: `png` (the default), `jpeg` or `svg`, the images at `scale` times the size on the page (2); `background` a CSS color, transparent by default (jpeg: white, or black in the dark theme) |
| `toBlob(format, scale, background)` | Promise | The sparkline as a Blob, e.g. for an upload |
| `toDataURL(format, scale, background)` | Promise | The sparkline as a data URL |
| `toSVG(background)` | String | The sparkline as svg markup, its look inlined, so it shows the same outside the page |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col v-for="chart in charts" :key="chart.label" :span="12" :md="6" :class="['p-1']">
        <bc-card>
          <bc-card-text>
            <!-- the hovered value, the last one otherwise -->
            <bc-container :class="['flex', 'justify-content-between', 'mb-2']">
              <span>{{ chart.hovered ? chart.hovered.label : chart.label }}</span>
              <span :class="['font-bold']">{{ chart.hovered ? chart.hovered.value : chart.series[chart.series.length - 1] }}</span>
            </bc-container>
            <bc-sparklines
              :series="chart.series"
              :point-labels="days"
              :color="chart.color"
              height="80px"
              markers="last"
              fill
              interactive
              :tooltip="false"
              @hover="chart.hovered = $event" />
          </bc-card-text>
        </bc-card>
      </bc-grid-col>
    </bc-grid>
    <bc-btn size="sm" icon-left="chart-line-variant" :class="['mt-4']" @click="refresh">New data</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      // the last 20 days
      days: Array.from({ length: 20 }, (value, index) => new Date(Date.now() - (19 - index) * 86400000).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })),
      charts: [
        { label: 'Visitors', color: 'success', series: [], hovered: null },
        { label: 'Orders', color: 'info', series: [], hovered: null },
        { label: 'CPU load (%)', color: 'caution', series: [], hovered: null },
        { label: 'Errors', color: 'danger', series: [], hovered: null }
      ]
    }
  },
  mounted () {
    this.refresh()
  },
  methods: {
    refresh () {
      this.charts.forEach(chart => {
        chart.series = Array.from({ length: 20 }, () => Math.round(Math.random() * 100))
      })
    }
  }
}
</script>
```
