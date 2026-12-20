<template>
  <bc-container :class="['p-4']">
    <bc-marquee :class="['mb-3']">
      <bc-chip v-for="item in technologies" :key="item" :dismissible="false" variant="soft">{{ item }}</bc-chip>
    </bc-marquee>
    <bc-marquee reverse :speed="60" gap="2rem" :class="['mb-4']">
      <span v-for="item in technologies" :key="item" :class="['text-lg', 'font-bold', 'opacity-70']">{{ item }}</span>
    </bc-marquee>
    <!-- vertical: the marquee needs a height -->
    <bc-marquee vertical :speed="20" :style="{ height: '160px', maxWidth: '320px' }">
      <bc-card v-for="item in technologies" :key="item" elevation="none" :border-width="1">
        <bc-card-text :padding="['p-2']">{{ item }}</bc-card-text>
      </bc-card>
    </bc-marquee>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      technologies: ['Vue 3', 'Vite', 'TypeScript', 'Pinia', 'Vue Router', 'Utility CSS', 'Dark theme', 'Accessibility']
    }
  }
}
</script>
