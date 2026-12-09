<template>
  <bc-container :class="['p-4']">
    <h4 :class="['mb-2']">Shipping</h4>
    <bc-radio-group v-model:value="shipping" name="shipping" :class="['mb-4']">
      <bc-radio v-for="option in shippingOptions" :key="option.value" :value="option.value" :label="option.label" :disabled="option.disabled" />
    </bc-radio-group>
    <h4 :class="['mb-2']">Billing cycle</h4>
    <bc-radio-group v-model:value="cycle" name="cycle" :vertical="false" size="md" label-font-weight="semibold">
      <bc-radio value="monthly" label="Monthly" />
      <bc-radio value="yearly" label="Yearly (2 months free)" />
    </bc-radio-group>
    <p :class="['mt-4', 'opacity-70']">Shipping: {{ shipping }}, billed {{ cycle }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      shipping: 'standard',
      cycle: 'monthly',
      shippingOptions: [
        { value: 'standard', label: 'Standard (3-5 days, free)' },
        { value: 'express', label: 'Express (1-2 days, 9.90 EUR)' },
        { value: 'pickup', label: 'Pick up in store' },
        { value: 'same-day', label: 'Same day (not available in your area)', disabled: true }
      ]
    }
  }
}
</script>
