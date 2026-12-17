<bc-data-table
  @row-click="Function($event)"
  @row-dblclick="Function($event)"
  @update:page="Function($event)"
  @update:items-per-page="Function($event)"
  @update:selected="Function($event)"
  @update:filters="Function($event)"
  @update:column-order="Function($event)"
  @update:column-widths="Function($event)"
  @update:expanded="Function($event)"
  v-model:visible-columns="Array"
  v-model:page="Number"
  v-model:items-per-page="Number"
  v-model:selected="Array"
  v-model:filters="Object"
  v-model:column-order="Array"
  v-model:column-widths="Object"
  v-model:expanded="Array"
  :clickable-rows="Boolean"
  :color="String"
  :disabled="Boolean"
  :expandable-rows="Boolean"
  :expand-icon="String"
  :expand-on-click="Boolean"
  :expand-row-label="String"
  :filterable="Boolean"
  :filter-date-picker-props="Object"
  :filter-labels="Object"
  :filter-select-icon="String"
  :headers="Array"
  :headers-font-size="String"
  :headers-font-weight="String"
  :headers-uppercase="Boolean"
  :height="String"
  :hoverable="Boolean"
  :icon-provider="String"
  :inert="Boolean"
  :item-key="String"
  :items="Array"
  :items-font-size="String"
  :items-per-page-label="String"
  :items-per-page-options="Array"
  :min-column-width="Number"
  :no-matching-records-found-label="String"
  :padding="Array"
  :page-info-label="String"
  :paginated-rows="Boolean"
  :pager-props="Object"
  :reorderable-columns="Boolean"
  :resizable-columns="Boolean"
  :resize-column-label="String"
  :row-height="Number"
  :searchable="Boolean"
  :selectable-rows="Boolean"
  :select-all-label="String"
  :select-row-label="String"
  :searchable-icon="String"
  :searchable-label="String"
  :search-input-align="String"
  :search-input-clearable="Boolean"
  :search-input-grid-span="Number"
  :single-expand="Boolean"
  :sortable="Boolean"
  :sticky-columns="Number"
  :toggle-columns="Boolean"
  :visible-columns-context-menu-height="String"
  :visible-columns-context-menu-width="String"
  :visible-columns-context-menu-z-index="Number"
  :visible-columns-label="String"
  :unselectable-rows="Boolean"
  :variant="String"
  :x-align="Boolean"
  :y-align="Boolean"
  :zebra-rows="Boolean">
    <template v-slot:header>optional header slot</template>
    <template v-slot:footer>optional footer slot</template>
    <template v-slot:expanded="{ item, index }">detail panel of an expanded row (expandable-rows)</template>
    <!-- examples of custom components, check the header props example how to define them -->
    <template v-slot:first-name="slotProps">
      <!-- check documentation and the Headers, Items and Visible Columns Props section -->
      <my-custom-first-name-component :custom-prop-or-v-model="slotProps.data" />
    </template>
    <template v-slot:last-name="slotProps">
      <!-- check documentation and the Headers, Items and Visible Columns Props section -->
      <my-custom-last-name-component :custom-prop-or-v-model="slotProps.data" />
    </template>
    <template v-slot:last-name="slotProps">
      <!-- check documentation and the Headers, Items and Visible Columns Props section -->
      <my-custom-age-component :custom-prop-or-v-model="slotProps.data" />
    </template>
</bc-data-table>
