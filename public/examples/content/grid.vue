<template>
  <bc-container :class="['p-4']">
    <!-- equal columns: bc-grid-col without span shares the row -->
    <bc-grid :class="['mb-4']">
      <bc-grid-col v-for="plan in plans" :key="plan" :class="['p-1']">
        <bc-container :class="cellCssClasses">{{ plan }}</bc-container>
      </bc-grid-col>
    </bc-grid>
    <!-- spans out of 12 and an offset -->
    <bc-grid :class="['mb-4']">
      <bc-grid-col :span="8" :class="['p-1']">
        <bc-container :class="cellCssClasses">span 8</bc-container>
      </bc-grid-col>
      <bc-grid-col :span="4" :class="['p-1']">
        <bc-container :class="cellCssClasses">span 4</bc-container>
      </bc-grid-col>
      <bc-grid-col :span="6" :offset="3" :class="['p-1']">
        <bc-container :class="cellCssClasses">span 6, offset 3</bc-container>
      </bc-grid-col>
    </bc-grid>
    <!-- responsive: 1 column on phones, 2 on tablets, 4 on desktops -->
    <bc-grid :class="['mb-4']">
      <bc-grid-col v-for="n in 4" :key="n" :xs="12" :md="6" :lg="3" :class="['p-1']">
        <bc-container :class="cellCssClasses">xs 12 / md 6 / lg 3</bc-container>
      </bc-grid-col>
    </bc-grid>
    <!-- a fixed-width column next to a flexible one -->
    <bc-grid>
      <bc-grid-col fixed width="180px" :class="['p-1']">
        <bc-container :class="cellCssClasses">fixed 180px</bc-container>
      </bc-grid-col>
      <bc-grid-col :class="['p-1']">
        <bc-container :class="cellCssClasses">fills the rest</bc-container>
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      plans: ['Free', 'Starter', 'Team', 'Enterprise'],
      cellCssClasses: ['p-2', 'text-sm', 'text-center', 'truncate', 'bg-primary-soft', 'border-round-sm']
    }
  }
}
</script>
