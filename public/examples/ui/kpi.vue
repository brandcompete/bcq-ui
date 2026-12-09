<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col v-for="kpi in kpis" :key="kpi.label" :span="12" :sm="6" :lg="3" :class="['p-1']">
        <bc-kpi
          :label="kpi.label"
          :label-icon="kpi.icon"
          :value="kpi.value"
          :prefix="kpi.prefix"
          :postfix="kpi.postfix"
          :decimals="kpi.decimals"
          :trend="kpi.trend"
          :comparison-label="kpi.comparisonLabel"
          :color="kpi.color"
          icon-trend-up-color="green"
          icon-trend-down-color="red"
          icon-trend-flat-color="orange"
          variant="soft" />
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      kpis: [
        { label: 'Revenue', icon: 'cash-multiple', value: 24500, prefix: '$', decimals: 0, trend: 12.4, comparisonLabel: 'vs. last month', color: 'primary' },
        { label: 'Conversion Rate', icon: 'chart-box-outline', value: 3.82, postfix: '%', decimals: 2, trend: 0, comparisonLabel: 'vs. last week', color: 'secondary' },
        { label: 'Active Users', icon: 'account-multiple', value: 18234, decimals: 0, trend: 4.1, comparisonLabel: 'vs. yesterday', color: 'success' },
        { label: 'Avg Response Time', icon: 'clock-fast', value: 312, postfix: 'ms', decimals: 0, trend: -18, comparisonLabel: 'vs. last deploy', color: 'info' }
      ]
    }
  }
}
</script>
