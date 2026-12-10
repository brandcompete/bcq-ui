<template>
  <bc-container :class="['p-4']">
    <!-- each picker keeps the format of its v-model: hex, rgb(a), hsl(a), lab, lch, oklch or a named color -->
    <bc-container :class="['flex', 'flex-wrap', 'gap-4', 'mb-4']">
      <bc-color-picker v-model:value="brand" :swatches="swatches" />
      <bc-color-picker v-model:value="accent" icon="palette" icon-color="primary" roundness="full" size="40px" />
      <bc-color-picker v-model:value="text" :allow-format-change="false" :alpha="false" @change="changed = $event" />
      <bc-color-picker v-model:value="border" />
      <bc-color-picker value="#9e9e9e" disabled />
    </bc-container>
    <p :class="['mb-4', 'opacity-70']">Last change of the text color: {{ changed || '-' }}</p>
    <!-- live preview of the picked colors -->
    <bc-container :class="['p-4', 'border-round-md']" :style="{ background: brand, color: text, border: `4px solid ${border}` }">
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
      accent: 'hsl(38 92% 50%)',
      text: 'white',
      border: 'rgba(255, 255, 255, 0.4)',
      changed: null,
      swatches: ['#1e3a8a', '#0f766e', '#7c2d12', '#581c87', '#111827']
    }
  }
}
</script>
