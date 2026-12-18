<template>
  <!-- in your own app the options go to app.use(BcqUi, options) in main.js; here a second app shows them -->
  <bc-container :class="['p-4']">
    <div ref="preview" />
  </bc-container>
</template>
<script>
import { createApp, h } from 'vue'
import BcqUi, { BcBtn, BcDatePicker, BcNumberField, BcTextField } from '@martin.ivanov.brandcompete/bcq-ui'

// no tag below sets roundness, size or locale: they come from the app's defaults
const Form = {
  data () {
    return { name: '', date: '2026-12-24', amount: 1250.5 }
  },
  render () {
    return h('div', { class: ['flex', 'flex-column', 'gap-3'] }, [
      h(BcTextField, { label: 'Name', value: this.name, 'onUpdate:value': value => { this.name = value } }),
      h(BcDatePicker, { label: 'Start date', value: this.date, 'onUpdate:value': value => { this.date = value } }),
      h(BcNumberField, { label: 'Budget', value: this.amount, formatOptions: { style: 'currency', currency: 'EUR' }, 'onUpdate:value': value => { this.amount = value } }),
      h('div', [h(BcBtn, null, () => 'Save')])
    ])
  }
}

export default {
  name: 'PageExample',
  mounted () {
    this.app = createApp(Form)
    this.app.use(BcqUi, {
      locale: 'de-DE',
      defaults: {
        '*': { roundness: 'sm' },
        BcTextField: { size: 'md', clearable: true }
      }
    })
    this.app.mount(this.$refs.preview)
  },
  beforeUnmount () {
    this.app.unmount()
  }
}
</script>
