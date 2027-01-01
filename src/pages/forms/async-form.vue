<template>
  <bc-grid v-if="config">
    <bc-grid-col v-if="config">
      <bc-async-form :form-data="config.formData" autocomplete="off" @submit="onSubmit" @invalid="onInvalid" @reset="onReset">
<!--        <template v-slot:top>top</template>-->
<!--        <template v-slot:bottom>bottom</template>-->
        <flat-card>
          <!-- the fields in labeled sections (config.sections, which also sets their widths) -->
          <bc-fieldset
            v-for="(section, index) in formSections"
            :key="section.legend"
            variant="ghost"
            :legend="section.legend"
            :icon="section.icon"
            :description="section.description"
            :badge="section.badge"
            :class="['px-3', index ? 'mt-4' : 'mt-3']">
          <bc-grid>
            <bc-grid-col :class="['p-1']" :xl="span" :lg="span" :sm="12" :xs="12" :md="span" v-for="{ name, field, span } in section.fields" :key="name">
              <bc-card elevation="none" :class="['h-full', 'flex', 'flex-column']">
                <!-- the field fills the card above its v-model and the link to its component's page -->
                <bc-card-text :class="['flex-grow-1', 'flex', 'flex-column']">
                  <bc-container :class="fieldCssClasses(field)">
                  <bc-text-field
                    v-if="field.input === 'text'"
                    v-model:value="field['model:value']"
                    :multiline="field.multiline"
                    :auto-resize="true"
                    :rows="10"
                    :label="getLang[name]"
                    :placeholder="getLang[name]"
                    :min-height="field.minHeight"
                    :icon-left="field.icon"
                    :type="field.type"
                    :rules="field.rules" />
                  <bc-phone-input
                    v-if="field.input === 'phone-input'"
                    v-model:value="field['model:value']"
                    :name="name"
                    :country="field.country"
                    :numbering="numbering"
                    :label="getLang[name]"
                    :rules="field.rules" />
                  <bc-autocomplete
                    v-if="field.input === 'autocomplete'"
                    v-model:value="field['model:value']"
                    clearable
                    :name="name"
                    :items="field.items"
                    :load-items="field.source === 'cities' ? loadCities : null"
                    :item-text="field.source === 'cities' ? cityText : undefined"
                    :min-chars="field.minChars"
                    :free-text="field.freeText !== false"
                    :icon="field.icon"
                    :label="getLang[name]"
                    :hint="field.source === 'cities' ? 'Searched on the Open-Meteo geocoding API' : 'Only a suggestion is kept'"
                    :placeholder="getLang[name]"
                    :rules="field.rules" />
                  <bc-dropdown
                    v-if="field.input === 'dropdown'"
                    v-model:value="field['model:value']"
                    :multiple="field.multiple"
                    :icon="field.icon"
                    :label="field.label"
                    :visible-items="field.items.length"
                    :items="field.items"
                    :rules="field.rules" />
                  <bc-number-field
                    v-if="field.input === 'number-field'"
                    v-model:value="field['model:value']"
                    clearable
                    :min="field.min"
                    :step="field.step"
                    :format-options="field.formatOptions"
                    :icon="field.icon"
                    :label="getLang[name]"
                    :rules="field.rules" />
                  <bc-segmented-control
                    v-if="field.input === 'segmented-control'"
                    v-model:value="field['model:value']"
                    block
                    :items="field.items"
                    :label="getLang[name]"
                    :rules="field.rules" />
                  <bc-tree-select
                    v-if="field.input === 'tree-select'"
                    v-model:value="field['model:value']"
                    clearable
                    show-path
                    :items="field.items"
                    :icon-left="field.icon"
                    :label="getLang[name]"
                    :rules="field.rules" />
                  <bc-date-picker
                    v-if="field.input === 'date-picker'"
                    v-model:value="field['model:value']"
                    clearable
                    :label="getLang[name]"
                    :rules="field.rules" />
                  <bc-time-picker
                    v-if="field.input === 'time-picker'"
                    v-model:value="field['model:value']"
                    clearable
                    :label="getLang[name]"
                    :rules="field.rules" />
                  <bc-date-time-picker
                    v-if="field.input === 'date-time-picker'"
                    v-model:value="field['model:value']"
                    clearable
                    :name="name"
                    :label="getLang[name]"
                    :rules="field.rules" />
                  <bc-transfer
                    v-if="field.input === 'transfer'"
                    v-model:value="field['model:value']"
                    reorderable
                    height="14rem"
                    :name="name"
                    :items="field.items"
                    :max="field.max"
                    :hint="field.hint"
                    :label="getLang[name]"
                    :labels="field.labels"
                    :rules="field.rules" />
                  <bc-weekly-hours
                    v-if="field.input === 'weekly-hours'"
                    v-model:value="field['model:value']"
                    :name="name"
                    :label="getLang[name]"
                    :labels="field.labels"
                    :rules="field.rules" />
                  <bc-knob
                    v-if="field.input === 'knob'"
                    v-model:value="field['model:value']"
                    :name="name"
                    color="discovery"
                    size="sm"
                    :value-template="value => `${value}%`"
                    :label="getLang[name]" />
                  <bc-shortcut-input
                    v-if="field.input === 'shortcut-input'"
                    v-model:value="field['model:value']"
                    block
                    require-modifier
                    :name="name"
                    :label="getLang[name]"
                    :rules="field.rules" />
                  <bc-signature-pad
                    v-if="field.input === 'signature-pad'"
                    v-model:value="field['model:value']"
                    :name="name"
                    :label="getLang[name]"
                    height="160px"
                    :rules="field.rules" />
                  <bc-editor
                    v-if="field.input === 'editor'"
                    v-model:value="field['model:value']"
                    :name="field.name"
                    :label="getLang[name]"
                    :placeholder="getLang[name]"
                    :min-height="field.minHeight"
                    :toolbars="field.toolbars" />
                  <bc-otp-input
                    v-if="field.input === 'otp-input'"
                    v-model:value="field['model:value']"
                    :length="field.length"
                    :label="getLang[name]"
                    :rules="field.rules" />
                  <bc-chip-input
                    v-if="field.input === 'chip-input'"
                    v-model:chips="field['model:chips']"
                    :max="field.max"
                    :label="getLang[name]"
                    :rules="field.rules" />
                  <bc-rating
                    v-if="field.input === 'rating'"
                    v-model:value="field['model:value']"
                    :items="field.items"
                    :label="getLang[name]" />
                  <template v-if="field.input === 'color-picker'">
                    <!-- the color picker's own label shows the value, so the field name goes above it -->
                    <bc-text-field-label :text="getLang[name]" :class="['mb-1', 'text-left']" />
                    <bc-color-picker v-model:value="field['model:value']" />
                  </template>
                  <bc-switcher
                    v-if="field.input === 'switcher'"
                    v-model:checked="field['model:checked']"
                    :label="getLang[name]"
                    :rules="field.rules" />
                  <bc-checkbox
                    v-if="field.input === 'checkbox'"
                    v-model:checked="field['model:checked']"
                    :label="getLang[name]"
                    :rules="field.rules" />
                  <bc-slider
                    v-if="field.input === 'slider'"
                    v-model:value="field['model:value']"
                    color="discovery"
                    :min="field.min"
                    :max="field.max"
                    :min-max-labels="field.minMaxLabels"
                    :label="getLang[name]" />
                  <bc-range-slider
                    v-if="field.input === 'range-slider'"
                    v-model:value="field['model:value']"
                    color="discovery"
                    :min="field.min"
                    :max="field.max"
                    :min-max-labels="field.minMaxLabels"
                    :label="getLang[name]" />
                  <template v-if="field.input === 'radio-group'">
                    <bc-text-field-label :text="getLang[name]" :class="['mb-1', 'text-left']" />
                    <bc-radio-group
                      v-model:value="field['model:value']"
                      :name="field.name"
                      :aria-label="getLang[name]"
                      :rules="field.rules">
                      <bc-radio v-for="item in field.radios" :key="item" :value="item" :label="item" />
                    </bc-radio-group>
                  </template>
                  <template v-if="field.input === 'checkbox-group'">
                    <bc-text-field-label :text="getLang[name]" :class="['mb-1', 'text-left']" />
                    <bc-checkbox-group
                      v-model:value="field['model:value']"
                      :name="field.name"
                      :aria-label="getLang[name]"
                      :select-all="field.selectAll"
                      :items="field.items"
                      :rules="field.rules" />
                  </template>
                  <template v-if="field.input === 'btn-group'">
                    <bc-text-field-label :text="getLang[name]" :class="['mb-1', 'text-left']" />
                    <bc-btn-group
                      v-model:selection="field['model:selection']"
                      exclusive
                      block
                      :buttons="field.buttons" />
                  </template>
                  <template v-if="field.input === 'calendar'">
                    <bc-text-field-label :text="getLang[name]" :class="['mb-1', 'text-left']" />
                    <bc-container :class="['flex', 'justify-content-center']">
                      <bc-calendar
                        v-model:value="field['model:value']"
                        range
                        :months="field.months" />
                    </bc-container>
                  </template>
                  <bc-upload
                    v-if="field.input === 'upload'"
                    v-model:files="field['model:files']"
                    :name="field.name"
                    :hint="field.hint"
                    :rules="field.rules"
                    :label="field.label"
                    :color="field.color"
                    :mime-types="field.mimeTypes"
                    :max-file-size="field.maxFileSize"
                    :multiple="field.multiple"
                    :file-list-image-thumbnail-size="field.fileListImageThumbnailSize"
                    :class="['mt-1']" />
                  </bc-container>
                  <template v-if="modelKey(field)">
                    <bc-divider :class="['my-2']" />
                    <code-chunk :class="['text-center', 'word-break-all']">v-{{ modelKey(field) }}: {{ modelText(field) }}</code-chunk>
                  </template>
                </bc-card-text>
                <template v-if="componentPage(field)">
                  <bc-divider />
                  <bc-card-actions x-align="center">
                    <router-link v-bind="pageLink(componentPage(field).path)" :class="['page-link']">&lt;{{ componentPage(field).tag }}&gt;</router-link>
                  </bc-card-actions>
                </template>
              </bc-card>
            </bc-grid-col>
          </bc-grid>
          </bc-fieldset>
          <bc-divider />
          <bc-card-actions :class="['align-right', 'p-2']">
            <bc-btn :class="['w-2', 'ml-2']" v-for="button in config.buttons" :color="button.color" :key="button" :type="button.type">{{ button.label }}</bc-btn>
          </bc-card-actions>
        </flat-card>
      </bc-async-form>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'
import { PHONE_COUNTRIES } from '../../bcq-ui/data/phone-countries.js'
import FlatCard from '@/components/flat-card/index.vue'
import CodeChunk from '@/components/code-chunk/index.vue'

export default {
  name: 'PageBcAsyncForm',
  components: {CodeChunk},
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      // the phone field's country data, which the component doesn't contain
      numbering: PHONE_COUNTRIES,
      // the form data as loaded, for the reset button
      initialFormData: null
    }
  },
  computed: {
    // the sections with their fields ({ name, field, span }); a field no section lists goes into a last one, so none
    // is lost when fields are added
    formSections () {
      const formData = this.config.formData
      const listed = []
      const sections = (this.config.sections || []).map(section => {
        const fields = Object.entries(section.fields).filter(([name]) => formData[name]).map(([name, span]) => {
          listed.push(name)
          return { name, field: formData[name], span }
        })
        return { ...section, fields }
      })
      const rest = Object.keys(formData).filter(name => !listed.includes(name)).map(name => ({ name, field: formData[name], span: formData[name].span }))
      return rest.length ? sections.concat({ legend: this.getLang.moreFields, icon: 'dots-horizontal', fields: rest }) : sections
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.applyPhoneCountry(data.config)
        this.initialFormData = JSON.stringify(data.config.formData)
        this.config = data.config
      })
    },
    // the phone field starts with the country of the system time zone (where the user is, e.g. Europe/Sofia -> BG); for
    // other time zones the field takes the browser language's region itself (en-GB -> GB, which says nothing about the
    // location)
    applyPhoneCountry (config) {
      const field = config.formData.phoneNumber
      if (field) {
        field.country = config.phoneTimeZones[Intl.DateTimeFormat().resolvedOptions().timeZone]
      }
    },
    // the rating and the switcher are small: centered in the space above the v-model, both ways; the checkbox vertically
    fieldCssClasses (field) {
      const classes = ['flex-grow-1']
      if (['rating', 'switcher', 'knob'].includes(field.input)) {
        return classes.concat(['flex', 'align-items-center', 'justify-content-center'])
      }
      return field.input === 'checkbox' ? classes.concat(['flex', 'align-items-center']) : classes
    },
    // the docs page of the field's component, e.g. { tag: 'bc-knob', path: '/forms/knob' }; route metadata only
    componentPage (field) {
      const name = field.input === 'text' ? 'text-field' : field.input
      const route = this.$router.options.routes.find(item => item.path.endsWith(`/${name}`) && item.render)
      return route ? { tag: `bc-${name}`, path: route.path } : null
    },
    // an internal link: the route for vue-router, the page url (with the trailing slash nginx serves) for crawlers and
    // new tabs, and v-link for the site's link handling
    pageLink (path) {
      return {
        to: path,
        href: `${path}${this.getConfig.addTrailingSlashToUrl ? '/' : ''}`,
        'v-link': ''
      }
    },
    // the field's v-model key in the config, e.g. model:value or model:checked (the upload has none)
    modelKey (field) {
      return Object.keys(field).find(key => key.startsWith('model:')) || null
    },
    // files show their names (JSON.stringify gives {} for a File), a signature's data URL only its start and size
    modelText (field) {
      const key = this.modelKey(field)
      const value = field[key]
      if (field.input === 'signature-pad' && value) {
        return `"${value.slice(0, 22)}…" (${Math.round(value.length / 1024)} KB)`
      }
      return JSON.stringify(key === 'model:files' ? value.map(file => file.name) : value)
    },
    // the city field's suggestions: Open-Meteo's free geocoding API (no key needed)
    loadCities (query) {
      return fetch(`https://geocoding-api.open-meteo.com/v1/search?count=10&language=en&format=json&name=${encodeURIComponent(query)}`)
        .then(response => response.json())
        .then(data => data.results || [])
    },
    cityText (item) {
      return typeof item === 'object' ? [item.name, item.admin1, item.country].filter(part => part).join(', ') : String(item)
    },
    onSubmit ($event) {
      this.log('@submit', 'bc-async-form', $event)
    },
    onInvalid ($event) {
      this.log('@invalid', 'bc-async-form', $event)
    },
    // the values go back to the loaded ones; the form then hides the messages
    onReset ($event) {
      this.log('@reset', 'bc-async-form', $event)
      this.config.formData = JSON.parse(this.initialFormData)
    }
  }
}
</script>
