<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <bc-card>
          <bc-card-text>
            <bc-container :class="['font-bold', 'mb-2']">Sales by region</bc-container>
            <bc-chart type="pie" :items="regions" :inner-radius="0.5" :labels="{ chart: 'Sales by region' }" height="240px" show-values three-d />
          </bc-card-text>
        </bc-card>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <bc-card>
          <bc-card-text>
            <!-- the hovered bar, or the total -->
            <bc-container :class="['flex', 'justify-content-between', 'mb-2']">
              <span :class="['font-bold']">Orders per weekday</span>
              <span>{{ hovered ? `${hovered.label}: ${hovered.value}` : `${total} in all` }}</span>
            </bc-container>
            <bc-chart ref="orders" :items="orders" :labels="{ chart: 'Orders per weekday' }" :show-legend="false" height="240px" vary-colors @hover="hovered = $event" />
          </bc-card-text>
        </bc-card>
      </bc-grid-col>
      <bc-grid-col :span="12" :class="['p-1']">
        <bc-card>
          <bc-card-text>
            <!-- series read their values from the item keys; the legend hides and shows them -->
            <bc-container :class="['font-bold', 'mb-2']">Visits per channel</bc-container>
            <bc-chart type="area" :items="visits" :series="channels" :labels="{ chart: 'Visits per channel' }" height="260px" value-title="Visits" stacked smooth toggle-legend />
          </bc-card-text>
        </bc-card>
      </bc-grid-col>
    </bc-grid>
    <bc-btn size="sm" icon-left="download" :class="['mt-4']" @click="$refs.orders.download('orders', 'png')">Download PNG</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      hovered: null,
      regions: [
        { label: 'Europe', value: 420 },
        { label: 'Americas', value: 310 },
        { label: 'Asia', value: 260 },
        { label: 'Africa', value: 90 },
        { label: 'Oceania', value: 45 }
      ],
      orders: [
        { label: 'Mon', value: 120 },
        { label: 'Tue', value: 98 },
        { label: 'Wed', value: 134 },
        { label: 'Thu', value: 112 },
        { label: 'Fri', value: 156 },
        { label: 'Sat', value: 88 },
        { label: 'Sun', value: 61 }
      ],
      channels: [
        { key: 'search', label: 'Search' },
        { key: 'social', label: 'Social' },
        { key: 'email', label: 'Email' }
      ],
      visits: [
        { label: 'Jan', search: 820, social: 410, email: 160 },
        { label: 'Feb', search: 760, social: 480, email: 150 },
        { label: 'Mar', search: 910, social: 530, email: 210 },
        { label: 'Apr', search: 980, social: 610, email: 190 },
        { label: 'May', search: 1040, social: 590, email: 240 },
        { label: 'Jun', search: 1120, social: 680, email: 260 }
      ]
    }
  },
  computed: {
    total () {
      return this.orders.reduce((sum, item) => sum + item.value, 0)
    }
  }
}
</script>
