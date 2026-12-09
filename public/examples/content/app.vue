<template>
  <bc-container :class="['p-4']">
    <!-- bc-app wraps the whole application once: $root is App.vue, whose dark data is bound to bc-app's dark prop -->
    <bc-switcher v-model:checked="$root.dark" label="Dark theme" :class="['mb-4']" />
    <bc-card :class="['mb-4']">
      <bc-card-text>
        <p :class="['font-semibold', 'mb-1']">Weekly report</p>
        <p :class="['text-sm', 'mb-2']">Background and text colors follow the theme set on bc-app.</p>
        <bc-btn size="sm" icon-left="download">Download PDF</bc-btn>
      </bc-card-text>
    </bc-card>
    <!-- bc-app also generates a palette class set per entry of its colors prop -->
    <p :class="['text-sm', 'mb-2']">Palette classes from bc-app's <code>colors</code>, e.g. <code>bg-teal-300</code>:</p>
    <bc-container v-for="color in colors" :key="color" display="flex" :class="['align-items-center', 'gap-1', 'mb-1']">
      <span :class="['text-sm']" :style="{ width: '64px' }">{{ color }}</span>
      <bc-container v-for="swatch in swatches" :key="swatch" :class="[`bg-${color}-${swatch}`, 'p-2', 'text-xs', 'text-center', 'border-round-sm', swatch <= 400 ? 'text-black' : 'text-white']" :style="{ width: '64px' }">{{ swatch }}</bc-container>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      colors: ['teal', 'indigo', 'amber', 'pink'],
      swatches: [100, 300, 500, 700, 900]
    }
  }
}
</script>
