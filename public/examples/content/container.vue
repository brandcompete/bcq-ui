<template>
  <bc-container :class="['p-4']">
    <!-- a plain div with the utility classes you pass -->
    <bc-container :class="['p-4', 'mb-4', 'bg-primary-soft', 'border-round-md']">
      Your order #10482 has been shipped and arrives on Friday.
    </bc-container>
    <!-- display sets one of the display utility classes -->
    <bc-container display="flex" :class="['gap-2', 'mb-4']">
      <bc-container v-for="step in steps" :key="step" :class="['p-2', 'bg-secondary-soft', 'border-round-sm', 'text-sm']">{{ step }}</bc-container>
    </bc-container>
    <!-- any HTML tag -->
    <bc-container tag="nav" :class="['mb-4']">
      <bc-container tag="a" display="inline-block" v-for="link in links" :key="link" href="#" :class="['mr-4', 'text-blue-400']">{{ link }}</bc-container>
    </bc-container>
    <!-- truncate cuts long text with an ellipsis -->
    <bc-container truncate :class="['p-2', 'border-1', 'border-solid', 'border-grey', 'border-round-sm']" :style="{ maxWidth: '320px' }">
      Release notes: faster search, a new export dialog, fixed time zones in reports and many smaller improvements
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      steps: ['Cart', 'Shipping', 'Payment', 'Review'],
      links: ['Orders', 'Invoices', 'Returns', 'Help']
    }
  }
}
</script>
