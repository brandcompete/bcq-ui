# App Component (`bc-app`)

Docs: https://bcq-ui.brandcompete.com/content/app/

The `app` component is required for all applications built with BCQ. It is the topmost mount point for our components and ensures that it propagates the default [theme](https://bcq-ui.brandcompete.com/content/theme/) to child components and much more. It should only be rendered within your application just once.

Make sure you also check the [layout](https://bcq-ui.brandcompete.com/content/layout/) component, [colors](https://bcq-ui.brandcompete.com/content/colors/) and [brand-color](https://bcq-ui.brandcompete.com/content/brand-color/) to learn how to create color palettes, which are consistent application-wide.

## `<bc-app>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `dark` | Boolean |  | true | Toggles between light and dark theme; read it anywhere with `this.$bcq.isDarkTheme()` (reactive in templates) |
| `colors` | Object |  | { 'red': '#f44336', 'pink': '#e91e63', 'purple': '#9c27b0', 'deep-purple': '#673ab7', 'indigo': '#3f51b5', 'blue': '#2196f3', 'light-blue': '#03a9f4', 'cyan': '#00bcd4', 'teal': '#009688', 'green': '#4caf50', 'light-green': '#8bc34a', 'lime': '#cddc39', 'yellow': '#ffeb3b', 'amber': '#ffc107', 'orange': '#ff9800', 'deep-orange': '#ff5722', 'brown': '#795548', 'blue-grey': '#607d8b', 'grey': '#9e9e9e' } | [Colors](https://bcq-ui.brandcompete.com/content/colors/) with modifiers |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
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
```
