<template>
  <bc-container :class="['p-4']">
    <!-- renderless: generates .bg-brand-*, .text-brand-* and .border-brand-* classes from the hex value -->
    <bc-brand-color name="brand" :hex="hex" />
    <bc-container display="flex" :class="['align-items-center', 'gap-2', 'mb-4']">
      <bc-color-picker v-model:value="hex" />
      <bc-btn v-for="preset in presets" :key="preset.hex" size="sm" variant="ghost" @click="hex = preset.hex">{{ preset.name }}</bc-btn>
    </bc-container>
    <bc-container display="flex" :class="['flex-wrap', 'gap-1', 'mb-4']">
      <bc-container v-for="swatch in swatches" :key="swatch" :class="[`bg-brand-${swatch}`, 'p-2', 'text-xs', 'text-center', 'border-round-sm']" :style="{ width: '56px' }">
        <span :class="[swatch <= 400 ? 'text-black' : 'text-white']">{{ swatch }}</span>
      </bc-container>
    </bc-container>
    <!-- the classes work like any other color class -->
    <bc-container :class="['p-4', 'bg-brand-50', 'border-left-3', 'border-solid', 'border-brand', 'border-round-sm']">
      <p :class="['text-brand-700', 'font-semibold', 'mb-1']">Spring sale</p>
      <p :class="['text-brand-900', 'text-sm']">Save 20% on all annual plans until the end of the month.</p>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      hex: '#42d392',
      presets: [
        { name: 'Mint', hex: '#42d392' },
        { name: 'Ocean', hex: '#2f6fdf' },
        { name: 'Sunset', hex: '#ff6b2c' },
        { name: 'Berry', hex: '#b0306f' }
      ],
      swatches: [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
    }
  }
}
</script>
