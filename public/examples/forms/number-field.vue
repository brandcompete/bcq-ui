<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <!-- split buttons; holding one repeats, the arrow keys and PageUp/PageDown step too -->
        <bc-number-field v-model:value="quantity" label="Quantity" controls="split" x-align="center" :min="1" :max="99" />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <!-- formatted with Intl.NumberFormat; typed text is read in the same format -->
        <bc-number-field v-model:value="price" label="Unit price" :min="0" :step="0.5" :format-options="{ style: 'currency', currency: 'EUR' }" @change="onChange" />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <!-- percent: the value is a fraction (0.1 is 10 %) -->
        <bc-number-field v-model:value="discount" label="Discount" :min="0" :max="0.5" :step="0.05" :format-options="{ style: 'percent' }" />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <!-- a unit next to the number; the value stays a plain number -->
        <bc-number-field v-model:value="weight" label="Parcel weight" suffix="kg" :min="0.1" :max="30" :step="0.1" />
      </bc-grid-col>
    </bc-grid>
    <p :class="['mt-4']">Total: {{ total }}</p>
    <p :class="['opacity-70']">{{ status }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      quantity: 2,
      price: 19.5,
      discount: 0.1,
      weight: 1.2,
      status: 'Change a value'
    }
  },
  computed: {
    total () {
      const total = (this.quantity || 0) * (this.price || 0) * (1 - (this.discount || 0))
      return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR' }).format(total)
    }
  },
  methods: {
    // change: a final value (Enter, focus out, a step), not every keystroke
    onChange (value) {
      this.status = `Price changed to ${value}`
    }
  }
}
</script>
