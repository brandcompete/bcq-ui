<bc-tabs
  :color="String"
  :compact="Boolean"
  :default-tab="Number"
  :disabled="Boolean"
  :inert="Boolean"
  placement="String"
  :size="String"
  :swipeable="Boolean"
  :font-weight="String"
  :uppercase="Boolean"
  :icons-provider="String"
  :selected-tab-marker-height="Number"
  :tab-panel-height="String"
  tabs-width="String"
  :vertical="Boolean"
  :wrap-below="Number">
  <bc-tabs-panel
    v-for="tab in tabs"
    :disabled="tab.disabled"
    :icon="tab.icon"
    :label="tab.label">
    <bc-lorem-ipsum :repeats="3" />
  </bc-tabs-panel>
</bc-tabs>
