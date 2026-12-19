<template>
  <bc-grid v-if="config">
    <bc-grid-col>
      <flat-card>
        <toolbar :margin="[]" :divider="false">
          <bc-grid>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="gridClasses">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="gridClasses">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="gridClasses">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="gridClasses">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="gridClasses">
              <bc-checkbox v-model:checked="config.multiple" label="multiple" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="gridClasses">
              <bc-checkbox v-model:checked="config.clearable" label="clearable" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="gridClasses">
              <bc-checkbox v-model:checked="config.labelsUppercase" label="labels-uppercase" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="gridClasses">
              <bc-checkbox v-model:checked="config.loading" label="loading" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="gridClasses">
              <bc-checkbox v-model:checked="config.dropZone" label="drop-zone" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="gridClasses">
              <bc-checkbox v-model:checked="config.grid" label="file-list-layout: grid" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="gridClasses">
              <bc-checkbox v-model:checked="config.simulateUploads" label="upload (simulated)" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="gridClasses">
              <bc-checkbox v-model:checked="config.resizeImages" label="max-image-dimension: 1600" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid>
          <bc-grid-col :xl="config.span" :lg="config.span" :md="12" :sm="12" :xs="12" v-for="(upload, index) in config.uploads" :key="upload.label" :class="['p-1']">
            <bc-card elevation="none" :class="['h-full']">
              <bc-card-text :class="['p-2']">
                <bc-upload
                  v-model:files="selected[index]"
                  @files="onFiles"
                  @clear="onClear"
                  @reject="onReject"
                  @upload-success="onUploadSuccess"
                  @upload-error="onUploadError"
                  @upload-complete="onUploadComplete"
                  :drop-zone="config.dropZone"
                  :file-list-layout="config.grid ? 'grid' : 'list'"
                  :upload="config.simulateUploads ? simulateUpload : undefined"
                  :max-image-dimension="config.resizeImages ? 1600 : undefined"
                  :max-files="upload.maxFiles"
                  :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
                  :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
                  :icon-left="config.showIconLeft ? upload.icon : null"
                  :icon-right="config.showIconRight ? upload.icon : null"
                  :loading="config.loading"
                  :labels-font-weight="config.labelsFontWeight"
                  :labels-uppercase="config.labelsUppercase"
                  :size="config.size[0]"
                  :multiple="config.multiple"
                  :clearable="config.clearable"
                  :roundness="config.roundness"
                  :elevation="config.elevation"
                  :color="config.color[0]"
                  :variant="config.variant[0]"
                  :file-list-max-height="config.fileListMaxHeight"
                  :mime-types="upload.mimeTypes"
                  :max-file-size="upload.maxFileSize"
                  :hint="upload.hint"
                  :label="upload.label" />
              </bc-card-text>
              <bc-divider :class="['my-2']" />
              <bc-card-text :class="['p-2']">
                <code-chunk :class="['word-break-all']">v-model:files: {{ fileNames(selected[index]) }}</code-chunk>
                <bc-divider :class="['my-1']" />
                <code-chunk>max-file-size: {{ formatByteSize(upload.maxFileSize) }}</code-chunk>
                <bc-divider :class="['my-1']" />
                <code-chunk>max-files: {{ upload.maxFiles }}</code-chunk>
                <bc-divider :class="['my-1']" />
                <code-chunk>file-list-max-height: {{ config.fileListMaxHeight }}</code-chunk>
                <bc-divider :class="['my-1']" />
                <code-chunk>multiple: {{ config.multiple }} </code-chunk>
                <bc-divider :class="['my-1']" />
                <code-chunk>clearable: {{ config.clearable }} </code-chunk>
                <bc-divider :class="['my-1']" />
                <code-chunk>labels-uppercase: {{ config.labelsUppercase }} </code-chunk>
                <bc-divider :class="['my-1']" />
                <code-chunk>loading: {{ config.loading }} </code-chunk>
                <bc-divider :class="['my-1']" />
                <code-chunk>mime-types: {{ upload.mimeTypes }} </code-chunk>
              </bc-card-text>
            </bc-card>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :xl="12" :lg="12" :md="12" :sm="12" :xs="12" :class="['p-1']">
          <bc-upload
            v-model:files="validation.attachments"
            name="attachments"
            label="Attach documents"
            hint="PDF or Word, two to four files"
            icon-left="paperclip"
            drop-zone
            multiple
            :mime-types="['.pdf', '.doc', '.docx']"
            :rules="attachmentsRules" />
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
  name: 'PageBcUpload',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      // each demo's v-model:files
      selected: [[], []],
      // the validation demo's values
      validation: {
        attachments: []
      },
      attachmentsRules: [
        { required: true, message: 'Attach your documents' },
        { minItems: 2, message: 'Attach at least two documents' },
        { maxItems: 4, message: 'Attach at most four documents' }
      ],
      gridClasses: [
        'p-1',
        'text-left'
      ]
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
    resetValidationDemo () {
      this.validation = {
        attachments: []
      }
    },
    fileNames (files) {
      return JSON.stringify((files || []).map(file => file.name))
    },
    // a stand-in for a real upload (no request is sent): progress in steps, about one file in five refused
    simulateUpload (file, { signal, onProgress }) {
      return new Promise((resolve, reject) => {
        const total = file.size || 1
        let loaded = 0
        const timer = setInterval(() => {
          loaded = Math.min(total, loaded + total / (8 + Math.random() * 12))
          onProgress(loaded, total)
          if (loaded >= total) {
            clearInterval(timer)
            if (Math.random() < 0.2) {
              reject(new Error('The server refused the file'))
            } else {
              resolve({ id: Math.random().toString(36).slice(2), name: file.name })
            }
          }
        }, 120)
        signal.addEventListener('abort', () => {
          clearInterval(timer)
          reject(new DOMException('Aborted', 'AbortError'))
        })
      })
    },
    onReject ($event) {
      this.log('@reject', 'bc-upload', $event)
    },
    onUploadSuccess ($event) {
      this.log('@upload-success', 'bc-upload', $event)
    },
    onUploadError ($event) {
      this.log('@upload-error', 'bc-upload', $event)
    },
    onUploadComplete ($event) {
      this.log('@upload-complete', 'bc-upload', $event)
    },
    onFiles ($event) {
      this.log('@files', 'bc-upload', $event)
    },
    onClear ($event) {
      this.log('@clear', 'bc-upload', $event)
    }
  }
}
</script>
