<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar :margin="[]" :divider="false">
          <bc-grid>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="12" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.locale" label="locale" v-model:value="locale" :items="mapToDropdownArray(getLocales)" :visible-items="mapToDropdownArray(getLocales).length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="12" :xs="12" :class="['p-1']">
              <bc-dropdown label="'*': roundness" v-model:value="roundness" :items="mapToDropdownArray(config.roundness)" :visible-items="config.roundness.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="12" :xs="12" :class="['p-1']">
              <bc-dropdown label="BcTextField: size" v-model:value="size" :items="mapToDropdownArray(config.sizes)" :visible-items="config.sizes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="12" :xs="12" :class="['p-1', 'text-center']">
              <!-- an empty label line above, as the dropdowns have, so the switch sits at the height of their fields -->
              <bc-text-field-label :text="'\u00a0'" aria-hidden="true" />
              <bc-switcher v-model:checked="german" label="German texts" :class="['white-space-nowrap', 'py-1']" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid>
          <bc-grid-col :xl="7" :lg="7" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <!-- a separate app, mounted with app.use(BcqUi, options) -->
            <div ref="preview" />
          </bc-grid-col>
          <bc-grid-col :xl="5" :lg="5" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <syntax-highlight :data="`app.use(BcqUi, ${optionsCode})`" language="javascript" title="main.js" :margin="[]" size="xs" highlight-plain-text :class="['global-defaults-code']" />
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import { createApp } from 'vue'
import BcqUi from '../../lib.js'
import GlobalDefaultsPreview from '../../components/global-defaults-preview/index.vue'
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

// the texts of the "German" switch
const GERMAN = {
  ruleMessages: {
    required: 'Pflichtfeld',
    email: 'Keine gültige E-Mail-Adresse'
  },
  defaults: {
    BcConfirmDialog: {
      labels: { confirm: 'Ja', cancel: 'Abbrechen' }
    },
    BcCalendar: {
      labels: { prev: 'Vorheriger Monat', next: 'Nächster Monat', week: 'KW' }
    }
  }
}

export default {
  name: 'PageBcGlobalDefaults',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      locale: ['de-DE'],
      roundness: ['md'],
      size: ['md'],
      german: true
    }
  },
  watch: {
    options () {
      this.mountPreview()
    }
  },
  computed: {
    options () {
      const options = {
        locale: this.locale[0],
        defaults: {
          '*': { roundness: this.roundness[0] },
          BcTextField: { size: this.size[0] }
        }
      }
      if (this.german) {
        options.ruleMessages = GERMAN.ruleMessages
        Object.assign(options.defaults, GERMAN.defaults)
      }
      return options
    },
    optionsCode () {
      return JSON.stringify(this.options, null, 2).replace(/"([A-Za-z_$][\w$]*)":/g, '$1:').replace(/"/g, '\'')
    }
  },
  mounted () {
    this.init()
  },
  beforeUnmount () {
    this.unmountPreview()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
        this.$nextTick(() => this.mountPreview())
      })
    },
    // the defaults are read when a component is created, so new options mean a new app
    mountPreview () {
      this.unmountPreview()
      if (!this.$refs.preview) {
        return
      }
      this.preview = createApp(GlobalDefaultsPreview)
      this.preview.use(BcqUi, this.options)
      this.preview.mount(this.$refs.preview)
    },
    unmountPreview () {
      if (this.preview) {
        this.preview.unmount()
        this.preview = null
      }
    }
  }
}
</script>
