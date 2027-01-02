<bc-toolbar
  v-model:selected="Number"
  :color="String"
  :disabled="Boolean"
  :elevate-on-scroll="Boolean"
  :elevation="String"
  :height="String"
  :icon-clear="String"
  :icon-provider="String"
  :inert="Boolean"
  :labels="Object"
  :padding="Array"
  :roundness="String"
  :selected-color="String"
  :selected-variant="String"
  :size="String"
  :sticky="Boolean"
  :sticky-offset="String"
  :variant="String"
  :z-index="Number">
  <bc-toolbar-icon
    :width="String"
    :x-align="String"><!-- toolbar icon --></bc-toolbar-icon>
  <bc-toolbar-title
    :font-weight="String"
    :sub-title="String"
    :truncate="Boolean"
    :width="String"
    :x-align="String"><!-- toolbar title --></bc-toolbar-title>
  <bc-toolbar-spacer />
  <bc-toolbar-divider />
  <bc-toolbar-actions
    :arrow-keys="Boolean"
    :collapse="Boolean"
    :icon-more="String"
    :icon-provider="String"
    :items="Array"
    :labels="Object"
    :menu-z-index="Number"
    :show-labels="Boolean"
    :size="String"
    :x-align="String"
    @click:item="Function">
    <template #before><!-- your controls before the items --></template>
    <!-- your controls after the items -->
  </bc-toolbar-actions>
  <template #selection="{ count, clear }"><!-- actions for the selection --></template>
</bc-toolbar>
