<bc-treeview
  @update:active="Function"
  @update:opened="Function"
  @update:selected="Function"
  @item-click="Function"
  v-model:active="String|Number"
  v-model:opened="Array"
  v-model:selected="Array"
  :activatable="Boolean"
  :checkboxes="Boolean"
  checkboxes-icon-checked="String"
  checkboxes-icon-indeterminate="String"
  checkboxes-icon-unchecked="String"
  color="String"
  :disabled="Boolean"
  icon-expand="String"
  icon-file="String"
  icon-folder-closed="String"
  icon-folder-open="String"
  icon-loading="String"
  icon-provider="String"
  indent="String"
  :inert="Boolean"
  :items="Array|Object"
  :labels="Object"
  :load-children="Function"
  :open-all="Boolean"
  :open-on-click="Boolean"
  roundness="String"
  search="String"
  selection-mode="String"
  :show-icon-file="Boolean"
  :show-icons="Boolean"
  size="String"
  variant="String">
  <template v-slot:prepend="{ item, value, level, open, active, checked, folder, disabled }">
    <!-- replaces the icon -->
  </template>
  <template v-slot:label="{ item }">
    <!-- replaces the label -->
  </template>
  <template v-slot:append="{ item }">
    <!-- after the label -->
  </template>
</bc-treeview>

<!-- methods (via a ref) -->
this.$refs.tree.expandAll()
this.$refs.tree.collapseAll()
