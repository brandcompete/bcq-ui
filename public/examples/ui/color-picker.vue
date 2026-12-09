<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-4', 'mb-4']">
      <bc-color-picker v-model:value="brand" />
      <bc-color-picker v-model:value="accent" icon="palette" icon-color="primary" roundness="full" size="40px" />
      <bc-color-picker v-model:value="text" label-font-weight="semibold" elevation="none" />
      <bc-color-picker value="#9e9e9e" disabled />
    </bc-container>
    <!-- live preview of the picked colors -->
    <bc-container :class="['p-4', 'border-round-md']" :style="{ background: brand, color: text }">
      <p :class="['text-lg', 'font-semibold', 'mb-2']">Spring sale</p>
      <p :class="['mb-4']">Up to 30% off on all running shoes until Sunday.</p>
      <span :class="['inline-block', 'px-3', 'py-1', 'border-round-full']" :style="{ background: accent }">Shop now</span>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      brand: '#1e3a8a',
      accent: '#f59e0b',
      text: '#ffffff'
    }
  }
}
</script>
