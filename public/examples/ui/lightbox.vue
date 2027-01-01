<template>
  <bc-container :class="['p-4']">
    <bc-lightbox v-model:slide="slide" :items="photos" label="Guitars" loop downloadable>
      <template v-slot:activator="{ open }">
        <bc-auto-grid min-item-width="140px" :gap="2">
          <bc-btn v-for="(photo, index) in photos" :key="photo.src" aria-haspopup="dialog" @click="open(index)">{{ photo.caption }}</bc-btn>
        </bc-auto-grid>
      </template>
    </bc-lightbox>
    <p :class="['my-3']">Last shown: {{ photos[slide].caption }}</p>
  </bc-container>
</template>
<script>
const folder = 'https://cdn.jsdelivr.net/gh/brandcompete/bcq-ui@main/public/images/guitars'

export default {
  name: 'PageExample',
  data () {
    return {
      slide: 0,
      // thumbnail: a smaller file for the strip, if you have one
      photos: [
        { src: `${folder}/strandberg-boden-prog-7/image-01.jpg`, alt: 'Strandberg Boden Prog 7', caption: 'Strandberg Boden' },
        { src: `${folder}/aurellia-egotalker-iv/image-01.jpg`, alt: 'Aurellia Egotalker IV', caption: 'Egotalker IV' },
        { src: `${folder}/ibanez-s520wk/image-01.jpg`, alt: 'Ibanez S520WK', caption: 'Ibanez S520WK' }
      ]
    }
  }
}
</script>
