<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(config.sizes)" :visible-items="config.sizes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled, inert or readonly" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :items="mapToDropdownArray(config.variants)" :visible-items="config.variants.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.label" label="label" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.hint" label="hint" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.clearable" label="clearable" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showIcons" label="show-icons" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid>
          <!-- one choice: only cities can be picked, the field shows the path -->
          <bc-grid-col :xl="4" :lg="4" :md="6" :sm="12" :xs="12" :class="['p-1']">
            <bc-card elevation="none" :class="['h-full']">
              <bc-card-text :padding="['p-2']">
                <bc-tree-select
                  v-model:value="location"
                  v-bind="commonProps"
                  :label="config.label ? 'Office' : null"
                  :hint="config.hint ? 'Only cities can be chosen' : null"
                  :items="config.locations"
                  icon-left="map-marker-outline"
                  placeholder="Choose a city"
                  searchable
                  show-path
                  @change="onChange" />
                <bc-divider :class="['my-2']" />
                <code-chunk :class="['text-center']">v-model:value: {{ JSON.stringify(location) }}</code-chunk>
              </bc-card-text>
            </bc-card>
          </bc-grid-col>
          <!-- several choices: a folder whose leaves are all checked shows as the folder -->
          <bc-grid-col :xl="4" :lg="4" :md="6" :sm="12" :xs="12" :class="['p-1']">
            <bc-card elevation="none" :class="['h-full']">
              <bc-card-text :padding="['p-2']">
                <bc-tree-select
                  v-model:value="permissions"
                  v-bind="commonProps"
                  :label="config.label ? 'Permissions' : null"
                  :hint="config.hint ? 'Billing is fully checked' : null"
                  :items="config.permissions"
                  icon-left="shield-account-outline"
                  placeholder="No permissions"
                  multiple
                  open-all
                  @change="onChange" />
                <bc-divider :class="['my-2']" />
                <code-chunk :class="['text-center', 'word-break-all']">v-model:value: {{ JSON.stringify(permissions) }}</code-chunk>
              </bc-card-text>
            </bc-card>
          </bc-grid-col>
          <!-- lazy folders, loaded on opening; folders themselves can be chosen -->
          <bc-grid-col :xl="4" :lg="4" :md="12" :sm="12" :xs="12" :class="['p-1']">
            <bc-card elevation="none" :class="['h-full']">
              <bc-card-text :padding="['p-2']">
                <bc-tree-select
                  v-model:value="folder"
                  v-bind="commonProps"
                  :label="config.label ? 'Save to' : null"
                  :hint="config.hint ? 'Folders load on opening' : null"
                  :items="config.folders"
                  :load-children="loadFolders"
                  icon-left="folder-outline"
                  placeholder="Choose a folder"
                  folders-selectable
                  show-path
                  path-separator=" / "
                  @change="onChange" />
                <bc-divider :class="['my-2']" />
                <code-chunk :class="['text-center']">v-model:value: {{ JSON.stringify(folder) }}</code-chunk>
              </bc-card-text>
            </bc-card>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-tree-select v-model:value="validation.owner" name="owner" label="Owner" placeholder="Choose a person" :items="config.teams" :rules="['required']" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-tree-select v-model:value="validation.reviewers" name="reviewers" label="Reviewers" placeholder="Choose reviewers" :items="config.teams" :rules="reviewerRules" multiple />
        </bc-grid-col>
      </bc-grid>
    </validation-demo>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

export default {
  name: 'PageBcTreeSelect',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      location: 'munich',
      permissions: ['users.view', 'billing.invoices', 'billing.export', 'billing.payment'],
      folder: null,
      // the validation demo's values
      validation: {
        owner: null,
        reviewers: []
      },
      reviewerRules: [
        { required: true, message: 'Choose the reviewers' },
        { minItems: 2, message: 'Choose at least 2 reviewers' }
      ]
    }
  },
  computed: {
    commonProps () {
      const state = this.config.disabledOptionsDropdownSelection[0]
      return {
        size: this.config.size[0],
        variant: this.config.variant[0],
        clearable: this.config.clearable,
        showIcons: this.config.showIcons,
        disabled: state === 'disabled',
        inert: state === 'inert',
        readonly: state === 'readonly'
      }
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    // a stand-in for a server: three subfolders per folder, after a short delay, three levels deep
    loadFolders (item) {
      return new Promise(resolve => {
        setTimeout(() => {
          const depth = item.value.split('/').length
          resolve(['Archive', 'Drafts', 'Shared'].map(name => ({
            label: name,
            value: `${item.value}/${name.toLowerCase()}`,
            lazy: depth < 3
          })))
        }, 600)
      })
    },
    resetValidationDemo () {
      this.validation = {
        owner: null,
        reviewers: []
      }
    },
    onChange ($event) {
      this.log('@change', 'bc-tree-select', $event)
    }
  }
}
</script>
