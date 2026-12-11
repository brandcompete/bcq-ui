<bc-carousel
  ref="carousel"
  v-model:slide="Number"
  :arrows="Boolean"
  :autoplay="Boolean"
  color="String"
  :disabled="Boolean"
  :dots="Boolean"
  :dots-inside="Boolean"
  :duration="Number"
  elevation="String"
  :gap="Number"
  height="String"
  icon-provider="String"
  :inert="Boolean"
  :interval="Number"
  :labels="Object"
  :loop="Boolean"
  next-icon="String"
  pause-icon="String"
  :pause-on-hover="Boolean"
  play-icon="String"
  previous-icon="String"
  roundness="String"
  :slides-per-view="Number"
  :swipe="Boolean"
  transition="String">
  <bc-carousel-slide label="String">
    slide content
  </bc-carousel-slide>
  <bc-carousel-slide>
    slide content
  </bc-carousel-slide>
</bc-carousel>
