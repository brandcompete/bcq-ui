<template>
  <!-- the scroll container: overscroll-behavior stops pulls from scrolling the page -->
  <div :style="{ height: '400px', overflowY: 'auto', overscrollBehaviorY: 'contain' }">
    <bc-pull-to-refresh ref="feed" v-model:refreshing="refreshing" @refresh="load">
      <p v-if="error">Could not load the feed ({{ error }}). Pull to try again.</p>
      <ul>
        <li v-for="quake in quakes" :key="quake.id">{{ quake.mag }} – {{ quake.place }}</li>
      </ul>
    </bc-pull-to-refresh>
  </div>
  <!-- keyboard and desktop users: the same refresh from a button -->
  <bc-btn :disabled="refreshing" @click="$refs.feed.trigger()">Refresh</bc-btn>
</template>
<script>
// the USGS live earthquake feed: free, no key, allows requests from the browser
const QUAKES_FEED = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson'

export default {
  data () {
    return {
      quakes: [],
      error: null,
      refreshing: false
    }
  },
  mounted () {
    // the first load through the component, so it shows the indicator too
    this.$refs.feed.trigger()
  },
  methods: {
    // done() ends the refresh, whether the request worked or not
    load (done) {
      fetch(QUAKES_FEED, { cache: 'no-store' })
        .then(response => {
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`)
          }
          return response.json()
        })
        .then(data => {
          this.quakes = data.features.map(feature => ({ id: feature.id, ...feature.properties }))
          this.error = null
        })
        .catch(error => {
          this.error = error.message
        })
        .then(done)
    }
  }
}
</script>
