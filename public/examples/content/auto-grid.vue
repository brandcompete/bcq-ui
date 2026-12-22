<template>
  <bc-container :class="['p-4']">
    <!-- as many columns as fit, none narrower than 160px: resize the preview to see them change -->
    <bc-auto-grid min-item-width="160px" :class="['mb-4']">
      <bc-container v-for="photo in photos" :key="photo" :class="cellCssClasses">{{ photo }}</bc-container>
    </bc-auto-grid>
    <!-- at most 3 columns with a wider gap; fit stretches two items over the whole row -->
    <bc-auto-grid min-item-width="200px" :max-columns="3" :gap="3" fit>
      <bc-container v-for="plan in plans" :key="plan" :class="cellCssClasses">{{ plan }}</bc-container>
    </bc-auto-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      photos: ['Mountains', 'Sea', 'Forest', 'Desert', 'City', 'Lake', 'Canyon', 'Glacier'],
      plans: ['Monthly', 'Yearly'],
      cellCssClasses: ['p-4', 'text-sm', 'text-center', 'truncate', 'bg-primary-soft', 'border-round-sm']
    }
  }
}
</script>
