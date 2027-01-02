# Tooltip (`v-tooltip`)

Docs: https://bcq-ui.brandcompete.com/directives/tooltip/

The "tooltip", "infotip" or "hint" is a common graphical user interface element. It is used in conjunction with a [cursor](https://bcq-ui.brandcompete.com/content/utility-css-classes/), usually a pointer. In Becquerel, `v-tooltip` is a [directive](https://bcq-ui.brandcompete.com/directives/), expecting an object, containing optional (default is `top`) position (`'top'`, `'right'`, `'bottom'` or `'left'`) and `text` of the tooltip. Hover the [cards](https://bcq-ui.brandcompete.com/ui/card/) on the demo below to see it in action.

In case you are a looking for a more complex and rich-text solution, check our [tooltip](https://bcq-ui.brandcompete.com/ui/tooltip/) component.

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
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
```
