<template>
  <bc-container :class="['p-4']">
    <!-- this page is the main slot of the bc-layout in App.vue; in your app, put the header and sidebar content into that layout's slots -->
    <teleport to=".bc-layout-header > .bc-container" defer>
      <span :class="['font-semibold']">Acme Analytics</span>
    </teleport>
    <teleport to=".bc-layout-sidebar-left .bc-layout-sidebar-slot" defer>
      <bc-container v-for="item in menu" :key="item.label" display="flex" :class="['align-items-center', 'gap-2', 'p-2', 'text-sm']">
        <bc-icon :name="item.icon" />{{ item.label }}
      </bc-container>
    </teleport>
    <teleport to=".bc-layout-sidebar-right .bc-layout-sidebar-slot" defer>
      <p :class="['font-semibold', 'text-sm', 'mb-2']">Filters</p>
      <p :class="['text-sm']">Last 30 days, all regions</p>
    </teleport>
    <teleport to=".bc-layout-footer > .bc-container" defer>
      <span :class="['text-xs']">Data refreshed every 15 minutes</span>
    </teleport>
    <bc-heading font-size="lg" :margin="['mb-4']" :divider-margin="['mt-1']">Dashboard</bc-heading>
    <p :class="['text-sm', 'mb-4']">The arrows at the top of the sidebars collapse them; so do these buttons:</p>
    <bc-container display="flex" :class="['gap-2']">
      <bc-btn size="sm" variant="soft" icon-left="dock-left" @click="toggle('sidebarLeft')">Left sidebar: {{ isExpanded('sidebarLeft') ? 'expanded' : 'collapsed' }}</bc-btn>
      <bc-btn size="sm" variant="soft" icon-left="dock-right" @click="toggle('sidebarRight')">Right sidebar: {{ isExpanded('sidebarRight') ? 'expanded' : 'collapsed' }}</bc-btn>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      layout: null,
      menu: [
        { label: 'Overview', icon: 'view-dashboard' },
        { label: 'Reports', icon: 'chart-line' },
        { label: 'Customers', icon: 'account-group' },
        { label: 'Settings', icon: 'cog' }
      ]
    }
  },
  mounted () {
    // the bc-layout instance around this page
    let parent = this.$parent
    while (parent && parent.$options.name !== 'BcLayout') {
      parent = parent.$parent
    }
    this.layout = parent
  },
  methods: {
    isExpanded (sidebar) {
      return this.layout ? this.layout[`${sidebar}Internal`].expanded : true
    },
    toggle (sidebar) {
      this.layout.toggleSidebar(sidebar)
    }
  }
}
</script>
