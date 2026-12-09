<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col v-for="image in images" :key="image" :span="12" :sm="6" :md="4" :class="['p-1']">
        <bc-lazy-image :src="image" :title="image" aspect-ratio="4/3" @load="onLoad" @error="onError" />
      </bc-grid-col>
    </bc-grid>
    <p :class="['mt-2', 'opacity-70']">Loaded: {{ loaded }}, failed: {{ failed }} (each image loads when it scrolls into view)</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    const seeds = ['mountain', 'harbor', 'forest', 'desert', 'glacier', 'canyon', 'meadow', 'island']
    return {
      loaded: 0,
      failed: 0,
      // the last one doesn't exist and shows the error icon
      images: seeds.map(seed => `https://picsum.photos/seed/${seed}/800/600`).concat(['https://picsum.photos/missing-image.jpg'])
    }
  },
  methods: {
    onLoad () {
      this.loaded++
    },
    onError () {
      this.failed++
    }
  }
}
</script>
