<template>
  <bc-container :class="['p-4']">
    <bc-pricing-table v-model:period="period" :periods="periods" @select="onSelect">
      <bc-pricing-plan
        value="free"
        name="Free"
        description="For trying things out"
        :price="0"
        button-label="Start for free"
        :features="['1 project', 'Community support', { text: 'Custom domains', included: false }]" />
      <bc-pricing-plan
        value="pro"
        name="Pro"
        description="For growing teams"
        featured
        :price="{ monthly: 29, yearly: 278.4 }"
        :period-label="{ monthly: '/ month', yearly: '/ year' }"
        :price-note="{ monthly: 'billed monthly', yearly: 'billed yearly' }"
        :features="['Unlimited projects', 'Priority support', 'Custom domains']" />
      <bc-pricing-plan
        value="business"
        name="Business"
        description="For large organizations"
        price="Custom"
        button-label="Contact sales"
        :features="['Everything in Pro', 'Single sign-on (SSO)', 'Dedicated account manager']" />
    </bc-pricing-table>
    <bc-container :class="['mt-3', 'text-sm', 'text-center', 'opacity-70']">{{ message }}</bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      period: 'monthly',
      periods: [
        { value: 'monthly', label: 'Monthly' },
        { value: 'yearly', label: 'Yearly', badge: '-20%' }
      ],
      message: 'Pick a plan'
    }
  },
  methods: {
    onSelect ({ value, period }) {
      this.message = `Selected: ${value} (${period})`
    }
  }
}
</script>
