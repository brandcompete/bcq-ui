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
