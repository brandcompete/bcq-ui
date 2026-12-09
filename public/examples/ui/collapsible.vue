<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'gap-2', 'mb-4']">
      <bc-btn size="sm" variant="soft" icon-left="unfold-more-horizontal" @click="$emitter.emit('bc-collapsible:expand-all')">Expand all</bc-btn>
      <bc-btn size="sm" variant="soft" icon-left="unfold-less-horizontal" @click="$emitter.emit('bc-collapsible:collapse-all')">Collapse all</bc-btn>
    </bc-container>
    <bc-collapsible content-max-height="10rem">
      <bc-collapsible-item
        v-for="item in faq"
        :key="item.label"
        v-model:expanded="item.expanded"
        :icon="item.icon"
        :label="item.label"
        :sub-label="item.subLabel">
        {{ item.answer }}
        <template v-if="item.badge" v-slot:right>
          <bc-chip :dismissible="false" color="success" variant="soft" font-size="xs">{{ item.badge }}</bc-chip>
        </template>
      </bc-collapsible-item>
      <bc-collapsible-item icon="lock-outline" label="Enterprise plans" sub-label="Contact sales" disabled />
    </bc-collapsible>
    <p :class="['mt-4', 'opacity-70']">Open: {{ faq.filter(item => item.expanded).map(item => item.label).join(', ') || 'none' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      faq: [
        { label: 'Shipping', subLabel: 'Delivery times and costs', icon: 'truck-outline', expanded: true, answer: 'Orders placed before 2 pm ship the same day. Standard delivery takes 2-4 business days and is free above 50 EUR.' },
        { label: 'Returns', subLabel: '30-day return policy', icon: 'keyboard-return', expanded: false, badge: 'Free', answer: 'Return unused items within 30 days. Print the prepaid label from your account and drop the parcel at any post office.' },
        { label: 'Payment', subLabel: 'Cards, PayPal, invoice', icon: 'credit-card-outline', expanded: false, answer: 'We accept Visa, Mastercard, American Express, PayPal and, for registered business customers, payment by invoice within 14 days.' }
      ]
    }
  }
}
</script>
