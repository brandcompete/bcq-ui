# Scroll Lock (`v-scroll-lock`)

Docs: https://bcq-ui.brandcompete.com/directives/scroll-lock/

This [directive](https://bcq-ui.brandcompete.com/directives/) will help you prevent the `<body />` from scrolling when you have a modal opened. Our [dialog-box](https://bcq-ui.brandcompete.com/ui/dialog-box/) component is using the directive internally. The `overflow: hidden` is applied to the `<body />` element when the target HTMLElement or Vue component is `mounted` and removed on the `beforeUnmount` hook.

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-btn icon-left="cookie" @click="visible = true">Show cookie banner</bc-btn>
    <p v-for="paragraph in 12" :key="paragraph" :class="['mt-3', 'opacity-70']">
      Section {{ paragraph }}: scroll the page, then open the banner. While it is shown, the page can't scroll.
    </p>
    <!-- the body scroll is locked while this element exists; teleported to cover the whole app -->
    <teleport to=".bc-app" defer>
      <bc-container v-if="visible" v-scroll-lock :class="['fixed', 'top-0', 'right-0', 'bottom-0', 'left-0', 'flex', 'align-items-center', 'justify-content-center', 'p-4']" :style="{ background: 'rgba(0, 0, 0, .6)', zIndex: 1000 }">
        <bc-card elevation="lg" :class="['p-4']" :style="{ maxWidth: '420px' }">
          <bc-card-title>We use cookies</bc-card-title>
          <bc-card-text>Only the ones needed to keep you signed in and remember your settings.</bc-card-text>
          <bc-card-actions :class="['flex', 'gap-2', 'justify-content-end']">
            <bc-btn variant="outline" @click="visible = false">Decline</bc-btn>
            <bc-btn color="success" @click="visible = false">Accept</bc-btn>
          </bc-card-actions>
        </bc-card>
      </bc-container>
    </teleport>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      visible: false
    }
  }
}
</script>
```
