<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col v-for="chart in charts" :key="chart.label" :span="12" :md="6" :class="['p-1']">
        <bc-card>
          <bc-card-text>
            <!-- the hovered value, the last one otherwise -->
            <bc-container :class="['flex', 'justify-content-between', 'mb-2']">
              <span>{{ chart.hovered ? chart.hovered.label : chart.label }}</span>
              <span :class="['font-bold']">{{ chart.hovered ? chart.hovered.value : chart.series[chart.series.length - 1] }}</span>
            </bc-container>
            <bc-sparklines
              :series="chart.series"
              :point-labels="days"
              :color="chart.color"
              height="80px"
              markers="last"
              fill
              interactive
              :tooltip="false"
              @hover="chart.hovered = $event" />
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
      // the last 20 days
      days: Array.from({ length: 20 }, (value, index) => new Date(Date.now() - (19 - index) * 86400000).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })),
      charts: [
        { label: 'Visitors', color: 'success', series: [], hovered: null },
        { label: 'Orders', color: 'info', series: [], hovered: null },
        { label: 'CPU load (%)', color: 'caution', series: [], hovered: null },
        { label: 'Errors', color: 'danger', series: [], hovered: null }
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
