<template>
  <bc-container
    :data-upload="name"
    :inert="inert || loading"
    :block="block ? 'block' : 'inline-block'"
    :class="componentCssClasses"
    :style="componentStyle"
    @dragenter="onDragEnter"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
    @paste="onPaste"
    @focusout="onFocusOut">
    <!-- the native input only opens the file dialog and carries the chosen files for a plain form submit (synced with
         the list in syncInput()); the browse button is the control -->
    <input
      ref="input"
      type="file"
      :name="name"
      :accept="mimeTypes.join(',') || null"
      :multiple="multiple || directory ? true : null"
      :capture="capture || null"
      :webkitdirectory="directory ? true : null"
      :disabled="disabled"
      :class="['hidden']"
      tabindex="-1"
      aria-hidden="true"
      @change="onInputChange" />
    <!-- drop-zone: a dashed area for dragging files onto, with the browse button inside -->
    <bc-container v-if="dropZone" :class="dropZoneCssClasses" :style="dropZoneStyle">
      <slot name="drop-zone" :dragging="dragging" :browse="browse">
        <!-- bc-icon sizes itself inline in em, so the wrapper sets the size -->
        <span :class="[`${baseCss}-drop-zone-icon`, 'block', 'mb-2']" aria-hidden="true">
          <bc-icon :name="iconDropZone" :provider="iconProvider" :size="1" />
        </span>
        <span :class="['block', 'mb-3', `text-${size}`]" v-text="dragging ? currentLabels.dropActive : currentLabels.dropZone" />
      </slot>
      <bc-container :class="['flex', 'flex-wrap', 'justify-content-center', 'gap-2']">
        <bc-btn
          ref="browse"
          :aria-describedby="describedBy"
          :aria-invalid="isInvalid ? 'true' : null"
          :icon-provider="iconProvider"
          :icon-left="iconLeft"
          :icon-right="iconRight"
          :loading="loading"
          :disabled="disabled"
          :font-weight="labelsFontWeight"
          :uppercase="labelsUppercase"
          :size="size"
          :color="color"
          :variant="variant"
          :roundness="roundness"
          :elevation="elevation"
          @click="browse">{{ label }}</bc-btn>
        <bc-btn
          v-if="clearable && entries.length"
          :icon-provider="iconProvider"
          :icon-left="iconClearable"
          :disabled="disabled"
          :font-weight="labelsFontWeight"
          :uppercase="labelsUppercase"
          :size="size"
          :color="color"
          variant="ghost"
          :roundness="roundness"
          elevation="none"
          @click="clear">{{ currentLabels.clear }}</bc-btn>
      </bc-container>
    </bc-container>
    <!-- the button, with the clear button joined to it -->
    <bc-container v-else :class="innerWrapperCssClasses">
      <bc-table-layout role="none" y-align="middle">
        <bc-table-layout-row role="none">
          <bc-table-layout-cell role="none" x-align="left">
            <bc-btn
              ref="browse"
              block
              :aria-describedby="describedBy"
              :aria-invalid="isInvalid ? 'true' : null"
              :class="[clearable ? 'border-noround-right' : null]"
              :icon-provider="iconProvider"
              elevation="none"
              :roundness="roundness"
              :icon-left="iconLeft"
              :icon-right="iconRight"
              :loading="loading"
              :disabled="disabled"
              :font-weight="labelsFontWeight"
              :uppercase="labelsUppercase"
              :size="size"
              :color="color"
              :variant="variant"
              @click="browse">{{ label }}</bc-btn>
          </bc-table-layout-cell>
          <bc-table-layout-cell role="none" x-align="left" v-if="clearable" :class="[`${baseCss}-clearable-cell`]">
            <bc-btn
              block
              :aria-label="currentLabels.clear"
              :title="currentLabels.clear"
              :inert="!entries.length || loading"
              :disabled="disabled"
              :icon-provider="iconProvider"
              :icon="iconClearable"
              elevation="none"
              :roundness="roundness"
              :size="size"
              :color="color"
              :variant="variant"
              :class="['border-noround-left']"
              @click="clear" />
          </bc-table-layout-cell>
        </bc-table-layout-row>
      </bc-table-layout>
    </bc-container>
    <bc-text-field-label
      :id="`${id}-hint`"
      :text="shownHint"
      :truncate="false"
      :class="[isInvalid ? `${baseCss}-message` : null, dropZone ? 'text-left' : 'text-right', labelsUppercase ? 'uppercase' : null, 'mt-1', entries.length ? 'mb-1' : null, makeFontWeight(labelsFontWeight)]" />
    <span :class="['sr-only']" role="status" v-text="announcement" />
    <bc-card v-if="entries.length" :elevation="elevation">
      <bc-card-text>
        <!-- grid: a tile per file, the image itself or a big icon -->
        <bc-container v-if="fileListLayout === 'grid'" role="list" :class="[`${baseCss}-grid`, 'p-2']" :style="fileListStyle">
          <bc-container v-for="entry in entries" :key="entry.id" role="listitem" :class="tileCssClasses(entry)">
            <span :class="[`${baseCss}-tile-media`, 'flex', 'align-items-center', 'justify-content-center']">
              <img v-if="entry.preview && !entry.error" :src="entry.preview" alt="" :class="[`${baseCss}-tile-image`]" />
              <span v-else :class="[`${baseCss}-tile-icon`]">
                <bc-icon :name="entryIcon(entry)" :provider="entryIconProvider(entry)" :size="1" />
              </span>
            </span>
            <span :class="[`${baseCss}-tile-caption`, 'block', 'p-1']">
              <slot name="file" v-bind="slotScope(entry)">
                <span :class="['block', 'truncate']" :title="entry.name" v-text="entry.name" />
                <span :class="['block', 'truncate', 'opacity-75', 'text-xs']" :title="entryStatus(entry)" v-text="entryStatus(entry)" />
              </slot>
            </span>
            <span v-if="entry.status === 'uploading'" v-bind="progressAttrs(entry)" :class="progressCssClasses(entry)">
              <span :class="[`${baseCss}-progress-bar`]" :style="progressStyle(entry)" />
            </span>
            <span :class="[`${baseCss}-tile-actions`, 'flex', 'gap-1']">
              <button v-if="entry.status === 'failed'" type="button" :title="labelFor('retry', entry)" :aria-label="labelFor('retry', entry)" :class="[`${baseCss}-action`]" @click="retry(entry)">
                <bc-icon :name="iconRetry" :provider="iconProvider" />
              </button>
              <button v-if="isRemovable(entry)" type="button" :title="removeLabel(entry)" :aria-label="removeLabel(entry)" :class="[`${baseCss}-action`]" @click="removeEntry(entry)">
                <bc-icon :name="iconClearable" :provider="iconProvider" />
              </button>
            </span>
          </bc-container>
        </bc-container>
        <bc-list v-else divider :max-height="fileListMaxHeight">
          <bc-list-item v-for="entry in entries" :key="entry.id" :class="[`${baseCss}-file`, entry.error || entry.status === 'failed' ? makeUiColorVariant(colorFileTooBig, 'solid') : null]">
            <bc-list-item-icon>
              <bc-avatar v-if="entry.preview && !entry.error" tile block :size="fileListImageThumbnailSize" :elevation="elevation" :src="entry.preview" :border-width="0" />
              <bc-icon v-else :name="entryIcon(entry)" :provider="entryIconProvider(entry)" />
            </bc-list-item-icon>
            <bc-list-item-content>
              <slot name="file" v-bind="slotScope(entry)">
                <bc-list-item-content-title>{{ entry.name }}</bc-list-item-content-title>
                <bc-list-item-content-sub-title :class="['opacity-75']">{{ entryStatus(entry) }}</bc-list-item-content-sub-title>
              </slot>
              <span v-if="entry.status === 'uploading'" v-bind="progressAttrs(entry)" :class="progressCssClasses(entry)">
                <span :class="[`${baseCss}-progress-bar`]" :style="progressStyle(entry)" />
              </span>
            </bc-list-item-content>
            <bc-list-item-icon v-if="entry.status === 'failed'">
              <button type="button" :title="labelFor('retry', entry)" :aria-label="labelFor('retry', entry)" :class="[`${baseCss}-action`]" @click="retry(entry)">
                <bc-icon :name="iconRetry" :provider="iconProvider" />
              </button>
            </bc-list-item-icon>
            <bc-list-item-icon v-if="isRemovable(entry)">
              <button type="button" :title="removeLabel(entry)" :aria-label="removeLabel(entry)" :class="[`${baseCss}-action`]" @click="removeEntry(entry)">
                <bc-icon :name="iconClearable" :provider="iconProvider" />
              </button>
            </bc-list-item-icon>
          </bc-list-item>
        </bc-list>
      </bc-card-text>
    </bc-card>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import BcAvatar from '../avatar/avatar.vue'
import BcBtn from '../btn/btn.vue'
import BcCard from '../card/card.vue'
import BcCardText from '../card-text/card-text.vue'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'
import BcList from '../list/list.vue'
import BcListItem from '../list-item/list-item.vue'
import BcListItemContent from '../list-item-content/list-item-content.vue'
import BcListItemContentSubTitle from '../list-item-content-sub-title/list-item-content-sub-title.vue'
import BcListItemContentTitle from '../list-item-content-title/list-item-content-title.vue'
import BcListItemIcon from '../list-item-icon/list-item-icon.vue'
import BcTableLayout from '../table-layout/table-layout.vue'
import BcTableLayoutCell from '../table-layout-cell/table-layout-cell.vue'
import BcTableLayoutRow from '../table-layout-row/table-layout-row.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'
import { DEFAULT_FILE_ICONS, droppedFiles, fileKey, fileKind, formatBytes, isAllowedType, resizeImage } from './files.js'

const DEFAULT_LABELS = {
  clear: 'Remove all files',
  remove: 'Remove {name}',
  cancel: 'Cancel the upload of {name}',
  retry: 'Upload {name} again',
  progress: 'Uploading {name}',
  dropZone: 'Drag and drop files here, or paste them',
  dropActive: 'Drop the files to add them',
  tooBig: 'Too big: at most {max}',
  notAllowed: 'This type of file is not accepted',
  tooMany: 'Not added: at most {max} files',
  added: 'Files added: {count}',
  notAdded: 'Not added: {name}, {message}',
  uploading: 'Uploading…',
  uploaded: 'Uploaded',
  failed: 'Upload failed'
}

let entryCount = 0

export default {
  name: 'BcUpload',
  components: {
    BcAvatar,
    BcBtn,
    BcCard,
    BcCardText,
    BcContainer,
    BcIcon,
    BcList,
    BcListItem,
    BcListItemContent,
    BcListItemContentSubTitle,
    BcListItemContentTitle,
    BcListItemIcon,
    BcTableLayout,
    BcTableLayoutCell,
    BcTableLayoutRow,
    BcTextFieldLabel
  },
  mixins: [
    methods,
    validation
  ],
  // the validation mixin checks every change (choosing files is complete at once), not only on leaving the field
  validatesOnChange: true,
  data () {
    return {
      id: `bc-upload-${this.uuid()}`,
      baseCss: this.componentBaseCss('upload'),
      // the files in the list: { id, file, name, sourceKey, preview, error, status, progress, uploadError, controller };
      // error: why a file wasn't added (it stays in the list, out of the v-model, until removed); status: null,
      // 'queued', 'uploading', 'done' or 'failed'
      entries: [],
      // the last array emitted as update:files, so the files prop coming back isn't read as a change from outside
      lastEmitted: null,
      dragging: false,
      announcement: '',
      // whether uploads ran since the queue was last empty (upload-complete is emitted when it empties)
      uploadBatch: false
    }
  },
  emits: [
    'update:files',
    'files',
    'clear',
    'reject',
    'upload-start',
    'upload-success',
    'upload-error',
    'upload-complete'
  ],
  watch: {
    files (value) {
      if (value !== this.lastEmitted) {
        this.setFiles(value)
      }
    }
  },
  computed: {
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    currentFileIcons () {
      return {
        ...DEFAULT_FILE_ICONS,
        ...this.fileIcons
      }
    },
    // the files in the v-model: those that were added (no error)
    acceptedFiles () {
      return this.entries.filter(entry => !entry.error).map(entry => entry.file)
    },
    validationValue () {
      return this.acceptedFiles
    },
    isLocked () {
      return this.disabled || this.inert || this.loading
    },
    describedBy () {
      return this.shownHint ? `${this.id}-hint` : null
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.block ? null : ['inline-block', 'align-middle'],
        this.disabled && !this.inert ? 'disabled' : null,
        this.dragging ? `${this.baseCss}-dragging` : null,
        this.isInvalid ? `${this.baseCss}-invalid` : null,
        'select-none'
      ]
    },
    innerWrapperCssClasses () {
      return [
        `${this.baseCss}-button-wrapper`,
        this.makeElevation(this.elevation),
        this.makeBorderRadius(this.roundness)
      ]
    },
    dropZoneCssClasses () {
      return [
        `${this.baseCss}-drop-zone`,
        this.makeBorderRadius(this.roundness === 'full' ? 'lg' : this.roundness),
        'flex',
        'flex-column',
        'align-items-center',
        'justify-content-center',
        'text-center',
        'p-4'
      ]
    },
    dropZoneStyle () {
      return {
        minHeight: this.dropZoneHeight
      }
    },
    fileListStyle () {
      return {
        '--bc-upload-tile-size': this.fileTileSize,
        maxHeight: this.fileListMaxHeight
      }
    },
    componentStyle () {
      return {
        width: this.width
      }
    }
  },
  props: {
    autoUpload: {
      type: Boolean,
      default: true
    },
    block: {
      type: Boolean,
      default: true
    },
    capture: {
      type: String
    },
    clearable: {
      type: Boolean,
      default: true
    },
    color: {
      type: String,
      default: 'primary'
    },
    colorFileTooBig: {
      type: String,
      default: 'danger'
    },
    directory: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    dropZone: {
      type: Boolean,
      default: false
    },
    dropZoneHeight: {
      type: String,
      default: '180px'
    },
    elevation: {
      type: String,
      default: 'md'
    },
    fileIcons: {
      type: Object,
      default () {
        return {}
      }
    },
    fileListImageThumbnailSize: {
      type: String,
      default: '48px'
    },
    fileListLayout: {
      type: String,
      default: 'list'
    },
    fileListMaxHeight: {
      type: String
    },
    fileTileSize: {
      type: String,
      default: '120px'
    },
    files: {
      type: Array
    },
    hint: {
      type: String
    },
    iconClearable: {
      type: String,
      default: 'close-circle'
    },
    iconDropZone: {
      type: String,
      default: 'cloud-upload-outline'
    },
    iconFile: {
      type: String,
      default: 'file'
    },
    iconFileTooBig: {
      type: String,
      default: 'alert'
    },
    iconLeft: {
      type: String
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    iconRetry: {
      type: String,
      default: 'refresh'
    },
    iconRight: {
      type: String
    },
    imageQuality: {
      type: Number,
      default: 0.85
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: String,
      default: 'Choose File...'
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    labelsFontWeight: {
      type: String,
      default: 'normal'
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    loading: {
      type: Boolean,
      default: false
    },
    maxFileSize: {
      type: Number
    },
    maxFiles: {
      type: Number
    },
    maxImageDimension: {
      type: Number
    },
    messageFileTooBig: {
      type: String
    },
    mimeTypes: {
      type: Array,
      default () {
        return []
      }
    },
    multiple: {
      type: Boolean,
      default: false
    },
    name: {
      type: String
    },
    parallelUploads: {
      type: Number,
      default: 3
    },
    roundness: {
      type: String,
      default: 'full'
    },
    size: {
      type: String,
      default: 'sm'
    },
    sizes: {
      type: Array,
      default () {
        return [
          'Bytes',
          'KB',
          'MB',
          'GB',
          'TB',
          'PB',
          'EB',
          'ZB',
          'YB'
        ]
      }
    },
    upload: {
      type: Function
    },
    variant: {
      type: String,
      default: 'solid'
    },
    width: {
      type: String
    }
  },
  created () {
    if (this.files && this.files.length) {
      this.setFiles(this.files)
    }
  },
  mounted () {
    this.syncInput()
  },
  beforeUnmount () {
    this.entries.forEach(entry => this.releaseEntry(entry))
  },
  methods: {
    // opens the file dialog
    browse () {
      if (!this.isLocked) {
        this.$refs.input.click()
      }
    },
    focus () {
      const browse = this.$refs.browse
      if (browse && browse.$el) {
        browse.$el.focus()
      }
    },
    validate () {
      return this.validateRules()
    },
    // a copy of the files in the v-model
    getFiles () {
      return [...this.acceptedFiles]
    },
    // removes every file (uploads running are cancelled)
    clear () {
      const hadFiles = this.acceptedFiles.length > 0
      this.entries.forEach(entry => this.releaseEntry(entry))
      this.entries = []
      if (hadFiles) {
        this.emitFiles()
      } else {
        this.syncInput()
      }
      this.$emit('clear', this.toFileList([]))
    },
    // starts the upload of every file not uploaded yet (with auto-upload off, or again after failures)
    uploadAll () {
      if (!this.upload) {
        return
      }
      this.entries
        .filter(entry => !entry.error && (entry.status === null || entry.status === 'failed'))
        .forEach(entry => {
          entry.status = 'queued'
        })
      this.processQueue()
    },
    retry (entry) {
      entry.status = 'queued'
      entry.uploadError = null
      this.processQueue()
    },
    onInputChange () {
      const input = this.$refs.input
      const items = Array.from(input.files || []).map(file => ({ file, path: file.webkitRelativePath || null }))
      this.addFiles(items)
    },
    // adds files ({ file, path } or File): images shrunk first (max-image-dimension), then checked; files that fail a
    // check stay in the list with the reason and are emitted as reject, the others go into the v-model
    addFiles (items) {
      if (this.isLocked || !items.length) {
        return Promise.resolve()
      }
      const sources = items.map(item => item instanceof File ? { file: item, path: null } : item)
      return Promise.all(sources.map(source => {
        return resizeImage(source.file, this.maxImageDimension, this.imageQuality)
          .then(file => ({ file, path: source.path, sourceKey: fileKey(source.file) }))
      })).then(prepared => {
        if (!this.multiple && !this.directory) {
          this.entries.forEach(entry => this.releaseEntry(entry))
          this.entries = []
        }
        const known = new Set(this.entries.filter(entry => !entry.error).map(entry => entry.sourceKey))
        const max = this.multiple || this.directory ? this.maxFiles : 1
        let count = this.acceptedFiles.length
        const added = []
        prepared.forEach(({ file, path, sourceKey }) => {
          if (known.has(sourceKey)) {
            return
          }
          known.add(sourceKey)
          let error = null
          if (!isAllowedType(file, this.mimeTypes)) {
            error = 'notAllowed'
          } else if (this.maxFileSize && file.size > this.maxFileSize) {
            error = 'tooBig'
          } else if (max && count >= max) {
            error = 'tooMany'
          }
          if (!error) {
            count++
          }
          added.push(this.makeEntry(file, path, sourceKey, error))
        })
        this.entries.push(...added)
        const accepted = added.filter(entry => !entry.error)
        const rejected = added.filter(entry => entry.error)
        if (rejected.length) {
          this.$emit('reject', rejected.map(entry => ({ file: entry.file, reason: entry.error, message: this.errorMessage(entry.error) })))
        }
        this.announce([
          accepted.length ? this.currentLabels.added.replace('{count}', accepted.length) : null,
          ...rejected.map(entry => this.currentLabels.notAdded.replace('{name}', entry.name).replace('{message}', this.errorMessage(entry.error)))
        ].filter(Boolean).join('. '))
        if (accepted.length) {
          this.emitFiles()
          if (this.upload && this.autoUpload) {
            accepted.forEach(entry => {
              entry.status = 'queued'
            })
            this.processQueue()
          }
        } else {
          this.syncInput()
        }
      })
    },
    makeEntry (file, path, sourceKey, error) {
      return {
        id: ++entryCount,
        file,
        name: path || file.name,
        sourceKey: sourceKey || fileKey(file),
        preview: !error && fileKind(file) === 'image' && typeof URL !== 'undefined' ? URL.createObjectURL(file) : null,
        error,
        status: null,
        progress: null,
        uploadError: null,
        controller: null
      }
    },
    // the v-model set from outside: its files are listed as they are (no checks); files already listed keep their entry
    setFiles (files) {
      const list = Array.from(files || [])
      const kept = []
      list.forEach(file => {
        const entry = this.entries.find(item => item.file === file && !item.error)
        kept.push(entry || this.makeEntry(file, null, null, null))
      })
      this.entries.filter(entry => !kept.includes(entry)).forEach(entry => this.releaseEntry(entry))
      this.entries = kept
      this.lastEmitted = files
      this.$nextTick(() => this.syncInput())
    },
    removeEntry (entry) {
      const wasAccepted = !entry.error
      this.releaseEntry(entry)
      this.entries = this.entries.filter(item => item !== entry)
      if (wasAccepted) {
        this.emitFiles()
      }
      if (!this.entries.length) {
        this.$emit('clear', this.toFileList([]))
      }
      this.processQueue()
      // the removed button had the focus: give it to the browse button
      this.$nextTick(() => {
        if (!this.$el.contains(document.activeElement)) {
          this.focus()
        }
      })
    },
    // cancels a running upload and frees the preview's object URL
    releaseEntry (entry) {
      if (entry.controller) {
        entry.controller.abort()
        entry.controller = null
      }
      if (entry.preview) {
        URL.revokeObjectURL(entry.preview)
        entry.preview = null
      }
    },
    emitFiles () {
      const files = this.acceptedFiles
      this.lastEmitted = files
      this.$emit('update:files', files)
      this.$emit('files', this.toFileList(files))
      this.syncInput()
    },
    toFileList (files) {
      try {
        const transfer = new DataTransfer()
        files.forEach(file => transfer.items.add(file))
        return transfer.files
      } catch (error) {
        return files
      }
    },
    // the native input holds the listed files, so a plain form submit sends what the list shows
    syncInput () {
      const input = this.$refs.input
      if (!input) {
        return
      }
      const files = this.acceptedFiles
      if (!files.length) {
        input.value = ''
        return
      }
      const list = this.toFileList(files)
      if (typeof FileList !== 'undefined' && list instanceof FileList) {
        input.files = list
      }
    },
    // starts queued uploads up to parallel-uploads; upload-complete once nothing is queued or running
    processQueue () {
      if (!this.upload) {
        return
      }
      const running = this.entries.filter(entry => entry.status === 'uploading').length
      const queued = this.entries.filter(entry => entry.status === 'queued')
      queued.slice(0, Math.max(0, this.parallelUploads - running)).forEach(entry => this.startUpload(entry))
      if (!running && !queued.length && this.uploadBatch) {
        this.uploadBatch = false
        const done = this.entries.filter(entry => entry.status === 'done')
        const failed = this.entries.filter(entry => entry.status === 'failed')
        this.$emit('upload-complete', {
          uploaded: done.map(entry => entry.file),
          failed: failed.map(entry => entry.file)
        })
      }
    },
    // the upload prop does the work: upload(file, { signal, onProgress }) returns a Promise; onProgress takes
    // (loaded, total) or a fraction from 0 to 1, and without it the bar runs indeterminate
    startUpload (entry) {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
      entry.status = 'uploading'
      entry.progress = null
      entry.uploadError = null
      entry.controller = controller
      this.uploadBatch = true
      const isCurrent = () => this.entries.includes(entry) && entry.controller === controller
      const onProgress = (loaded, total) => {
        if (!isCurrent()) {
          return
        }
        const fraction = total ? loaded / total : (loaded > 1 ? loaded / 100 : loaded)
        entry.progress = Math.round(Math.min(1, Math.max(0, Number(fraction) || 0)) * 100)
      }
      this.$emit('upload-start', { file: entry.file })
      Promise.resolve()
        .then(() => this.upload(entry.file, { signal: controller ? controller.signal : null, onProgress }))
        .then(response => {
          if (!isCurrent()) {
            return
          }
          entry.status = 'done'
          entry.progress = 100
          entry.controller = null
          this.$emit('upload-success', { file: entry.file, response })
          this.announce(`${entry.name}: ${this.currentLabels.uploaded}`)
        }, error => {
          if (!isCurrent()) {
            return
          }
          entry.status = 'failed'
          entry.controller = null
          entry.uploadError = error && error.message ? error.message : null
          this.$emit('upload-error', { file: entry.file, error })
          this.announce(`${entry.name}: ${entry.uploadError || this.currentLabels.failed}`)
        })
        .then(() => this.processQueue())
    },
    errorMessage (error) {
      if (error === 'tooBig') {
        return this.messageFileTooBig || this.currentLabels.tooBig.replace('{max}', formatBytes(this.maxFileSize, this.sizes))
      }
      return this.currentLabels[error].replace('{max}', this.maxFiles || 1)
    },
    entryStatus (entry) {
      if (entry.error) {
        return this.errorMessage(entry.error)
      }
      const size = formatBytes(entry.file.size, this.sizes)
      const status = {
        queued: this.currentLabels.uploading,
        uploading: entry.progress === null ? this.currentLabels.uploading : `${this.currentLabels.uploading} ${entry.progress}%`,
        done: this.currentLabels.uploaded,
        failed: entry.uploadError || this.currentLabels.failed
      }[entry.status]
      return status ? `${size} · ${status}` : size
    },
    entryIcon (entry) {
      if (entry.error) {
        return this.iconFileTooBig
      }
      return this.currentFileIcons[fileKind(entry.file)] || this.iconFile
    },
    // the built-in kind icons are mdi's; a file-icons entry or the generic icons follow icon-provider
    entryIconProvider (entry) {
      const kind = fileKind(entry.file)
      return !entry.error && kind && !this.fileIcons[kind] ? 'mdi' : this.iconProvider
    },
    isRemovable (entry) {
      return this.clearable || !!entry.error || entry.status === 'uploading' || entry.status === 'queued'
    },
    removeLabel (entry) {
      return this.labelFor(entry.status === 'uploading' ? 'cancel' : 'remove', entry)
    },
    labelFor (key, entry) {
      return this.currentLabels[key].replace('{name}', entry.name)
    },
    slotScope (entry) {
      return {
        file: entry.file,
        name: entry.name,
        size: formatBytes(entry.file.size, this.sizes),
        status: entry.status,
        progress: entry.progress,
        error: entry.error ? this.errorMessage(entry.error) : entry.uploadError,
        preview: entry.preview,
        remove: () => this.removeEntry(entry),
        retry: () => this.retry(entry)
      }
    },
    tileCssClasses (entry) {
      return [
        `${this.baseCss}-tile`,
        entry.error || entry.status === 'failed' ? this.makeUiColorVariant(this.colorFileTooBig, 'solid') : `${this.baseCss}-tile-plain`,
        'relative',
        'flex',
        'flex-column',
        'border-round-md',
        'overflow-hidden'
      ]
    },
    progressAttrs (entry) {
      return {
        role: 'progressbar',
        'aria-label': this.labelFor('progress', entry),
        'aria-valuemin': 0,
        'aria-valuemax': 100,
        'aria-valuenow': entry.progress === null ? null : entry.progress
      }
    },
    progressCssClasses (entry) {
      return [
        `${this.baseCss}-progress`,
        entry.progress === null ? `${this.baseCss}-progress-indeterminate` : null,
        this.makeUiColorVariant(this.color, 'soft'),
        'block',
        'relative',
        'overflow-hidden'
      ]
    },
    progressStyle (entry) {
      return entry.progress === null ? null : { transform: `scaleX(${entry.progress / 100})` }
    },
    // emptied first, so the same text is announced again
    announce (text) {
      this.announcement = ''
      if (text) {
        this.$nextTick(() => {
          this.announcement = text
        })
      }
    },
    hasFiles ($event) {
      const types = $event.dataTransfer ? Array.from($event.dataTransfer.types || []) : []
      return types.includes('Files')
    },
    onDragEnter ($event) {
      if (!this.isLocked && this.hasFiles($event)) {
        $event.preventDefault()
        this.dragging = true
      }
    },
    onDragOver ($event) {
      if (!this.isLocked && this.hasFiles($event)) {
        $event.preventDefault()
        $event.dataTransfer.dropEffect = 'copy'
        this.dragging = true
      }
    },
    // leaving for one of its own elements isn't leaving
    onDragLeave ($event) {
      if (!$event.relatedTarget || !this.$el.contains($event.relatedTarget)) {
        this.dragging = false
      }
    },
    onDrop ($event) {
      this.dragging = false
      if (this.isLocked || !this.hasFiles($event)) {
        return
      }
      $event.preventDefault()
      droppedFiles($event.dataTransfer).then(items => this.addFiles(items))
    },
    // files pasted while the focus is in the field (e.g. a screenshot)
    onPaste ($event) {
      const files = $event.clipboardData ? Array.from($event.clipboardData.files || []) : []
      if (this.isLocked || !files.length) {
        return
      }
      $event.preventDefault()
      this.addFiles(files)
    },
    // the focus left the whole field; the file dialog takes the window's focus, which isn't leaving
    onFocusOut ($event) {
      if ($event.relatedTarget && this.$el.contains($event.relatedTarget)) {
        return
      }
      setTimeout(() => {
        if (document.hasFocus() && !this.$el.contains(document.activeElement)) {
          this.onValidationBlur()
        }
      })
    }
  }
}
</script>
<style>
.bc-upload .bc-upload-action
{
  display: inline-flex;
  background: none;
  border: 0;
  color: inherit;
  font: inherit;
  line-height: 1;
  padding: 0;
  cursor: pointer;
}

.bc-upload .bc-upload-action:focus-visible
{
  border-radius: 2px;
  box-shadow: 0 0 0 2px currentColor;
}

.bc-upload .bc-upload-clearable-cell
{
  width: var(--icon-cell-width);
}

.bc-upload .bc-upload-message
{
  color: var(--text-field-color-error);
}

.bc-upload.bc-upload-dragging .bc-upload-button-wrapper
{
  box-shadow: 0 0 0 2px currentColor;
}

/* the drop zone: a dashed area in the text color, tinted while files are dragged over it */
.bc-upload .bc-upload-drop-zone
{
  border: 2px dashed currentColor;
  border-color: color-mix(in srgb, currentColor 35%, transparent);
  transition: border-color 0.15s, background-color 0.15s;
}

.bc-upload.bc-upload-dragging .bc-upload-drop-zone
{
  border-color: currentColor;
  background-color: color-mix(in srgb, currentColor 8%, transparent);
}

.bc-upload.bc-upload-invalid .bc-upload-drop-zone
{
  border-color: var(--text-field-color-error);
}

.bc-upload .bc-upload-drop-zone-icon
{
  font-size: 3em;
  opacity: 0.6;
}

/* the upload progress: a thin bar, scaled to the progress, or sweeping while the progress is unknown */
.bc-upload .bc-upload-progress
{
  height: 4px;
  margin-top: 0.375rem;
  border-radius: 2px;
}

.bc-upload .bc-upload-progress-bar
{
  position: absolute;
  inset: 0;
  background: currentColor;
  transform-origin: left;
  transition: transform 0.2s;
}

.bc-upload .bc-upload-progress-indeterminate .bc-upload-progress-bar
{
  width: 40%;
  animation: bc-upload-sweep 1.2s ease-in-out infinite;
}

@keyframes bc-upload-sweep
{
  from
  {
    transform: translateX(-100%);
  }

  to
  {
    transform: translateX(250%);
  }
}

@media (prefers-reduced-motion: reduce)
{
  .bc-upload .bc-upload-progress-indeterminate .bc-upload-progress-bar
  {
    width: 100%;
    opacity: 0.5;
    animation: none;
  }
}

/* grid: tiles of thumbnails */
.bc-upload .bc-upload-grid
{
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(var(--bc-upload-tile-size), 1fr));
  gap: 0.5rem;
  overflow: auto;
}

.bc-upload .bc-upload-tile-plain
{
  background: rgba(0, 0, 0, 0.04);
}

.bc-app-theme-dark .bc-upload .bc-upload-tile-plain
{
  background: rgba(255, 255, 255, 0.06);
}

.bc-upload .bc-upload-tile-media
{
  aspect-ratio: 1;
  overflow: hidden;
}

.bc-upload .bc-upload-tile-image
{
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.bc-upload .bc-upload-tile-icon
{
  font-size: 2.5em;
  opacity: 0.7;
}

.bc-upload .bc-upload-tile .bc-upload-progress
{
  margin: 0 0.25rem 0.25rem;
}

.bc-upload .bc-upload-tile-actions
{
  position: absolute;
  top: 0.25rem;
  right: 0.25rem;
}

.bc-upload .bc-upload-tile-actions .bc-upload-action
{
  padding: 0.125rem;
  border-radius: 50%;
  color: #fff;
  background: rgba(0, 0, 0, 0.55);
}

@media (prefers-reduced-motion: reduce)
{
  .bc-upload .bc-upload-drop-zone,
  .bc-upload .bc-upload-progress-bar
  {
    transition: none;
  }
}
</style>
