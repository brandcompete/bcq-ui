<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col v-for="chart in charts" :key="chart.label" :span="12" :md="6" :class="['p-1']">
        <bc-card>
          <bc-card-text>
            <bc-container :class="['flex', 'justify-content-between', 'mb-2']">
              <span>{{ chart.label }}</span>
              <span :class="['font-bold']">{{ chart.series[chart.series.length - 1] }}</span>
            </bc-container>
            <bc-sparklines :series="chart.series" :color="chart.color" :stroke-width="0.5" height="80px" />
          </bc-card-text>
        </bc-card>
      </bc-grid-col>
    </bc-grid>
    <bc-btn size="sm" icon-left="chart-line-variant" :class="['mt-4']" @click="refresh">New data</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      charts: [
        { label: 'Visitors', color: '#42d392', series: [] },
        { label: 'Orders', color: '#60a5fa', series: [] },
        { label: 'CPU load (%)', color: '#fbbf24', series: [] },
        { label: 'Errors', color: '#e8255a', series: [] }
      ]
    }
  },
  mounted () {
    this.refresh()
  },
  methods: {
    refresh () {
      this.charts.forEach(chart => {
        chart.series = Array.from({ length: 20 }, () => Math.round(Math.random() * 100))
      })
    }
  }
}
</script>
