<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-column', 'align-items-center', 'gap-6', 'py-4']">
      <bc-card v-for="position in positions" :key="position" v-tooltip="{ position, text: `Tooltip on the ${position}` }" tabindex="0" elevation="none" :class="['p-3', 'text-center']" :style="{ width: '160px' }">
        {{ position }}
      </bc-card>
    </bc-container>
    <p :class="['mt-4', 'text-center']">
      <!-- a string shows the tooltip on top -->
      Hover or focus the cards, or
      <span v-tooltip="'Becquerel UI components for Vue 3'" tabindex="0" :class="['underline']">this text</span>.
    </p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      positions: ['top', 'right', 'bottom', 'left']
    }
  }
}
</script>
