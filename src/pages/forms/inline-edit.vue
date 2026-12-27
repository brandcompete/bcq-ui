<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar :divider="false" :margin="[]">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.blurAction" label="blur-action" :items="mapToDropdownArray(config.blurActions)" :visible-items="config.blurActions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.actions" label="actions" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.disabled" label="disabled" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-4']">
          <bc-grid :gutter="2">
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12">
              <bc-inline-edit v-model:value="config.person.name" label="Name" :rules="nameRules" v-bind="shared" @update:value="onUpdateValue" @cancel="onCancel" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12">
              <bc-inline-edit v-model:value="config.person.email" label="Email" type="email" :rules="emailRules" v-bind="shared" @update:value="onUpdateValue" @cancel="onCancel" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12">
              <!-- the editor slot: any other field; choosing saves at once -->
              <bc-inline-edit v-model:value="config.person.department" label="Department" v-bind="shared" @update:value="onUpdateValue" @cancel="onCancel">
                <template v-slot:editor="{ value, save }">
                  <bc-dropdown :value="[value]" :items="mapToDropdownArray(config.departments)" :visible-items="config.departments.length" @update:value="save($event[0])" />
                </template>
              </bc-inline-edit>
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12">
              <bc-inline-edit v-model:value="config.person.phone" label="Phone" placeholder="Add a phone number" v-bind="shared" @update:value="onUpdateValue" @cancel="onCancel" />
            </bc-grid-col>
            <bc-grid-col :span="12">
              <bc-inline-edit v-model:value="config.person.notes" label="Notes" multiline v-bind="shared" @update:value="onUpdateValue" @cancel="onCancel" />
            </bc-grid-col>
          </bc-grid>
        </bc-container>
        <bc-divider :class="['my-1']" />
        <code-chunk :class="['text-center']">{{ JSON.stringify(config.person) }}</code-chunk>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12">
      <flat-card>
        <bc-container :class="['text-center', 'small-caps', 'font-semibold', 'lowercase', 'opacity-50', 'pb-1', 'px-1']">Saving on a server (the save function)</bc-container>
        <bc-container :class="['p-4']">
          <bc-inline-edit v-model:value="config.project" label="Project" :save="saveProject" size="lg" font-weight="semibold" hint="Takes a second to save; 'error' makes it fail" />
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

export default {
  name: 'PageBcInlineEdit',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      nameRules: [
        { required: true, message: 'A name is needed' }
      ],
      emailRules: [
        'required',
        'email'
      ]
    }
  },
  computed: {
    shared () {
      const config = this.config
      return {
        size: config.size[0],
        color: config.color[0],
        blurAction: config.blurAction[0],
        actions: config.actions,
        disabled: config.disabled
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
    // stands for a request to a server
    saveProject (value) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          if (value === 'error') {
            reject(new Error('The server said no'))
          } else {
            resolve()
          }
        }, 1000)
      })
    },
    onUpdateValue ($event) {
      this.log('@update:value', 'bc-inline-edit', $event)
    },
    onCancel () {
      this.log('@cancel', 'bc-inline-edit', null)
    }
  }
}
</script>
