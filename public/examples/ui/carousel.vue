<template>
  <bc-container :class="['p-4']">
    <bc-carousel ref="carousel" v-model:slide="slide" height="320px" dots-inside loop autoplay :interval="4000" elevation="sm">
      <bc-carousel-slide v-for="photo in photos" :key="photo">
        <img :src="`https://picsum.photos/seed/${photo}/960/540`" :alt="`Photo ${photo}`" :class="['block', 'w-full', 'h-full']" style="object-fit: cover" />
      </bc-carousel-slide>
    </bc-carousel>
    <bc-container :class="['mt-2', 'text-sm']">
      slide: {{ slide }}
      <bc-btn size="sm" :class="['ml-2']" @click="$refs.carousel.goTo(0)">First</bc-btn>
    </bc-container>
    <bc-heading tag="h3" font-size="md" :divider="false" :margin="['mt-5', 'mb-2']">Three slides per view</bc-heading>
    <bc-carousel :slides-per-view="3" :gap="12" :dots="false">
      <bc-carousel-slide v-for="(photo, index) in photos" :key="photo">
        <bc-card :class="['h-full']">
          <img :src="`https://picsum.photos/seed/${photo}/480/320`" :alt="`Photo ${photo}`" :class="['block', 'w-full']" />
          <bc-card-text>Card {{ index + 1 }}</bc-card-text>
        </bc-card>
      </bc-carousel-slide>
    </bc-carousel>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      slide: 0,
      photos: ['lake', 'forest', 'city', 'desert', 'coast', 'mountain']
    }
  }
}
</script>
