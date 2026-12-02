<bc-btn @click="dialogVisible = true">Show Dialog Box</bc-btn>
<bc-dialog-box
  v-model:visible="dialogVisible"
  :backdrop-blur="Boolean"
  :content-height="String"
  :content-overflow="String"
  :content-padding="Array"
  :dismiss-button="Boolean"
  :dismiss-on-route-change="Boolean"
  :elevation="String"
  :full-screen="Boolean"
  :icon="String"
  :icon-provider="String"
  :max-width="String"
  :min-width="String"
  :modal="Boolean"
  :modal-inert="Boolean"
  :persistent="Boolean"
  :roundness="String"
  :title="String"
  :title-bar="Boolean"
  :title-color="String"
  :title-divider="Boolean"
  :title-font-size="String"
  :title-font-weight="String"
  :z-index="Number">
  <bc-lorem-ipsum :repeats="3" />
</bc-dialog-box>
