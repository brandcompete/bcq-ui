<template>
  <bc-autocomplete
    v-model:value="city"
    label="City"
    :min-chars="2"
    :load-items="loadCities"
    :item-text="item => item.name"
    @select="selected = $event"
    @error="error = $event" />
</template>
<script>
// Open-Meteo's free geocoding API: no key needed, allows requests from the browser
const CITIES_API = 'https://geocoding-api.open-meteo.com/v1/search'

export default {
  data () {
    return {
      city: '',
      selected: null,
      error: null
    }
  },
  methods: {
    // called after the debounce with the typed text; return the suggestions or a Promise of them.
    // the component shows the loading state meanwhile and ignores answers to older queries.
    // with axios: return this.axios.get(CITIES_API, { params: { name: query, count: 10 } }).then(response => response.data.results || [])
    loadCities (query) {
      return fetch(`${CITIES_API}?count=10&language=en&format=json&name=${encodeURIComponent(query)}`)
        .then(response => {
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`)
          }
          return response.json()
        })
        .then(data => data.results || [])
    }
  }
}
</script>
