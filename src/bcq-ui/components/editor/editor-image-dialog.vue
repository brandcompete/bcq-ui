<template>
  <bc-dialog-box :visible="visible" :title="labels.imageTitle" max-width="560px" :content-padding="['p-2']" @update:visible="$emit('update:visible', $event)">
    <!-- keyed: bc-tabs reads its panels once, so a server tab coming or going needs new tabs -->
    <bc-tabs :key="hasServer ? 'server' : 'no-server'" v-model:default-tab="tab" size="xs" compact :class="['mb-3']">
      <bc-tabs-panel :label="labels.imageComputer" icon="laptop" :class="['pt-3']">
        <bc-upload :label="labels.imageChoose" :mime-types="['image/*']" :max-file-size="maxFileSize" block @files="onFiles" />
      </bc-tabs-panel>
      <bc-tabs-panel v-if="hasServer" :label="labels.imageServer" icon="server" :class="['pt-3']">
        <bc-container v-if="loading" :class="['flex', 'justify-content-center', 'p-4']">
          <bc-circular-progress indeterminate size="sm" :label="labels.imageLoading" />
        </bc-container>
        <p v-else-if="loadError" :class="['p-2', 'text-sm']" role="alert">{{ labels.imageLoadError }}</p>
        <p v-else-if="!images.length" :class="['p-2', 'text-sm', 'opacity-70']">{{ labels.imageNone }}</p>
        <bc-container v-else :class="[`${baseCss}-grid`]" role="listbox" :aria-label="labels.imageServer">
          <button
            v-for="image in images"
            :key="image.src"
            type="button"
            role="option"
            :aria-selected="chosen === image.src ? 'true' : 'false'"
            :title="image.name || image.src"
            :class="[`${baseCss}-option`, chosen === image.src ? `${baseCss}-option-chosen` : null, 'border-round-md', 'overflow-hidden', 'cursor-pointer']"
            @click="choose(image)"
            @dblclick="choose(image); insertChosen()">
            <img :src="image.thumbnail || image.src" :alt="image.name || ''" loading="lazy" />
          </button>
        </bc-container>
      </bc-tabs-panel>
      <bc-tabs-panel :label="labels.imageUrl" icon="link-variant" :class="['pt-3']">
        <bc-text-field v-model:value="url" :label="labels.imageUrl" type="url" placeholder="https://" block />
      </bc-tabs-panel>
    </bc-tabs>
    <bc-text-field v-model:value="alt" :label="labels.imageAlt" :hint="labels.imageAltHint" block :class="['mb-4']" />
    <!-- equal widths, stacked on narrow screens (.bc-editor-dialog-actions in editor.vue) -->
    <bc-container :class="['bc-editor-dialog-actions']">
      <bc-btn block type="button" variant="outline" @click="$emit('update:visible', false)">{{ labels.cancel }}</bc-btn>
      <bc-btn v-if="!isComputerTab" block type="button" :disabled="!currentSrc" @click="insertChosen">{{ labels.imageInsert }}</bc-btn>
    </bc-container>
  </bc-dialog-box>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'
import BcCircularProgress from '../circular-progress/circular-progress.vue'
import BcContainer from '../container/container.vue'
import BcDialogBox from '../dialog-box/dialog-box.vue'
import BcTabs from '../tabs/tabs.vue'
import BcTabsPanel from '../tabs-panel/tabs-panel.vue'
import BcTextField from '../text-field/text-field.vue'
import BcUpload from '../upload/upload.vue'
import { isSafeUrl } from './sanitize.js'

// the image dialog of <bc-editor>: registered locally, not exported (no docs page or types of its own)
export default {
  name: 'BcEditorImageDialog',
  components: {
    BcBtn,
    BcCircularProgress,
    BcContainer,
    BcDialogBox,
    BcTabs,
    BcTabsPanel,
    BcTextField,
    BcUpload
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('editor-image-dialog'),
      tab: 0,
      url: '',
      alt: '',
      chosen: null,
      images: [],
      loading: false,
      loadError: false,
      // numbers the loads: only the latest answer counts
      loadCount: 0
    }
  },
  emits: [
    'update:visible',
    'apply',
    'upload'
  ],
  watch: {
    visible (value) {
      if (value) {
        this.url = ''
        this.alt = ''
        this.chosen = null
        this.load()
      }
    }
  },
  computed: {
    hasServer () {
      return typeof this.loadImages === 'function'
    },
    isComputerTab () {
      return this.tab === 0
    },
    isServerTab () {
      return this.hasServer && this.tab === 1
    },
    currentSrc () {
      const src = this.isServerTab ? this.chosen : this.url.trim()
      return src && isSafeUrl(src, true) ? src : null
    }
  },
  props: {
    labels: {
      type: Object,
      required: true
    },
    loadImages: {
      type: Function
    },
    maxFileSize: {
      type: Number
    },
    visible: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    load () {
      if (!this.hasServer) {
        return
      }
      const request = ++this.loadCount
      this.loading = true
      this.loadError = false
      Promise.resolve(this.loadImages()).then(images => {
        if (request === this.loadCount) {
          this.images = (Array.isArray(images) ? images : []).filter(image => image && image.src)
        }
      }).catch(() => {
        if (request === this.loadCount) {
          this.loadError = true
        }
      }).finally(() => {
        if (request === this.loadCount) {
          this.loading = false
        }
      })
    },
    choose (image) {
      this.chosen = image.src
      if (!this.alt && image.name) {
        this.alt = image.name
      }
    },
    insertChosen () {
      if (this.currentSrc) {
        this.$emit('apply', { src: this.currentSrc, alt: this.alt })
      }
    },
    // a file from the computer goes to the app (the upload-image event), which inserts it once it has a URL
    onFiles (files) {
      const file = files && Array.from(files).find(item => item.type.startsWith('image/'))
      if (file && !(this.maxFileSize && file.size > this.maxFileSize)) {
        this.$emit('upload', { file, alt: this.alt })
      }
    }
  }
}
</script>
<style>
.bc-editor-image-dialog-grid
{
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
  gap: 8px;
  max-height: 280px;
  overflow: auto;
  padding: 4px;
}

.bc-editor-image-dialog-grid .bc-editor-image-dialog-option
{
  aspect-ratio: 1 / 1;
  padding: 0;
  border: 2px solid transparent;
  background: none;
}

.bc-editor-image-dialog-grid .bc-editor-image-dialog-option img
{
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.bc-editor-image-dialog-grid .bc-editor-image-dialog-option.bc-editor-image-dialog-option-chosen
{
  border-color: var(--text-primary-outline);
}

.bc-app-theme-dark .bc-editor-image-dialog-grid .bc-editor-image-dialog-option.bc-editor-image-dialog-option-chosen
{
  border-color: var(--text-primary-outline-dark);
}

.bc-editor-image-dialog-grid .bc-editor-image-dialog-option:focus-visible
{
  box-shadow: 0 0 0 2px var(--bg-theme-light), 0 0 0 4px var(--text-theme-light);
}

.bc-app-theme-dark .bc-editor-image-dialog-grid .bc-editor-image-dialog-option:focus-visible
{
  box-shadow: 0 0 0 2px var(--bg-theme-dark), 0 0 0 4px var(--text-theme-dark);
}
</style>
