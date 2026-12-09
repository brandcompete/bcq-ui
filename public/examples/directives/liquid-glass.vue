<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['p-6', 'border-round-lg']" :style="{ background: `url('https://picsum.photos/seed/coast/1200/700') center/cover` }">
      <bc-grid>
        <bc-grid-col v-for="app in apps" :key="app.icon" :span="6" :md="3" :class="['p-3']">
          <!-- data-distortion: large (default), medium or small -->
          <bc-card v-liquid-glass :data-distortion="app.distortion" roundness="3xl" elevation="none">
            <bc-card-text v-aspect-ratio="'1/1'" :class="['flex', 'flex-column', 'align-items-center', 'justify-content-center']" :style="{ color: '#fff' }">
              <bc-icon :name="app.icon" :size="2.5" />
              <span :class="['mt-1', 'text-sm']">{{ app.name }}</span>
            </bc-card-text>
          </bc-card>
        </bc-grid-col>
      </bc-grid>
      <!-- the value is a style object, e.g. a lighter glass -->
      <bc-card v-liquid-glass="{ background: 'rgba(255, 255, 255, .25)' }" data-distortion="small" roundness="xl" elevation="none" :class="['mt-4', 'mx-3', 'overflow-hidden']">
        <bc-card-text :class="['p-3', 'text-center']" :style="{ color: '#fff' }">Now playing: Ocean Waves, 12:34</bc-card-text>
      </bc-card>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      apps: [
        { name: 'Mail', icon: 'email-outline', distortion: 'large' },
        { name: 'Photos', icon: 'image-multiple', distortion: 'large' },
        { name: 'Music', icon: 'music', distortion: 'medium' },
        { name: 'Weather', icon: 'weather-partly-cloudy', distortion: 'small' }
      ]
    }
  }
}
</script>
