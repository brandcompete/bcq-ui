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
    <!-- the same sizes for every column: cols on the grid, a column's own props win -->
    <bc-grid :cols="{ xs: 12, sm: 6, lg: 3 }" :gutter="1" :class="['mb-4']">
      <bc-grid-col v-for="n in 3" :key="n">
        <bc-container :class="cellCssClasses">cols</bc-container>
      </bc-grid-col>
      <bc-grid-col :lg="2">
        <bc-container :class="cellCssClasses">cols, own lg 2</bc-container>
      </bc-grid-col>
    </bc-grid>
    <!-- first on phones, last from md up; an offset from lg up; a column hidden on phones -->
    <bc-grid :class="['mb-4']">
      <bc-grid-col :xs="12" :sm="4" :order="{ xs: 'first', md: 'last' }" :class="['p-1']">
        <bc-container :class="cellCssClasses">order</bc-container>
      </bc-grid-col>
      <bc-grid-col :xs="12" :sm="4" :lg="3" :offset="{ lg: 1 }" :class="['p-1']">
        <bc-container :class="cellCssClasses">offset from lg</bc-container>
      </bc-grid-col>
      <bc-grid-col :sm="4" hide-on="xs" :class="['p-1']">
        <bc-container :class="cellCssClasses">not on phones</bc-container>
      </bc-grid-col>
    </bc-grid>
    <!-- as wide as its content, next to a flexible column -->
    <bc-grid :class="['mb-4']">
      <bc-grid-col span="auto" :class="['p-1']">
        <bc-container :class="cellCssClasses">span auto</bc-container>
      </bc-grid-col>
      <bc-grid-col :class="['p-1']">
        <bc-container :class="cellCssClasses">fills the rest</bc-container>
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
