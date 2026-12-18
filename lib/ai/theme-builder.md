# Theme Builder (`theming`)

Docs: https://bcq-ui.brandcompete.com/api/theme-builder/

`createTheme()` turns a few base colors into the 18 CSS variables each color has in `variables.css` (solid, soft, outline and ghost, light and dark), computed in OKLCH so the steps look even, with every text color reaching WCAG AA contrast on its background. New names such as `brand` become custom colors that work in every `color` prop. Apply a theme at runtime with `applyTheme()` or `app.use(BcqUi, { theme })`, e.g. for white-label apps, or download it as `variables.css` and design tokens below.

## `theming`

### Methods

| Method | Returns | Description |
| --- | --- | --- |
| `createTheme(colors, options)` | Object | The 18 CSS variables of each color (solid, soft, outline and ghost backgrounds, texts and outlines, light and dark), e.g. `createTheme({ primary: '#3366ff', brand: '#ff6a00' })`. A color is any CSS color, or `{ light, dark }` for both themes' solid colors. Names other than the [built-in colors](https://bcq-ui.brandcompete.com/content/colors/) are custom colors (lowercase letters, digits, dashes) for `color="brand"`. Every text reaches `options.contrast` (4.5, WCAG AA) on its background; a solid color is used as given unless no text could, then moved as little as needed. `options.background`: `{ light, dark }`, the page backgrounds |
| `applyTheme(theme, target)` | Function | Sets a theme (or base colors) on `target`, by default the page's root element; custom colors' classes go into a `<style>`. Returns a function removing it all again. Popovers and dialogs render at the app's root, so a theme set on one element doesn't reach them |
| `themeToCss(theme, selector)` | String | The theme as CSS, `:root { ... }`, for your copy of `variables.css`, followed by the classes of the custom colors |
| `contrastRatio(a, b)` | Number | The WCAG contrast ratio of two CSS colors, 1 to 21 |
| `app.use(BcqUi, { theme })` | - | `theme`: base colors or a `createTheme()` result, applied to the page at startup (also an option of [BcqDefaults](https://bcq-ui.brandcompete.com/api/global-defaults/)) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-color-picker v-model:value="brand" label="Brand color" :class="['mb-4']" />
    <bc-container :class="['flex', 'flex-wrap', 'gap-2']">
      <bc-btn v-for="variant in variants" :key="variant" color="brand" :variant="variant">{{ variant }}</bc-btn>
    </bc-container>
  </bc-container>
</template>
<script>
import { applyTheme, createTheme } from '@martin.ivanov.brandcompete/bcq-ui'

export default {
  name: 'PageExample',
  data () {
    return {
      brand: '#ff6a00',
      variants: ['solid', 'soft', 'outline', 'ghost']
    }
  },
  watch: {
    brand () {
      this.apply()
    }
  },
  mounted () {
    this.apply()
  },
  beforeUnmount () {
    this.remove()
  },
  methods: {
    // a custom color, "brand": its variables and bg-brand-* classes
    apply () {
      if (this.remove) {
        this.remove()
      }
      this.remove = applyTheme(createTheme({ brand: this.brand }))
    }
  }
}
</script>
```
