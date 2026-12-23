# SVG Map (`bc-svg-map`)

Docs: https://bcq-ui.brandcompete.com/ui/svg-map/

An interactive SVG map of countries, states or regions, with selection, zoom and values. The library ships no map data: pass any map in the format of the [svg-maps](https://github.com/VictorCazanave/svg-maps) packages (world, USA, Canada, Germany and more), installed in your app or imported straight from a CDN only when the map is shown. Locations can be selected one or several at a time, colored on a scale from your `values` with a legend, and read by screen readers. The colors follow the light and dark theme. The svg-maps data is licensed CC BY 4.0, so credit it with `attribution`.

## `<bc-svg-map>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `attribution` | String |  | undefined | Text in the bottom corner, for the credit the map data's license asks for (the svg-maps maps are CC BY 4.0); the `attribution` slot replaces it |
| `attribution-href` | String |  | undefined | Makes the `attribution` a link (opened in a new tab) |
| `bg-color` | String |  | undefined | Background of the map; a theme color or any CSS color. Without one a light or dark shade following the theme |
| `color` | String |  | primary | Theme color or any CSS color: the selected locations (without `selected-color`), the hover and the `values` scale |
| `disabled` | Boolean |  | false | No selecting, hovering or zooming |
| `fill-color` | String |  | undefined | Fill of the locations; a theme color or any CSS color. Without one a shade following the theme |
| `format` | Function |  | undefined | `(value, location) => text` for the values in the tooltip, the legend and for screen readers |
| `height` | String |  | undefined | CSS height of the map; without one the map's own aspect ratio |
| `hover-color` | String |  | undefined | Fill of the hovered location; without one a mix of `color` and the fill |
| `icon-provider` | String |  | mdi | Icon provider of the zoom buttons |
| `labels` | Object |  | {} | Built-in texts, for translations: `{ error, loading, map, resetZoom, zoomIn, zoomOut }` (`map`: the name of a map without a `label`) |
| `legend` | Boolean |  | false | Shows the `values` scale with its smallest and largest value below the map |
| `map` | Object\|Function |  | undefined | The map: `{ label, viewBox, locations: [{ id, name, path }] }`, the format of the [svg-maps](https://github.com/VictorCazanave/svg-maps) packages, or a function returning one or a Promise of one (a module's `default` export is used), called when the map is shown, e.g. `() => import('https://cdn.jsdelivr.net/npm/@svg-maps/world@2.0.0/index.js')`. The library ships no map data |
| `max-zoom` | Number |  | 8 | Largest zoom factor |
| `min-zoom` | Number |  | 1 | Smallest zoom factor (1: the whole map) |
| `roundness` | String |  | md | Roundness of the zoom buttons |
| `v-model:selected` | Array |  | [] | Ids of the selected locations |
| `selected-color` | String |  | undefined | Fill of the selected locations; without one `color` |
| `selection-mode` | String |  | single | `none`, `single` or `multiple` |
| `stroke-color` | String |  | undefined | Borders between the locations; without one the background's shade |
| `tooltip` | Boolean |  | true | Shows the location's name (and value) on hover and keyboard focus |
| `values` | Object |  | {} | `{ [location id]: number }`: the locations are drawn on a scale from the fill to `color` |
| `v-model:zoom` | Number |  | 1 | Zoom factor |
| `zoom-controls` | Boolean |  | true | Shows the zoom in, zoom out and reset buttons |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:selected` | Array | Emitted on updating the `v-model:selected` |
| `update:zoom` | Number | Emitted on updating the `v-model:zoom` |
| `error` | Any | The map function's Promise was rejected (e.g. the CDN couldn't be reached) |
| `load` | Object | The map is ready to show: the map object |
| `location-click` | Object | A location was clicked (or Enter/Space pressed on it): `{ location, value, formattedValue, selected, $event }` |
| `location-hover` | Object\|null | The pointer entered a location (`{ location, value, formattedValue, selected, $event }`) or left the map (`null`) |

### Slots

| Slot | Description |
| --- | --- |
| `attribution` | Content of the bottom corner, replacing `attribution` |
| `tooltip` | Content of the tooltip. Scope: `{ location, value, formattedValue, selected }` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `focusLocation(id)` | undefined | Moves the keyboard focus to a location |
| `resetZoom()` | undefined | Zooms out to the whole map |
| `zoomIn()` | undefined | Zooms in one step |
| `zoomOut()` | undefined | Zooms out one step |
| `zoomToLocation(id)` | undefined | Zooms in until the location fills the map (up to `max-zoom`) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-svg-map
      v-model:selected="selected"
      :map="loadWorld"
      selection-mode="multiple"
      color="info"
      :values="visitors"
      :format="value => `${value} visitors`"
      legend
      attribution="Map data: svg-maps by Victor Cazanave, CC BY 4.0"
      attribution-href="https://github.com/VictorCazanave/svg-maps" />
    <p :class="['text-sm', 'mt-2']">Selected: {{ selected.join(', ') || 'none' }}</p>
  </bc-container>
</template>
<script>
// the map comes straight from the published svg-maps package on a CDN, loaded only when it is shown; or install it
// (npm i @svg-maps/world) and pass the import: import world from '@svg-maps/world'
const WORLD = 'https://cdn.jsdelivr.net/npm/@svg-maps/world@2.0.0/index.js'

export default {
  name: 'PageExample',
  data () {
    return {
      selected: ['de'],
      visitors: {
        us: 9400,
        de: 6100,
        gb: 4300,
        fr: 3800,
        br: 2600,
        in: 2100,
        jp: 1700,
        au: 900
      }
    }
  },
  methods: {
    loadWorld () {
      return import(/* @vite-ignore */ WORLD)
    }
  }
}
</script>
```
