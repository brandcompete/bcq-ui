<template>
  <bc-container :class="['p-4']">
    <bc-video-player
      v-model:playing="playing"
      :src="`${base}/video/big-buck-bunny.mp4`"
      :poster="`${base}/images/video/big-buck-bunny.jpg`"
      :chapters="chapters"
      title="Big Buck Bunny"
      overlay="Viewer discretion is advised"
      @ended="log = 'The end'"
      @error="log = 'The video could not be played'" />
    <p :class="['opacity-70', 'mt-3']">{{ playing ? 'Playing' : 'Paused' }} · {{ log }}</p>
    <bc-btn variant="soft" @click="playing = !playing">{{ playing ? 'Pause' : 'Play' }} from outside</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      // self-hosted files: here the docs site's demo clip (Big Buck Bunny, CC BY 3.0, Blender Foundation)
      base: 'https://bcq-ui.brandcompete.com',
      playing: false,
      log: '',
      chapters: [
        { time: 0, title: 'Morning in the meadow' },
        { time: 20, title: 'The burrow' },
        { time: 56, title: 'Flowers' },
        { time: 70, title: 'A butterfly' },
        { time: 78, title: 'The apple' },
        { time: 110, title: 'Three rodents' }
      ]
    }
  }
}
</script>
