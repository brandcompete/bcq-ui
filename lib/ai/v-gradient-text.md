# Gradient Text (`v-gradient-text`)

Docs: https://bcq-ui.brandcompete.com/directives/gradient-text/

A [directive](https://bcq-ui.brandcompete.com/directives/) for creating gradient texts by `tilt` (`0-360` degrees) and array of colors.

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-heading v-gradient-text="{ colors: ['#42d392', '#5f8bef'] }" font-size="5xl" font-weight="bold" :divider="false" :truncate="false">
      Build faster with Vue
    </bc-heading>
    <bc-heading v-gradient-text="{ tilt: 90, colors: ['#f59e0b', '#e02e2a', '#9250f7'] }" font-size="3xl" font-weight="bold" :divider="false" :truncate="false" :class="['mt-4']">
      Summer sale: up to 50% off
    </bc-heading>
    <p :class="['mt-4', 'text-xl']">
      Plain text with one
      <strong v-gradient-text="{ tilt: 135, colors: ['#4c85ff', '#42b883'] }">highlighted phrase</strong>
      in the middle.
    </p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample'
}
</script>
```
