# Divider (`bc-divider`)

Docs: https://bcq-ui.brandcompete.com/ui/divider/

A thin horizontal line, with padding on either side. In the design language, this represents a divider. Dividers can be used in [lists](https://bcq-ui.brandcompete.com/ui/list/) or [cards](https://bcq-ui.brandcompete.com/ui/card/), and elsewhere to separate content.

## `<bc-divider>`

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-card elevation="none" :border-width="1">
      <bc-card-title>Order #10482</bc-card-title>
      <bc-divider />
      <bc-card-text>
        <bc-container v-for="line in lines" :key="line.name" :class="['flex', 'justify-content-between', 'py-1']">
          <span>{{ line.name }}</span>
          <span>{{ line.price }}</span>
        </bc-container>
        <!-- spacing comes from utility classes on the divider -->
        <bc-divider :class="['my-2']" />
        <bc-container :class="['flex', 'justify-content-between', 'font-semibold']">
          <span>Total</span>
          <span>94.70 EUR</span>
        </bc-container>
      </bc-card-text>
      <bc-divider />
      <bc-card-actions x-align="right">
        <bc-btn size="sm">Checkout</bc-btn>
      </bc-card-actions>
    </bc-card>
    <bc-divider :class="['my-6', 'opacity-50']" />
    <p :class="['text-sm', 'opacity-70']">Free shipping on orders above 50 EUR.</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      lines: [
        { name: 'Trail running shoes', price: '79.90 EUR' },
        { name: 'Merino socks (2 pairs)', price: '14.80 EUR' }
      ]
    }
  }
}
</script>
```
