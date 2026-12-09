<template>
  <bc-container :class="['p-4']">
    <!-- a toolbar: label left, actions right, all vertically centered -->
    <bc-container :class="['mb-4', 'p-2', 'bg-primary-soft', 'border-round-md']">
      <bc-table-layout y-align="middle">
        <bc-table-layout-row>
          <bc-table-layout-cell full-width :class="['pl-2', 'font-semibold']">3 files selected</bc-table-layout-cell>
          <bc-table-layout-cell :class="['pl-2']">
            <bc-btn size="sm" variant="ghost" icon-left="download">Download</bc-btn>
          </bc-table-layout-cell>
          <bc-table-layout-cell :class="['pl-2']">
            <bc-btn size="sm" color="danger" icon-left="delete">Delete</bc-btn>
          </bc-table-layout-cell>
        </bc-table-layout-row>
      </bc-table-layout>
    </bc-container>
    <!-- equal-cells: every column gets the same width -->
    <bc-table-layout equal-cells x-align="center" :class="['mb-4']">
      <bc-table-layout-row>
        <bc-table-layout-cell v-for="stat in stats" :key="stat.label" :class="['p-2']">
          <bc-container :class="['text-2xl', 'font-bold']">{{ stat.value }}</bc-container>
          <bc-container :class="['text-sm']">{{ stat.label }}</bc-container>
        </bc-table-layout-cell>
      </bc-table-layout-row>
    </bc-table-layout>
    <!-- per-cell alignment and widths -->
    <bc-table-layout height="120px" :class="['border-1', 'border-solid', 'border-grey']">
      <bc-table-layout-row>
        <bc-table-layout-cell width="30%" y-align="top" :class="['p-2', 'bg-secondary-soft']">top</bc-table-layout-cell>
        <bc-table-layout-cell y-align="middle" x-align="center" :class="['p-2']">middle, center</bc-table-layout-cell>
        <bc-table-layout-cell width="30%" y-align="baseline" x-align="right" :class="['p-2', 'bg-secondary-soft']">baseline, right</bc-table-layout-cell>
      </bc-table-layout-row>
    </bc-table-layout>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      stats: [
        { label: 'Visitors', value: '12.4k' },
        { label: 'Sign-ups', value: '842' },
        { label: 'Conversion', value: '6.8%' }
      ]
    }
  }
}
</script>
