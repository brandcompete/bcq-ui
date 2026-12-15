# Blur (`v-blur`)

Docs: https://bcq-ui.brandcompete.com/directives/blur/

A lightweight [directive](https://bcq-ui.brandcompete.com/directives/) that partially hides UI elements by applying a configurable blur effect and adjustable opacity. It allows developers to visually obscure content while keeping layout and interaction intact, making it ideal for preview states, restricted content, or progressive disclosure. Both blur intensity and transparency can be fine-tuned to achieve the desired level of concealment.

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-switcher v-model:checked="locked" label="Premium content locked" :class="['mb-4']" />
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <!-- without a value: blurred with the defaults (5px, opacity 0.5) -->
        <bc-card v-blur elevation="none">
          <bc-card-title>Always blurred</bc-card-title>
          <bc-card-text>Spoiler: the butler did it, in the library, with the candlestick.</bc-card-text>
        </bc-card>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-card v-blur="{ blurred: locked, blur: 3, opacity: 0.7 }" elevation="none">
          <bc-card-title>Market report Q3</bc-card-title>
          <bc-card-text>Revenue grew by 12% while costs stayed flat, driven by subscriptions.</bc-card-text>
          <bc-card-actions>
            <bc-btn size="sm" color="success" variant="soft">Download PDF</bc-btn>
          </bc-card-actions>
        </bc-card>
      </bc-grid-col>
    </bc-grid>
    <p :class="['mt-2', 'opacity-70']">Blurred elements can't be selected or clicked.</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      locked: true
    }
  }
}
</script>
```
