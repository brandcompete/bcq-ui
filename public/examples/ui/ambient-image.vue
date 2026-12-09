<template>
  <bc-container :class="['p-4']">
    <bc-grid :class="['mb-4']">
      <bc-grid-col :span="12" :md="4" :class="['p-2']">
        <bc-slider v-model:value="opacity" label="Opacity" :min="0" :max="1" :step="0.1" />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="4" :class="['p-2']">
        <bc-slider v-model:value="spread" label="Spread" :min="0" :max="20" />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="4" :class="['p-2']">
        <bc-slider v-model:value="blur" label="Blur" :min="0" :max="20" />
      </bc-grid-col>
    </bc-grid>
    <!-- the glow behind each image is made from the image itself -->
    <bc-grid>
      <bc-grid-col v-for="photo in photos" :key="photo" :span="12" :md="4" :class="['p-4']">
        <bc-ambient-image :src="`https://picsum.photos/seed/${photo}/600/450`" :opacity="opacity" :spread="spread" :blur="blur" @load="loaded++" />
      </bc-grid-col>
    </bc-grid>
    <p :class="['text-sm', 'mt-2', 'opacity-70']">{{ loaded }} of {{ photos.length }} images loaded</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      opacity: 0.9,
      spread: 14,
      blur: 14,
      loaded: 0,
      photos: ['lake', 'desert', 'forest']
    }
  }
}
</script>
