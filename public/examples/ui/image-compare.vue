<template>
  <bc-container :class="['p-4']">
    <bc-image-compare v-model:position="position" :before="`${photo}?grayscale`" :after="photo" before-alt="A lake in the mountains, black and white" after-alt="A lake in the mountains" :class="['mb-2']" @change="changed = $event" />
    <p :class="['text-sm', 'mb-4']">position: {{ position }}, last change: {{ changed }}</p>
    <!-- vertical, a filter on the before side (the slot), fixed proportions -->
    <bc-image-compare vertical aspect-ratio="16/9" color="info" :after="photo" after-alt="The photo in color" :labels="{ before: 'Black and white', after: 'Color' }" :style="{ maxWidth: '480px' }">
      <template v-slot:before>
        <img :src="photo" alt="The photo in black and white" draggable="false" :class="['bc-image-compare-image', 'block']" :style="{ filter: 'grayscale(1)' }" />
      </template>
    </bc-image-compare>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      // any image URL
      photo: 'https://picsum.photos/id/1018/1200/800',
      position: 50,
      changed: null
    }
  }
}
</script>
