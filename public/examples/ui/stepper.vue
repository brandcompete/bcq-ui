<template>
  <bc-container :class="['p-4']">
    <bc-stepper v-model:step="step" editable finish-label="Place order" @complete="placeOrder">
      <bc-stepper-step label="Cart" hint="2 items" icon="cart">
        <p :class="['mb-2']">Noise-cancelling headphones, Wireless charger</p>
      </bc-stepper-step>
      <bc-stepper-step label="Shipping" hint="Delivery address" icon="truck" :valid="address.length > 0">
        <bc-text-field v-model:value="address" label="Address (required to continue)" :class="['mb-2']" />
      </bc-stepper-step>
      <bc-stepper-step label="Payment" icon="credit-card" :before-leave="checkCard">
        <bc-checkbox v-model:checked="cardVerified" label="Card verified (checked after a short delay)" :class="['mb-2']" />
      </bc-stepper-step>
      <bc-stepper-step label="Review" icon="check-decagram" :complete="ordered">
        <p :class="['mb-2']">Shipping to: {{ address }}</p>
      </bc-stepper-step>
    </bc-stepper>
    <p :class="['mt-4', 'opacity-70']">Step: {{ step + 1 }} of 4{{ ordered ? ', order placed' : '' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      step: 0,
      address: '',
      cardVerified: false,
      ordered: false
    }
  },
  methods: {
    // before-leave may return a promise: the next button shows a spinner meanwhile
    checkCard () {
      return new Promise(resolve => {
        setTimeout(() => resolve(this.cardVerified), 800)
      })
    },
    placeOrder () {
      this.ordered = true
    }
  }
}
</script>
