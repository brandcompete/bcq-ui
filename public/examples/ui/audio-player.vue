<template>
  <bc-container :class="['p-4']">
    <bc-audio-player
      v-model:current-track="current"
      v-model:playing="playing"
      v-model:volume="volume"
      :tracks="tracks"
      :skip-back="15"
      :skip-forward="15"
      playlist-height="240px"
      @ended="log = `Finished: ${$event.track.title}`"
      @error="log = `Could not play: ${$event.track.title}`" />
    <p :class="['opacity-70', 'mt-3']">Track {{ current + 1 }} · {{ playing ? 'playing' : 'paused' }} · volume {{ volume }}% · {{ log }}</p>
    <bc-btn variant="soft" :class="['mr-2']" @click="playing = !playing">{{ playing ? 'Pause' : 'Play' }} from outside</bc-btn>
    <bc-btn variant="soft" @click="current = 2">Jump to track 3</bc-btn>
  </bc-container>
</template>
<script>
// self-hosted files: here the docs site's demo clips (public domain recordings from Musopen)
const base = 'https://bcq-ui.brandcompete.com'

export default {
  name: 'PageExample',
  data () {
    return {
      current: 0,
      playing: false,
      volume: 80,
      log: '',
      tracks: [{
        src: `${base}/audio/goldberg-aria.m4a`,
        title: 'Aria',
        artist: 'Shelley Katz',
        album: 'Goldberg Variations, BWV 988',
        art: `${base}/images/audio/goldberg.svg`
      }, {
        src: `${base}/audio/scriabin-prelude-op-67-1.m4a`,
        title: 'Prelude, Op. 67 No. 1',
        artist: 'Alexander Scriabin',
        art: `${base}/images/audio/scriabin.svg`
      }, {
        src: `${base}/audio/albinoni-oboe-concerto-op-9-2.m4a`,
        title: 'Oboe Concerto in D minor, Op. 9 No. 2 (excerpts)',
        artist: 'Tomaso Albinoni',
        art: `${base}/images/audio/albinoni.svg`,
        chapters: [
          { time: 0, title: 'I. Allegro' },
          { time: 50, title: 'II. Adagio' },
          { time: 100, title: 'III. Allegro' }
        ]
      }]
    }
  }
}
</script>
