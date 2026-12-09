<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'align-items-center', 'gap-4', 'mb-4']">
      <bc-icon v-for="size in sizes" :key="size" name="rocket-launch-outline" :size="size" :title="`size ${size}`" />
    </bc-container>
    <!-- sized in em and colored with the text, so it follows the surrounding text -->
    <p :class="['text-lg', 'mb-4']">
      <bc-icon name="map-marker-outline" :size="1" /> Berlin, Germany
      <bc-icon name="weather-partly-cloudy" :size="1" :class="['ml-4']" /> 14 °C
    </p>
    <bc-container :class="['flex', 'flex-wrap', 'align-items-center', 'gap-4', 'mb-4']">
      <bc-icon :name="liked ? 'heart' : 'heart-outline'" :class="['cursor-pointer']" title="Like" @click="liked = !liked" />
      <span :class="['opacity-70']">{{ liked ? 'Liked' : 'Click the heart' }}</span>
      <bc-icon name="github" tag="a" href="https://github.com/vuejs/core" target="_blank" title="Vue on GitHub" />
      <bc-icon name="email-outline" tag="a" href="mailto:support@example.com" title="Email support" />
    </bc-container>
    <!-- any icon font with the same class pattern works: Bootstrap Icons use the 'bi' prefix -->
    <bc-container :class="['flex', 'flex-wrap', 'align-items-center', 'gap-4']">
      <bc-icon v-for="name in bootstrapIcons" :key="name" provider="bi" :name="name" />
    </bc-container>
  </bc-container>
</template>
<script>
const BOOTSTRAP_ICONS_CSS = 'https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css'

export default {
  name: 'PageExample',
  data () {
    return {
      liked: false,
      sizes: [1, 1.5, 2, 3],
      bootstrapIcons: ['alarm', 'bicycle', 'camera', 'cup-hot', 'globe2']
    }
  },
  mounted () {
    // mdi comes with bcq-ui; other icon fonts need their own stylesheet
    if (!document.querySelector(`link[href="${BOOTSTRAP_ICONS_CSS}"]`)) {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = BOOTSTRAP_ICONS_CSS
      document.head.appendChild(link)
    }
  }
}
</script>
