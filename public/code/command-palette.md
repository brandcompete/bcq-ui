<bc-command-palette
  @select="Function"
  @update:query="Function"
  @update:visible="Function"
  v-model:query="String"
  v-model:visible="Boolean"
  :backdrop-blur="Boolean"
  :close-on-select="Boolean"
  color="String"
  elevation="String"
  :fuzzy-search="Boolean"
  :hints="Boolean"
  icon="String"
  icon-provider="String"
  :items="Array"
  :labels="Object"
  max-height="String"
  :max-results="Number"
  no-results-text="String"
  placeholder="String"
  roundness="String"
  shortcut="String"
  size="String"
  teleport-to="String"
  top="String"
  variant="String"
  width="String"
  :z-index="Number">
  <template v-slot:item="{ item, active, segments }">
    {{ item.label }}
  </template>
  <template v-slot:empty="{ query }">
    Nothing found for {{ query }}
  </template>
  <template v-slot:footer="{ close, query }">
    <bc-btn @click="close">Close</bc-btn>
  </template>
</bc-command-palette>
