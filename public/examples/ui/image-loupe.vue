<template>
  <bc-container :class="['p-4']">
    <!-- zoom-src: a larger file of the same image, if you have one -->
    <bc-image-loupe v-model:zoom="zoom" :src="photo" alt="Aurellia Egotalker IV guitar" wheel roundness="md" :style="{ maxWidth: '560px' }" />
    <p :class="['my-3']">Zoom: {{ zoom }} (turn the mouse wheel over the image)</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      zoom: 2.5,
      photo: 'https://cdn.jsdelivr.net/gh/brandcompete/bcq-ui@main/public/images/guitars/aurellia-egotalker-iv/image-01.jpg'
    }
  }
}
</script>
