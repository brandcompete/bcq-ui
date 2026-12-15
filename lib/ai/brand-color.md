# Brand Color (`bc-brand-color`)

Docs: https://bcq-ui.brandcompete.com/content/brand-color/

A special renderless component that generates [color](https://bcq-ui.brandcompete.com/ui/color-picker/) schemes of 10 (or more) [colors](https://bcq-ui.brandcompete.com/content/colors/) with lightness modifiers from a provided `hex` and `swatches` props, that can be used to brand applications build with BCQ and give them unique custom or corporate look and feel. Internally, `brand-color` is using our [reactive-style](https://bcq-ui.brandcompete.com/content/reactive-style/) component.

## `<bc-brand-color>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `hex` | String | yes | undefined | The CSS hex color value that will be used to generate the brand palette |
| `name` | String | yes | undefined | The CSS class name that will be used for the generated class selectors |
| `swatches` | Object |  | { 50: 95, 100: 90, 200: 80, 300: 70, 400: 65, 600: 40, 700: 30, 800: 20, 900: 10, 950: 7.5, 1000: 5 } | Lightness presets. Check the [colors](https://bcq-ui.brandcompete.com/content/colors/) page for more info and insight |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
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
```
