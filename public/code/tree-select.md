<bc-tree-select
  v-model:value="String | Number | Array"
  v-model:visible="Boolean"
  :block="Boolean"
  :clearable="Boolean"
  :close-on-select="Boolean"
  :color="String"
  :disabled="Boolean"
  :error="Boolean"
  :folders-selectable="Boolean"
  :hint="String"
  :icon="String"
  :icon-left="String"
  :icon-provider="String"
  :icon-search="String"
  :inert="Boolean"
  :items="Array"
  :label="String"
  :labels="Object"
  :labels-uppercase="Boolean"
  :load-children="Function"
  :max-labels="Number"
  :multiple="Boolean"
  :name="String"
  :open-all="Boolean"
  :panel-height="String"
  :path-separator="String"
  :placeholder="String"
  :placement="String"
  :popover-props="Object"
  :readonly="Boolean"
  :roundness="String"
  :rules="Array"
  :searchable="Boolean"
  :selection-mode="String"
  :show-icons="Boolean"
  :show-path="Boolean"
  :size="String"
  :text-field-props="Object"
  :treeview-props="Object"
  :validate-debounce="Number"
  :validate-on="String"
  :variant="String"
  :width="String"
  @change="Function">
  <template v-slot:label="{ item, value, level, open, active, checked, folder, disabled }"></template>
  <template v-slot:prepend="{ item, value, level, open, active, checked, folder, disabled }"></template>
  <template v-slot:append="{ item, value, level, open, active, checked, folder, disabled }"></template>
  <template v-slot:footer="{ clear, close }"></template>
</bc-tree-select>

<!-- examples -->
<bc-tree-select v-model:value="city" label="Office" :items="locations" searchable show-path />
<bc-tree-select v-model:value="permissions" label="Permissions" :items="permissionTree" multiple clearable />
<bc-tree-select v-model:value="folder" label="Save to" :items="folders" :load-children="loadFolders" folders-selectable />
