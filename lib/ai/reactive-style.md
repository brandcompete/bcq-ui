# Reactive Style (`bc-reactive-style`)

Docs: https://bcq-ui.brandcompete.com/content/reactive-style/

Our `reactive-style` component is an enhanced `style` tag that can be used directly in Vue templates allowing any rule, property or value to be reactive and respond to `data`, `prop` or `v-model` changes. Internally, `reactive-style` is being used in our [brand-color](https://bcq-ui.brandcompete.com/content/brand-color/) component.

## `<bc-reactive-style>`

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- a <style> tag whose rules follow the component's data -->
    <bc-reactive-style>
    .profile-card
    {
      border-radius: {{ radius }}px;
      padding: {{ spacing }}px;
      box-shadow: 0 {{ radius / 2 }}px {{ radius }}px rgba(0, 0, 0, .25);
    }

    .profile-card-name
    {
      font-size: {{ fontSize }}px;
    }
    </bc-reactive-style>
    <bc-grid :class="['mb-4']">
      <bc-grid-col :span="12" :md="4" :class="['p-2']">
        <bc-slider v-model:value="radius" label="Corner radius" :min="0" :max="40" />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="4" :class="['p-2']">
        <bc-slider v-model:value="spacing" label="Padding" :min="8" :max="48" />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="4" :class="['p-2']">
        <bc-slider v-model:value="fontSize" label="Name size" :min="14" :max="32" />
      </bc-grid-col>
    </bc-grid>
    <bc-container :class="['profile-card', 'bg-primary-soft']" :style="{ maxWidth: '360px' }">
      <p :class="['profile-card-name', 'font-bold', 'mb-1']">Jane Cooper</p>
      <p :class="['text-sm']">Product designer, Berlin</p>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      radius: 12,
      spacing: 24,
      fontSize: 20
    }
  }
}
</script>
```
