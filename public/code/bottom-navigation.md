<bc-bottom-navigation
  @update:value="Function"
  @select="Function"
  v-model:value="String|Number"
  badge-color="String"
  :border="Boolean"
  color="String"
  elevation="String"
  :fixed="Boolean"
  height="String"
  :hide-on-scroll="Boolean"
  icon-provider="String"
  icon-size="String"
  :items="Array"
  label-visibility="String"
  :labels="Object"
  max-item-width="String"
  roundness="String"
  scroll-target="String"
  :use-router="Boolean"
  variant="String"
  :z-index="Number" />

<!-- items -->
<bc-bottom-navigation v-model:value="tab" :fixed="true" :items="[
  { value: 'home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { value: 'inbox', label: 'Inbox', icon: 'email-outline', badge: 3 },
  { value: 'alerts', label: 'Alerts', icon: 'bell-outline', badge: true },
  { label: 'Docs', icon: 'book-outline', to: '/docs' },
  { label: 'GitHub', icon: 'github', href: 'https://github.com', target: '_blank' }
]" />
