<template>
  <bc-container :class="['p-4']">
    <p :class="['mb-2', 'font-semibold']">Toppings</p>
    <bc-checkbox-group v-model:value="toppings" aria-label="Toppings" :items="toppingItems" :select-all="true" />
    <p :class="['my-3', 'text-sm', 'opacity-70']">Selected: {{ toppings.join(', ') || 'none' }}</p>
    <bc-divider :class="['my-4']" />
    <p :class="['mb-2', 'font-semibold']">Pick up to two sides</p>
    <bc-checkbox-group v-model:value="sides" aria-label="Sides" :items="['Fries', 'Salad', 'Rice', 'Bread']" :max="2" :vertical="false" />
    <p :class="['mt-3', 'text-sm', 'opacity-70']">Selected: {{ sides.join(', ') || 'none' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      toppings: ['olives'],
      sides: [],
      toppingItems: [
        { value: 'mushrooms', label: 'Mushrooms' },
        { value: 'olives', label: 'Olives' },
        { value: 'peppers', label: 'Peppers' },
        { value: 'pineapple', label: 'Pineapple (sold out)', disabled: true }
      ]
    }
  }
}
</script>
