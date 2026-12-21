<bc-segmented-control
  v-model:value="String | Number"
  :block="Boolean"
  :color="String"
  :disabled="Boolean"
  :elevation="String"
  :error="Boolean"
  :font-weight="String"
  :hint="String"
  :icon-provider="String"
  :inert="Boolean"
  :items="Array"
  :label="String"
  :labels-uppercase="Boolean"
  :name="String"
  :roundness="String"
  :rules="Array"
  :selected-variant="String"
  :size="String"
  :uppercase="Boolean"
  :validate-debounce="Number"
  :validate-on="String"
  :variant="String"
  :width="String"
  @change="Function" />

<!-- examples -->
<bc-segmented-control v-model:value="range" label="Range" :items="['Day', 'Week', 'Month', 'Year']" />
<bc-segmented-control v-model:value="layout" label="Layout" :items="[{ value: 'list', label: 'List', icon: 'format-list-bulleted' }, { value: 'grid', label: 'Grid', icon: 'view-grid-outline' }]" />
<bc-segmented-control v-model:value="align" label="Alignment" :items="[{ value: 'left', icon: 'format-align-left', hint: 'Align left' }, { value: 'right', icon: 'format-align-right', hint: 'Align right' }]" />
<bc-segmented-control v-model:value="plan" label="Plan" :items="['Free', 'Pro', 'Team']" color="secondary" variant="outline" block />
