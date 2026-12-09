<template>
  <bc-container :class="['p-4']">
    <!-- no vue-router in this project: use-router off renders plain links -->
    <bc-breadcrumbs :use-router="false" :class="['mb-4']">
      <bc-breadcrumbs-item v-for="item in path" :key="item.to" :to="item.to">{{ item.label }}</bc-breadcrumbs-item>
    </bc-breadcrumbs>
    <bc-breadcrumbs :use-router="false" divider="/" font-size="md" :underline="false" :class="['mb-4']">
      <bc-breadcrumbs-item v-for="item in path" :key="item.to" :to="item.to">{{ item.label }}</bc-breadcrumbs-item>
    </bc-breadcrumbs>
    <bc-breadcrumbs :use-router="false" divider="&rsaquo;" x-align="center" :last-item-disabled="false" :class="['mb-4']">
      <bc-breadcrumbs-item to="#settings">Settings</bc-breadcrumbs-item>
      <bc-breadcrumbs-item to="#settings/account">Account</bc-breadcrumbs-item>
      <bc-breadcrumbs-item to="#settings/account/security">Security</bc-breadcrumbs-item>
    </bc-breadcrumbs>
    <bc-breadcrumbs :use-router="false" divider="&rarr;" x-align="right" target="_blank">
      <bc-breadcrumbs-item to="https://github.com/vuejs">GitHub</bc-breadcrumbs-item>
      <bc-breadcrumbs-item to="https://github.com/vuejs/core">vuejs/core</bc-breadcrumbs-item>
    </bc-breadcrumbs>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      path: [
        { label: 'Home', to: '#home' },
        { label: 'Products', to: '#products' },
        { label: 'Laptops', to: '#products/laptops' },
        { label: 'ThinkPad X1 Carbon', to: '#products/laptops/x1-carbon' }
      ]
    }
  }
}
</script>
