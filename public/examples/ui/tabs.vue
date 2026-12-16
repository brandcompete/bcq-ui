<template>
  <bc-container :class="['p-4']">
    <!-- swipeable: swipe the panels on a touch screen, they slide when the tab changes -->
    <bc-tabs v-model:default-tab="tab" swipeable :class="['mb-4']">
      <bc-tabs-panel v-for="panel in panels" :key="panel.label" :label="panel.label" :icon="panel.icon" :disabled="panel.disabled" :class="['p-2']">
        <p>{{ panel.text }}</p>
      </bc-tabs-panel>
    </bc-tabs>
    <p :class="['mb-4', 'opacity-70']">Selected tab: {{ panels[tab].label }}</p>
    <!-- the panels are read from a v-for list -->
    <bc-tabs color="info" size="xs" :uppercase="false" compact tab-panel-height="80px">
      <bc-tabs-panel v-for="panel in product" :key="panel.label" :label="panel.label" :class="['p-2']">
        <p>{{ panel.text }}</p>
      </bc-tabs-panel>
    </bc-tabs>
    <!-- many tabs: when they don't fit, the tab list scrolls between arrow buttons -->
    <bc-tabs v-model:default-tab="monthTab" compact :class="['mt-4']">
      <bc-tabs-panel v-for="month in months" :key="month" :label="month" :class="['p-2']">
        <p>Reports for {{ month }}</p>
      </bc-tabs-panel>
    </bc-tabs>
    <!-- vertical: the tabs as a column next to the panels, horizontal on phones -->
    <bc-tabs vertical :wrap-below="576" tabs-width="180px" compact :uppercase="false" font-weight="normal" :class="['mt-4']">
      <bc-tabs-panel v-for="panel in panels" :key="panel.label" :label="panel.label" :icon="panel.icon" :disabled="panel.disabled" :class="['px-4', 'py-2']">
        <p>{{ panel.text }}</p>
      </bc-tabs-panel>
    </bc-tabs>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      tab: 0,
      monthTab: 0,
      months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      panels: [
        { label: 'Profile', icon: 'account', text: 'Name, photo and contact details shown to your team.' },
        { label: 'Notifications', icon: 'bell', text: 'Choose which updates arrive by email and which in the app.' },
        { label: 'Security', icon: 'shield-lock', text: 'Password, two-factor authentication and active sessions.' },
        { label: 'Billing', icon: 'credit-card', text: 'Only account owners can change the billing details.', disabled: true }
      ],
      product: [
        { label: 'Description', text: 'Lightweight running shoe with a breathable mesh upper and a cushioned sole for long distances.' },
        { label: 'Size guide', text: 'Fits true to size. Between sizes, pick the larger one for trail runs.' },
        { label: 'Reviews (128)', text: '4.6 out of 5 stars. "Comfortable from the first run."' }
      ]
    }
  }
}
</script>
