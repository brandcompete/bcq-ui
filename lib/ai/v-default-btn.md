# Default Button (`v-default-btn`)

Docs: https://bcq-ui.brandcompete.com/directives/default-btn/

A useful [directive](https://bcq-ui.brandcompete.com/directives/) for focusing a button, so the "Enter" and "Space" keystrokes are handled automatically. Only one button can be focused on the page.

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-card elevation="md" :class="['p-4']">
      <bc-heading font-size="lg" :divider="false">Delete "Quarterly report.xlsx"?</bc-heading>
      <p :class="['my-3']">The file is moved to the trash. Press Enter or Space to confirm right away.</p>
      <bc-container :class="['flex', 'gap-2', 'justify-content-end']">
        <bc-btn variant="outline" @click="log('Cancelled')">Cancel</bc-btn>
        <!-- focused when mounted, so Enter and Space click it -->
        <bc-btn v-default-btn color="danger" icon-left="delete" @click="log('Deleted')">Delete</bc-btn>
      </bc-container>
    </bc-card>
    <p :class="['mt-3', 'opacity-70']">{{ message }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      message: 'Waiting for your choice...'
    }
  },
  methods: {
    log (action) {
      this.message = `${action} at ${new Date().toLocaleTimeString()}`
    }
  }
}
</script>
```
