<template>
  <bc-container :id="id" :inert="inert" :class="componentCssClasses" @focusout="onFocusOut" @keydown="onRootKeyDown">
    <!-- full screen: the page under the editor doesn't scroll -->
    <span v-if="currentFullscreen" v-scroll-lock hidden />
    <bc-container v-if="label" :id="labelId" :class="labelCssClasses" @click="focus">{{ label }}</bc-container>
    <bc-container :class="frameCssClasses">
      <!-- the toolbar: each tool keeps its Tab stop, Left/Right move between them, Escape goes back to the text (Alt+F10 comes here) -->
      <bc-container
        v-if="toolbarGroups.length"
        ref="toolbar"
        role="toolbar"
        :aria-label="currentLabels.toolbar"
        :aria-controls="areaId"
        :inert="!isEditable || currentMode === 'code'"
        :class="toolbarCssClasses"
        @keydown="onToolbarKeyDown">
        <template v-for="(group, groupIndex) in toolbarGroups" :key="groupIndex">
        <!-- groups that don't fit (toolbar-overflow 'more') come after the more button, on a row of their own while it is open -->
        <bc-container
          v-show="groupIndex < visibleGroupCount || moreOpen"
          :data-group="groupIndex"
          :class="[`${baseCss}-group`, groupIndex >= visibleGroupCount ? `${baseCss}-group-more` : null]">
          <template v-for="(segment, segmentIndex) in group" :key="segmentIndex">
            <bc-btn-group
              v-if="segment.type === 'buttons' || segment.type === 'align'"
              :exclusive="segment.type === 'align'"
              :aria-label="segment.type === 'align' ? currentLabels.alignment : null"
              :buttons="segment.buttons"
              :selection="segmentSelection(segment)"
              :color="color"
              :variant="variant"
              :selected-variant="selectedVariant"
              :size="size"
              elevation="none"
              roundness="md"
              :class="[`${baseCss}-btn-group`]"
              @update:selection="onSegmentSelection(segment, $event)" />
            <bc-dropdown
              v-else-if="segment.type === 'dropdown'"
              :title="segment.tool.label"
              :icon="segment.tool.icon"
              :items="dropdownItems(segment.tool)"
              :value="dropdownValue(segment.tool)"
              :visible-items="Math.min(dropdownItems(segment.tool).length, 9)"
              :width="{ zoom: '130px', size: '140px', 'line-height': '130px', case: '170px' }[segment.tool.name] || '170px'"
              :class="[`${baseCss}-dropdown`]"
              @update:value="onDropdown(segment.tool, $event)" />
            <!-- the color box shows the tool's icon; a picked color is applied to the selection -->
            <bc-color-picker
              v-else-if="segment.type === 'color'"
              v-model:value="colors[segment.tool.name]"
              :label="false"
              :icon="segment.tool.icon"
              :icon-provider="iconProvider"
              :labels="{ open: segment.tool.label }"
              :swatches="swatches"
              icon-size="sm"
              size="24px"
              roundness="md"
              elevation="none"
              :class="[`${baseCss}-color-picker`]"
              :style="{ '--bc-editor-color-icon': iconColorOn(colors[segment.tool.name]) }"
              @change="runTool(segment.tool)" />
          </template>
        </bc-container>
        <template v-if="groupIndex === visibleGroupCount - 1 && visibleGroupCount < toolbarGroups.length">
          <bc-btn
            ref="more"
            type="button"
            icon="dots-horizontal"
            :icon-provider="iconProvider"
            :aria-label="currentLabels.more"
            :title="currentLabels.more"
            :aria-expanded="moreOpen ? 'true' : 'false'"
            :color="color"
            :variant="moreOpen ? selectedVariant : variant"
            :size="size"
            elevation="none"
            roundness="md"
            :class="[`${baseCss}-more`]"
            @click="moreOpen = !moreOpen" />
          <span v-if="moreOpen" :class="[`${baseCss}-more-break`]" />
        </template>
        </template>
      </bc-container>
      <!-- the visible area scrolls; the text inside it is zoomed (zoom only changes the view) -->
      <bc-container v-show="currentMode === 'visual'" ref="viewport" :class="[`${baseCss}-viewport`, resizable ? `${baseCss}-resizable` : null]" :style="viewportStyle">
        <div
          ref="area"
          :id="areaId"
          role="textbox"
          aria-multiline="true"
          :contenteditable="isEditable ? 'true' : 'false'"
          :aria-labelledby="label ? labelId : null"
          :aria-label="label ? null : currentLabels.area"
          :aria-describedby="hint ? hintId : null"
          :aria-readonly="readonly ? 'true' : null"
          :aria-disabled="disabled ? 'true' : null"
          :aria-placeholder="placeholder || null"
          :data-placeholder="placeholder || null"
          :spellcheck="spellcheck ? 'true' : 'false'"
          :class="areaCssClasses"
          :style="areaStyle"
          @input="onInput"
          @keydown="onAreaKeyDown"
          @paste="onPaste"
          @focus="onAreaFocus"
          @blur="$emit('blur', $event)" />
      </bc-container>
      <textarea
        v-if="codeView"
        v-show="currentMode === 'code'"
        ref="code"
        :id="codeId"
        :value="codeText"
        :readonly="!isEditable"
        :aria-label="currentLabels.code"
        spellcheck="false"
        :class="[`${baseCss}-code`, resizable ? `${baseCss}-resizable` : null]"
        :style="viewportStyle"
        @input="onCodeInput" />
      <bc-container v-if="codeView || $slots.footer" :class="[`${baseCss}-footer`, 'flex', 'align-items-center']">
        <slot name="footer" />
        <!-- visual / HTML: the WAI-ARIA tabs pattern (one Tab stop, arrows switch) -->
        <bc-container v-if="codeView" role="tablist" :aria-label="currentLabels.modes" :class="[`${baseCss}-modes`, 'ml-auto', 'flex']">
          <button
            v-for="mode in modes"
            :key="mode"
            :ref="`mode-${mode}`"
            type="button"
            role="tab"
            :aria-selected="currentMode === mode ? 'true' : 'false'"
            :aria-controls="mode === 'visual' ? areaId : codeId"
            :tabindex="currentMode === mode ? 0 : -1"
            :class="[`${baseCss}-mode`, currentMode === mode ? `${baseCss}-mode-selected` : null]"
            @click="setMode(mode)"
            @keydown="onModeKeyDown">{{ mode === 'visual' ? currentLabels.visual : currentLabels.code }}</button>
        </bc-container>
      </bc-container>
    </bc-container>
    <bc-container v-if="hint" :id="hintId" :class="[`${baseCss}-hint`, 'text-xs', 'opacity-70', 'mt-1']">{{ hint }}</bc-container>
    <input v-if="name" type="hidden" :name="name" :value="lastEmitted" />
    <bc-editor-link-dialog
      v-model:visible="linkDialogVisible"
      :labels="currentLabels"
      :link="linkData"
      @apply="applyLink"
      @remove="removeLink" />
    <bc-editor-characters-dialog
      v-model:visible="charactersDialogVisible"
      :labels="currentLabels"
      :characters="characters || defaultCharacters"
      @apply="insertCharacter" />
    <bc-editor-image-dialog
      v-model:visible="imageDialogVisible"
      :labels="currentLabels"
      :load-images="loadImages"
      :max-file-size="maxImageSize"
      @apply="onImageApply"
      @upload="onImageUpload" />
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtnGroup from '../btn-group/btn-group.vue'
import BcColorPicker from '../color-picker/color-picker.vue'
import BcContainer from '../container/container.vue'
import BcDropdown from '../dropdown/dropdown.vue'
import BcIcon from '../icon/icon.vue'
import BcBtn from '../btn/btn.vue'
import BcEditorCharactersDialog from './editor-characters-dialog.vue'
import BcEditorImageDialog from './editor-image-dialog.vue'
import BcEditorLinkDialog from './editor-link-dialog.vue'
import { DEFAULT_CHARACTERS, DEFAULT_FONTS, DEFAULT_LINE_HEIGHTS, DEFAULT_SIZES, LETTER_CASES, STYLES, changeCase, firstFontFamily, resolveTool } from './tools.js'
import { sanitizeHTML } from './sanitize.js'
import { compactHTML, formatHTML } from './format.js'
import { matchesShortcut, parseShortcut, shortcutKeys } from '../command-palette/search.js'
import { parseColor } from '../color-picker/colors.js'
import ScrollLock from '../../directives/scroll-lock.js'

// the default toolbars: every built-in tool
const DEFAULT_TOOLBARS = [
  { items: ['undo', 'redo', 'print', 'zoom', 'fullscreen'] },
  { items: ['cut', 'copy', 'paste', 'paste-text'] },
  { items: ['bold', 'italic', 'underline', 'strike', 'superscript', 'subscript', 'code'] },
  { items: ['color', 'highlight'] },
  { items: ['align-left', 'align-center', 'align-right', 'align-justify'] },
  { items: ['style', 'font', 'size'] },
  { items: ['line-height', 'case'] },
  { items: ['bullet-list', 'ordered-list', 'outdent', 'indent'] },
  { items: ['link', 'image', 'characters', 'horizontal-line', 'clear'] }
]

const DEFAULT_ZOOM_LEVELS = [50, 75, 90, 100, 125, 150, 200]

const DEFAULT_LABELS = {
  toolbar: 'Formatting',
  area: 'Text',
  alignment: 'Alignment',
  modes: 'Editor mode',
  visual: 'Visual',
  code: 'HTML',
  cancel: 'Cancel',
  linkTitle: 'Link',
  linkUrl: 'Address',
  linkText: 'Text',
  linkTarget: 'Open in',
  linkTargetSelf: 'The same window',
  linkTargetBlank: 'A new window',
  linkPreview: 'Preview',
  linkInsert: 'Insert',
  linkUpdate: 'Update',
  linkRemove: 'Remove link',
  imageTitle: 'Insert image',
  imageComputer: 'Computer',
  imageServer: 'Library',
  imageUrl: 'Address',
  imageChoose: 'Choose an image',
  imageLoading: 'Loading images',
  imageLoadError: 'The images could not be loaded.',
  imageNone: 'No images yet.',
  imageAlt: 'Alternative text',
  imageAltHint: 'Describes the image for people who can\'t see it',
  imageInsert: 'Insert',
  charactersTitle: 'Special characters',
  noBreakSpace: 'No-break space',
  more: 'More tools'
}

// the space a group takes besides its own width (margin + gap), and the more button's width with its gap
const GROUP_SPACING = 6
const MORE_BUTTON_SPACE = 40

// the first colors of the color tools
const DEFAULT_COLORS = {
  color: '#d32f2f',
  highlight: '#fff176'
}

const DEFAULT_SWATCHES = ['#000000', '#5f6368', '#d32f2f', '#f57c00', '#fbc02d', '#388e3c', '#1976d2', '#7b1fa2', '#ffffff', '#ffcdd2', '#ffe0b2', '#fff176', '#c8e6c9', '#bbdefb', '#e1bee7']

const MODES = ['visual', 'code']

// blocks the text style dropdown recognizes (others count as normal text)
const BLOCK_TAGS = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'pre', 'li', 'div']

const escapeAttribute = value => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const escapeText = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export default {
  name: 'BcEditor',
  components: {
    BcBtn,
    BcBtnGroup,
    BcColorPicker,
    BcContainer,
    BcDropdown,
    BcEditorCharactersDialog,
    BcEditorImageDialog,
    BcEditorLinkDialog,
    BcIcon
  },
  directives: {
    scrollLock: ScrollLock
  },
  mixins: [
    methods
  ],
  data () {
    const uuid = this.uuid()
    return {
      baseCss: this.componentBaseCss('editor'),
      id: `bc-editor-${uuid}`,
      labelId: `bc-editor-label-${uuid}`,
      hintId: `bc-editor-hint-${uuid}`,
      areaId: `bc-editor-area-${uuid}`,
      codeId: `bc-editor-code-${uuid}`,
      modes: MODES,
      currentMode: this.mode,
      currentFullscreen: this.fullscreen,
      // the height dragged in one view, given to the other on switching
      resizedHeight: null,
      // the HTML last emitted (or set from outside): the value prop coming back is not written into the area again
      lastEmitted: null,
      // the value at the last change event
      committedValue: null,
      codeText: '',
      isEmpty: true,
      // the last selection inside the text: toolbar controls and dialogs take the focus, commands restore it first
      savedRange: null,
      // the formats at the selection; before the first one, normal text in the editor's font
      active: { style: 'p', font: '', size: '', 'line-height': '' },
      // the size last chosen in the size dropdown (null: none yet), for the text typed after choosing it at a caret
      pendingFontSize: null,
      // the next paste event is a paste without formatting (⌘⇧V / Ctrl+Shift+V)
      plainPaste: false,
      charactersDialogVisible: false,
      charactersRange: null,
      defaultCharacters: DEFAULT_CHARACTERS,
      // toolbar-overflow 'more': how many groups fit in the first row, and whether the others are shown
      visibleGroupCount: Infinity,
      moreOpen: false,
      zoom: 100,
      colors: { ...DEFAULT_COLORS },
      linkDialogVisible: false,
      linkData: {},
      linkRange: null,
      imageDialogVisible: false,
      imageRange: null
    }
  },
  emits: [
    'update:value',
    'update:mode',
    'update:fullscreen',
    'change',
    'focus',
    'blur',
    'selection-change',
    'paste',
    'upload-image',
    'tool'
  ],
  watch: {
    value (value) {
      if (value !== this.lastEmitted) {
        this.setContent(value)
      }
    },
    mode (value) {
      this.setMode(value, false)
    },
    fullscreen (value) {
      this.currentFullscreen = value
    },
    toolbars () {
      this.groupWidths = []
      this.moreOpen = false
      this.$nextTick(() => {
        this.observeToolbar()
        this.layoutToolbar()
      })
    },
    toolbarOverflow () {
      this.$nextTick(() => this.layoutToolbar())
    },
    toolbarRows () {
      this.layoutToolbar()
    },
    // no longer resizable: back to the height prop (a dragged height is inline on the elements, where Vue doesn't look)
    resizable (value) {
      if (value) {
        return
      }
      this.resizedHeight = null
      ;[this.$refs.viewport && this.$refs.viewport.$el, this.$refs.code].forEach(element => {
        if (element) {
          element.style.height = this.height || ''
        }
      })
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
    isEditable () {
      return !this.disabled && !this.readonly && !this.inert
    },
    tools () {
      return this.toolbars.flatMap(group => (group.items || []).map(item => resolveTool(item, this.currentLabels.tools)))
    },
    // toolbar groups -> segments: runs of buttons share a btn-group, alignments an exclusive one, dropdowns and colors stand alone
    toolbarGroups () {
      return this.toolbars.map(group => {
        const segments = []
        ;(group.items || []).map(item => resolveTool(item, this.currentLabels.tools)).forEach(tool => {
          const type = ['dropdown', 'color'].includes(tool.kind) ? tool.kind : (tool.kind === 'align' ? 'align' : 'buttons')
          const last = segments[segments.length - 1]
          if (type === 'dropdown' || type === 'color') {
            segments.push({ type, tool })
            return
          }
          const icon = tool.name === 'fullscreen' && tool.builtIn && this.currentFullscreen ? 'fullscreen-exit' : tool.icon
          const button = { name: tool.name, icon, hint: this.toolHint(tool), label: tool.text || null, disabled: tool.disabled }
          if (last && last.type === type) {
            last.tools.push(tool)
            last.buttons.push(button)
          } else {
            segments.push({ type, tools: [tool], buttons: [button] })
          }
        })
        return segments
      }).filter(group => group.length)
    },
    shortcuts () {
      return this.tools.filter(tool => tool.shortcut).map(tool => ({ tool, parsed: parseShortcut(tool.shortcut) }))
    },
    styleItems () {
      return this.styles || STYLES
    },
    // the letter case items, translated through labels.cases
    caseItems () {
      const cases = this.currentLabels.cases || {}
      return LETTER_CASES.map(item => ({ ...item, label: cases[item.value] || item.label }))
    },
    lineHeightItems () {
      return this.lineHeights || DEFAULT_LINE_HEIGHTS
    },
    sizeItems () {
      return this.sizes || DEFAULT_SIZES
    },
    fontItems () {
      return (this.fonts || DEFAULT_FONTS).map(font => ({ ...font, style: { fontFamily: font.value || 'inherit' } }))
    },
    zoomItems () {
      return this.zoomLevels.map(level => ({ value: level, label: `${level}%` }))
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.disabled && !this.inert ? 'disabled' : null,
        this.readonly ? `${this.baseCss}-readonly` : null,
        this.currentFullscreen ? `${this.baseCss}-fullscreen` : null
      ]
    },
    labelCssClasses () {
      return [
        `${this.baseCss}-label`,
        this.makeFontSize('sm'),
        'font-semibold',
        'mb-1'
      ]
    },
    frameCssClasses () {
      return [
        `${this.baseCss}-frame`,
        this.makeBorderRadius(this.roundness),
        this.makeElevation(this.elevation),
        'overflow-hidden'
      ]
    },
    toolbarCssClasses () {
      return [
        `${this.baseCss}-toolbar`,
        'flex',
        'flex-wrap',
        'align-items-center'
      ]
    },
    viewportStyle () {
      return {
        height: this.resizable && this.resizedHeight ? this.resizedHeight : this.height,
        minHeight: this.minHeight,
        maxHeight: this.maxHeight
      }
    },
    areaCssClasses () {
      return [
        `${this.baseCss}-area`,
        this.isEmpty ? `${this.baseCss}-empty` : null,
        'outline-none'
      ]
    },
    areaStyle () {
      return {
        zoom: this.zoom === 100 ? null : this.zoom / 100
      }
    }
  },
  props: {
    characters: {
      type: Array
    },
    codeView: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: 'secondary'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: 'none'
    },
    fonts: {
      type: Array
    },
    fullscreen: {
      type: Boolean,
      default: false
    },
    height: {
      type: String
    },
    hint: {
      type: String
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: String
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    lineHeights: {
      type: Array
    },
    loadImages: {
      type: Function
    },
    maxHeight: {
      type: String,
      default: '600px'
    },
    maxImageSize: {
      type: Number
    },
    minHeight: {
      type: String,
      default: '200px'
    },
    mode: {
      type: String,
      default: 'visual'
    },
    name: {
      type: String
    },
    placeholder: {
      type: String
    },
    readonly: {
      type: Boolean,
      default: false
    },
    resizable: {
      type: Boolean,
      default: true
    },
    roundness: {
      type: String,
      default: 'md'
    },
    selectedVariant: {
      type: String,
      default: 'soft'
    },
    size: {
      type: String,
      default: 'sm'
    },
    sizes: {
      type: Array
    },
    spellcheck: {
      type: Boolean,
      default: true
    },
    styles: {
      type: Array
    },
    swatches: {
      type: Array,
      default () {
        return DEFAULT_SWATCHES
      }
    },
    toolbars: {
      type: Array,
      default () {
        return DEFAULT_TOOLBARS
      }
    },
    toolbarOverflow: {
      type: String,
      default: 'more'
    },
    toolbarRows: {
      type: Number,
      default: 2
    },
    value: {
      type: String,
      default: ''
    },
    variant: {
      type: String,
      default: 'ghost'
    },
    zoomLevels: {
      type: Array,
      default () {
        return DEFAULT_ZOOM_LEVELS
      }
    }
  },
  mounted () {
    this.setContent(this.value)
    this.committedValue = this.lastEmitted
    document.addEventListener('selectionchange', this.onSelectionChange)
    // widths of the toolbar groups by index (not reactive: only read when laying the toolbar out)
    this.groupWidths = []
    this.observeToolbar()
  },
  beforeUnmount () {
    document.removeEventListener('selectionchange', this.onSelectionChange)
    if (this.toolbarObserver) {
      this.toolbarObserver.disconnect()
    }
  },
  methods: {
    // 'Bold (⌘B)' / 'Bold (Ctrl+B)'
    toolHint (tool) {
      const shortcut = tool.shortcut || tool.keys
      if (!shortcut) {
        return tool.label
      }
      const keys = shortcutKeys(shortcut)
      const isMac = keys.includes('⌘')
      return `${tool.label} (${keys.join(isMac ? '' : '+')})`
    },
    // the color tools' icon: dark on light colors, white on dark ones (sRGB relative luminance)
    iconColorOn (value) {
      const parsed = parseColor(value)
      if (!parsed) {
        return '#ffffff'
      }
      const { r, g, b, a } = parsed.color
      const linear = channel => {
        const c = channel / 255
        return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
      }
      const luminance = 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
      return luminance > 0.4 || (a !== undefined && a < 0.5) ? '#212121' : '#ffffff'
    },
    segmentSelection (segment) {
      if (segment.type === 'align') {
        return this.active.align ? [this.active.align] : []
      }
      return segment.tools.filter(tool => (tool.name === 'fullscreen' ? this.currentFullscreen : this.active[tool.name] === true)).map(tool => tool.name)
    },
    // a btn-group click: the one name added or removed is the tool clicked
    onSegmentSelection (segment, selection) {
      const before = this.segmentSelection(segment)
      const name = selection.find(item => !before.includes(item)) || before.find(item => !selection.includes(item))
      const tool = segment.tools.find(item => item.name === name)
      if (tool) {
        this.runTool(tool)
      }
    },
    dropdownItems (tool) {
      return { style: this.styleItems, font: this.fontItems, size: this.sizeItems, 'line-height': this.lineHeightItems, case: this.caseItems, zoom: this.zoomItems }[tool.name] || []
    },
    dropdownValue (tool) {
      if (tool.name === 'zoom') {
        return [this.zoom]
      }
      const value = this.active[tool.name]
      return value === undefined ? [] : [value]
    },
    onDropdown (tool, value) {
      const chosen = value[value.length - 1]
      if (chosen === undefined) {
        return
      }
      if (tool.name === 'zoom') {
        this.zoom = chosen
        return
      }
      if (tool.name === 'style') {
        this.exec('formatBlock', `<${chosen}>`)
        return
      }
      if (tool.name === 'font') {
        this.exec('fontName', chosen || 'inherit')
        return
      }
      if (tool.name === 'size') {
        this.applyFontSize(chosen)
        return
      }
      if (tool.name === 'line-height') {
        this.applyLineHeight(chosen)
        return
      }
      if (tool.name === 'case') {
        this.changeLetterCase(chosen)
      }
    },
    // the paragraphs (and headings, list items, ...) the selection touches; the innermost blocks only
    selectedBlocks () {
      const area = this.$refs.area
      const selection = window.getSelection()
      if (!area || !selection.rangeCount) {
        return []
      }
      const range = selection.getRangeAt(0)
      const selector = BLOCK_TAGS.join(',')
      const blocks = Array.from(area.querySelectorAll(selector)).filter(block => range.intersectsNode(block) && !block.querySelector(selector))
      const start = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement
      const own = start && start.closest(selector)
      if (own && area.contains(own) && !blocks.includes(own)) {
        blocks.unshift(own)
      }
      return blocks
    },
    // public: the line height of the selected paragraphs ('' removes it)
    applyLineHeight (value) {
      if (!this.isEditable || this.currentMode !== 'visual') {
        return
      }
      this.restoreSelection()
      let blocks = this.selectedBlocks()
      if (!blocks.length) {
        // text straight in the area: made a paragraph first
        document.execCommand('formatBlock', false, '<p>')
        blocks = this.selectedBlocks()
      }
      blocks.forEach(block => {
        block.style.lineHeight = value
        if (!block.getAttribute('style')) {
          block.removeAttribute('style')
        }
      })
      this.afterChange()
    },
    // a position in the text as a character offset from its start, and back (the selection after replacing text)
    textOffset (container, offset) {
      const range = document.createRange()
      range.setStart(this.$refs.area, 0)
      range.setEnd(container, offset)
      return range.toString().length
    },
    rangeFromOffsets (start, end) {
      const walker = document.createTreeWalker(this.$refs.area, NodeFilter.SHOW_TEXT)
      const range = document.createRange()
      let count = 0
      let startSet = false
      let node = walker.nextNode()
      while (node) {
        const length = node.data.length
        if (!startSet && start <= count + length) {
          range.setStart(node, start - count)
          startSet = true
        }
        if (startSet && end <= count + length) {
          range.setEnd(node, end - count)
          return range
        }
        count += length
        node = walker.nextNode()
      }
      return startSet ? range : null
    },
    // public: 'upper', 'lower', 'title' or 'sentence' on the selected text; each text node is replaced by
    // insertText, so the formatting stays and the change can be undone
    changeLetterCase (kind) {
      if (!this.isEditable || this.currentMode !== 'visual') {
        return
      }
      this.restoreSelection()
      const selection = window.getSelection()
      if (!selection.rangeCount || selection.getRangeAt(0).collapsed) {
        return
      }
      const range = selection.getRangeAt(0)
      const root = range.commonAncestorContainer
      const nodes = root.nodeType === 3 ? [root] : []
      if (root.nodeType !== 3) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
        let node = walker.nextNode()
        while (node) {
          if (range.intersectsNode(node)) {
            nodes.push(node)
          }
          node = walker.nextNode()
        }
      }
      const parts = nodes.map(node => ({
        node,
        start: node === range.startContainer ? range.startOffset : 0,
        end: node === range.endContainer ? range.endOffset : node.data.length
      })).filter(part => part.end > part.start)
      const original = parts.map(part => part.node.data.slice(part.start, part.end))
      // title and sentence case need the whole text (word and sentence starts across nodes)
      const whole = changeCase(original.join(''), kind)
      let position = 0
      const changed = whole.length === original.join('').length
        ? original.map(text => { const part = whole.slice(position, position + text.length); position += text.length; return part })
        : original.map(text => changeCase(text, kind))
      const start = this.textOffset(range.startContainer, range.startOffset)
      let end = this.textOffset(range.endContainer, range.endOffset)
      parts.slice().reverse().forEach((part, reversedIndex) => {
        const index = parts.length - 1 - reversedIndex
        if (changed[index] === original[index]) {
          return
        }
        const partRange = document.createRange()
        partRange.setStart(part.node, part.start)
        partRange.setEnd(part.node, part.end)
        selection.removeAllRanges()
        selection.addRange(partRange)
        document.execCommand('insertText', false, changed[index])
        end += changed[index].length - original[index].length
      })
      const restored = this.rangeFromOffsets(start, end)
      if (restored) {
        selection.removeAllRanges()
        selection.addRange(restored)
      }
      this.afterChange()
    },
    openCharactersDialog () {
      this.saveSelection()
      this.charactersRange = this.savedRange ? this.savedRange.cloneRange() : null
      this.charactersDialogVisible = true
    },
    // inserted after the dialog has closed and returned the focus
    insertCharacter (character) {
      this.charactersDialogVisible = false
      setTimeout(() => {
        this.savedRange = this.charactersRange
        this.exec('insertText', character)
      }, 0)
    },
    // toolbar-overflow 'more': as many groups as fit in one row, the rest behind the more button. Widths are
    // remembered while a group is shown (the hidden ones can't be measured)
    layoutToolbar () {
      const toolbar = this.$refs.toolbar && this.$refs.toolbar.$el
      if (!toolbar || this.toolbarOverflow !== 'more') {
        this.visibleGroupCount = Infinity
        return
      }
      toolbar.querySelectorAll('[data-group]').forEach(group => {
        if (group.offsetParent !== null) {
          this.groupWidths[parseInt(group.getAttribute('data-group'), 10)] = group.getBoundingClientRect().width
        }
      })
      const count = this.toolbarGroups.length
      const widths = this.toolbarGroups.map((group, index) => this.groupWidths[index])
      if (widths.some(width => width === undefined)) {
        // not measured yet: everything shown once
        this.visibleGroupCount = Infinity
        this.$nextTick(() => {
          if (widths.length === count) {
            this.layoutToolbar()
          }
        })
        return
      }
      const style = window.getComputedStyle(toolbar)
      const available = toolbar.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
      // a group wider than the toolbar wraps inside itself and takes a row of its own
      const sizes = widths.map(width => Math.min(width, available))
      // groups placed row by row, at most toolbar-rows rows; the last row keeps room for the more button
      const fit = reserve => {
        let row = 1
        let used = 0
        let index = 0
        while (index < count) {
          const limit = row === this.toolbarRows && reserve ? available - MORE_BUTTON_SPACE : available
          const needed = (used ? used + GROUP_SPACING : 0) + sizes[index]
          if (needed <= limit) {
            used = needed
            index++
          } else if (row < this.toolbarRows && used) {
            row++
            used = 0
          } else {
            break
          }
        }
        return index
      }
      if (fit(false) === count) {
        this.visibleGroupCount = Infinity
        return
      }
      const fitting = fit(true)
      this.visibleGroupCount = Math.max(1, fitting)
    },
    observeToolbar () {
      if (this.toolbarObserver) {
        this.toolbarObserver.disconnect()
        this.toolbarObserver = null
      }
      const toolbar = this.$refs.toolbar && this.$refs.toolbar.$el
      if (!toolbar || typeof ResizeObserver === 'undefined') {
        return
      }
      let lastWidth = -1
      // only width changes count: opening the more row changes the height
      this.toolbarObserver = new ResizeObserver(entries => {
        const width = Math.round(entries[0].contentRect.width)
        if (width !== lastWidth) {
          lastWidth = width
          this.layoutToolbar()
        }
      })
      this.toolbarObserver.observe(toolbar)
    },
    // execCommand only knows the 7 sizes of the old <font size>: the selection gets the largest one (as a
    // font-size: xxx-large span), which fixFontSizes() turns into the chosen size; '' removes the size
    applyFontSize (size) {
      if (!this.isEditable || this.currentMode !== 'visual') {
        return
      }
      this.pendingFontSize = size
      this.restoreSelection()
      document.execCommand('styleWithCSS', false, true)
      document.execCommand('fontSize', false, '7')
      document.execCommand('styleWithCSS', false, false)
      this.fixFontSizes()
      this.afterChange()
    },
    // also after typing: at a caret (nothing selected) the size only applies to what is typed next
    fixFontSizes () {
      const area = this.$refs.area
      if (!area || this.pendingFontSize === null) {
        return
      }
      const size = this.pendingFontSize
      area.querySelectorAll('font[size="7"]').forEach(font => {
        const span = document.createElement('span')
        span.style.fontSize = 'xxx-large'
        span.append(...Array.from(font.childNodes))
        font.replaceWith(span)
      })
      area.querySelectorAll('[style*="xxx-large"]').forEach(element => {
        if (size) {
          element.style.fontSize = size
          return
        }
        element.style.removeProperty('font-size')
        if (!element.getAttribute('style')) {
          element.removeAttribute('style')
          if (element.tagName === 'SPAN') {
            element.replaceWith(...Array.from(element.childNodes))
          }
        }
      })
    },
    // public: runs a tool by name (or a tool object)
    runTool (tool) {
      const current = typeof tool === 'string' ? (this.tools.find(item => item.name === tool) || resolveTool(tool, this.currentLabels.tools)) : tool
      if (!this.isEditable && !['print', 'fullscreen'].includes(current.name)) {
        return
      }
      if (typeof current.action === 'function') {
        this.restoreSelection()
        current.action(this)
        this.$emit('tool', { name: current.name, tool: current })
        this.afterChange()
        return
      }
      if (!current.builtIn) {
        this.$emit('tool', { name: current.name, tool: current })
        return
      }
      switch (current.name) {
        case 'print':
          this.print()
          return
        case 'paste':
          this.pasteFromClipboard()
          return
        case 'paste-text':
          this.pasteFromClipboard(true)
          return
        case 'fullscreen':
          this.setFullscreen(!this.currentFullscreen)
          return
        case 'code':
          this.toggleInlineCode()
          return
        case 'link':
          this.openLinkDialog()
          return
        case 'characters':
          this.openCharactersDialog()
          return
        case 'image':
          this.openImageDialog()
          return
        case 'color':
        case 'highlight':
          this.exec(current.command, this.colors[current.name])
          return
      }
      if (current.command) {
        this.exec(current.command)
      }
    },
    // public: an execCommand on the text, with the last selection restored first
    exec (command, value = null) {
      if (!this.isEditable || this.currentMode !== 'visual') {
        return false
      }
      this.restoreSelection()
      // colors and fonts as inline styles (spans), everything else as tags (b, i, ...)
      const css = ['foreColor', 'hiliteColor', 'fontName'].includes(command)
      document.execCommand('styleWithCSS', false, css)
      const done = document.execCommand(command, false, value)
      if (css) {
        document.execCommand('styleWithCSS', false, false)
      }
      this.afterChange()
      return done
    },
    afterChange () {
      this.saveSelection()
      this.emitValue()
      this.updateActive()
    },
    // the selection inside the text, kept for the toolbar
    saveSelection () {
      const selection = window.getSelection()
      if (!selection || !selection.rangeCount) {
        return
      }
      const range = selection.getRangeAt(0)
      if (this.$refs.area && this.$refs.area.contains(range.commonAncestorContainer)) {
        this.savedRange = range.cloneRange()
      }
    },
    restoreSelection (range = this.savedRange) {
      const area = this.$refs.area
      if (!area) {
        return
      }
      area.focus({ preventScroll: true })
      const selection = window.getSelection()
      if (range && area.contains(range.commonAncestorContainer)) {
        selection.removeAllRanges()
        selection.addRange(range)
      } else if (!area.contains(selection.anchorNode)) {
        // no earlier selection: the end of the text
        const end = document.createRange()
        end.selectNodeContents(area)
        end.collapse(false)
        selection.removeAllRanges()
        selection.addRange(end)
      }
    },
    onSelectionChange () {
      const selection = window.getSelection()
      if (!selection || !selection.rangeCount || !this.$refs.area || !this.$refs.area.contains(selection.anchorNode)) {
        return
      }
      this.saveSelection()
      this.updateActive()
    },
    // the formats at the selection, for the pressed buttons and the dropdowns
    updateActive () {
      const range = this.savedRange
      const area = this.$refs.area
      if (!range || !area) {
        return
      }
      const state = command => {
        try {
          return document.queryCommandState(command)
        } catch (error) {
          return false
        }
      }
      const node = range.startContainer
      let element = node.nodeType === 1 ? node : node.parentElement
      let block = null
      let link = null
      let code = null
      while (element && element !== area) {
        const tag = element.tagName.toLowerCase()
        if (!code && tag === 'code' && !element.closest('pre')) {
          code = element
        }
        if (!block && BLOCK_TAGS.includes(tag)) {
          block = tag
        }
        if (!link && tag === 'a') {
          link = element
        }
        element = element.parentElement
      }
      const textElement = node.nodeType === 1 ? node : node.parentElement
      // the size set on the text (an inline font-size), not the style's size
      let sized = textElement
      while (sized && sized !== area && !(sized.style && sized.style.fontSize)) {
        sized = sized.parentElement
      }
      const ownSize = sized && sized !== area ? sized.style.fontSize : ''
      const size = this.sizeItems.some(item => item.value === ownSize) ? ownSize : undefined
      let spaced = textElement
      while (spaced && spaced !== area && !(spaced.style && spaced.style.lineHeight)) {
        spaced = spaced.parentElement
      }
      const ownLineHeight = spaced && spaced !== area ? spaced.style.lineHeight : ''
      const lineHeight = this.lineHeightItems.some(item => item.value === ownLineHeight) ? ownLineHeight : undefined
      const family = firstFontFamily(window.getComputedStyle(textElement || area).fontFamily)
      const ownFamily = firstFontFamily(window.getComputedStyle(area).fontFamily)
      const font = family === ownFamily ? '' : (this.fontItems.find(item => item.value && firstFontFamily(item.value) === family) || {}).value
      const align = ['left', 'center', 'right', 'justify'].find(side => state(`justify${side === 'justify' ? 'Full' : side.charAt(0).toUpperCase() + side.slice(1)}`))
      const active = {
        bold: state('bold'),
        italic: state('italic'),
        underline: state('underline'),
        strike: state('strikeThrough'),
        superscript: state('superscript'),
        subscript: state('subscript'),
        code: Boolean(code),
        'bullet-list': state('insertUnorderedList'),
        'ordered-list': state('insertOrderedList'),
        link: Boolean(link),
        align: align ? `align-${align}` : null,
        style: !block || ['li', 'div'].includes(block) ? 'p' : block,
        font: font === undefined ? undefined : font,
        size,
        'line-height': lineHeight
      }
      if (JSON.stringify(active) !== JSON.stringify(this.active)) {
        this.active = active
        this.$emit('selection-change', { ...active })
      }
    },
    onAreaFocus ($event) {
      // new lines become paragraphs (not divs)
      document.execCommand('defaultParagraphSeparator', false, 'p')
      if (!this.$refs.area.innerHTML.trim()) {
        this.$refs.area.innerHTML = '<p><br></p>'
        const range = document.createRange()
        range.setStart(this.$refs.area.firstChild, 0)
        range.collapse(true)
        const selection = window.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
      }
      this.$emit('focus', $event)
    },
    onInput () {
      this.fixFontSizes()
      this.emitValue()
      this.updateActive()
    },
    // the area's HTML, sanitized; an empty text is ''
    readHTML () {
      const area = this.$refs.area
      if (!area || !area.textContent.trim() && !area.querySelector('img, hr')) {
        return ''
      }
      return sanitizeHTML(area.innerHTML)
    },
    emitValue () {
      const html = this.readHTML()
      this.isEmpty = !html
      if (html !== this.lastEmitted) {
        this.lastEmitted = html
        this.$emit('update:value', html)
      }
    },
    setContent (value) {
      const html = sanitizeHTML(value || '')
      this.lastEmitted = value || ''
      this.isEmpty = !html
      if (this.$refs.area) {
        this.$refs.area.innerHTML = html
      }
      this.codeText = formatHTML(html)
      this.savedRange = null
    },
    onFocusOut ($event) {
      if ($event.relatedTarget && this.$el.contains($event.relatedTarget)) {
        return
      }
      if (this.lastEmitted !== this.committedValue) {
        this.committedValue = this.lastEmitted
        this.$emit('change', this.lastEmitted)
      }
    },
    onAreaKeyDown ($event) {
      // the paste event that follows takes the text alone (the browser's own paste without formatting)
      this.plainPaste = $event.shiftKey && ($event.metaKey || $event.ctrlKey) && $event.key.toLowerCase() === 'v'
      if ($event.altKey && $event.key === 'F10') {
        $event.preventDefault()
        this.focusToolbar()
        return
      }
      const match = this.shortcuts.find(item => matchesShortcut($event, item.parsed))
      if (match) {
        $event.preventDefault()
        this.saveSelection()
        this.runTool(match.tool)
      }
    },
    focusToolbar () {
      const first = this.toolbarFocusables()[0]
      if (first) {
        first.focus()
      }
    },
    toolbarFocusables () {
      const toolbar = this.$refs.toolbar && this.$refs.toolbar.$el
      if (!toolbar) {
        return []
      }
      return Array.from(toolbar.querySelectorAll('button, [role="combobox"]')).filter(element => {
        return !element.disabled && element.getAttribute('tabindex') !== '-1' && element.offsetParent !== null
      })
    },
    onToolbarKeyDown ($event) {
      if ($event.key === 'Escape' && !$event.defaultPrevented) {
        $event.preventDefault()
        this.restoreSelection()
        return
      }
      if (!['ArrowLeft', 'ArrowRight'].includes($event.key) || $event.defaultPrevented) {
        return
      }
      const focusables = this.toolbarFocusables()
      const index = focusables.findIndex(element => element === $event.target || element.contains($event.target))
      if (index < 0) {
        return
      }
      $event.preventDefault()
      const next = $event.key === 'ArrowRight' ? (index + 1) % focusables.length : (index - 1 + focusables.length) % focusables.length
      focusables[next].focus()
    },
    onPaste ($event) {
      const data = $event.clipboardData
      if (!data) {
        return
      }
      $event.preventDefault()
      this.saveSelection()
      // ⌘⇧V / Ctrl+Shift+V (the browsers' paste without formatting): the text alone
      const plain = this.plainPaste
      this.plainPaste = false
      this.insertPasted(plain ? '' : data.getData('text/html'), data.getData('text/plain'), $event)
    },
    // pasted content (keys, the paste button): the paste event can prevent it, otherwise sanitized at the selection
    insertPasted (html, text, $event = null) {
      let prevented = false
      this.$emit('paste', { html, text, $event, preventDefault: () => { prevented = true } })
      if (prevented || !this.isEditable) {
        return
      }
      if (html) {
        this.insertHTML(html)
      } else if (text) {
        this.exec('insertText', text)
      }
    },
    // public. the paste button: scripts can't paste with execCommand, so the clipboard is read through the Clipboard API
    // (the browser may ask for permission); HTML when the clipboard has some, plain text otherwise
    pasteFromClipboard (plain = false) {
      const clipboard = typeof navigator !== 'undefined' ? navigator.clipboard : null
      if (!clipboard) {
        return Promise.resolve(false)
      }
      this.saveSelection()
      const range = this.savedRange
      const read = clipboard.read && !plain
        ? clipboard.read().then(items => {
          const item = items[0]
          if (!item) {
            return { html: '', text: '' }
          }
          const type = name => item.types.includes(name) ? item.getType(name).then(blob => blob.text()) : Promise.resolve('')
          return Promise.all([type('text/html'), type('text/plain')]).then(([html, text]) => ({ html, text }))
        })
        : clipboard.readText().then(text => ({ html: '', text }))
      return read.then(({ html, text }) => {
        this.restoreSelection(range)
        this.insertPasted(html, text)
        return true
      }).catch(() => false)
    },
    // links: the dialog edits the link at the selection, or makes one of the selected text
    openLinkDialog () {
      this.saveSelection()
      this.linkRange = this.savedRange ? this.savedRange.cloneRange() : null
      const anchor = this.linkAtSelection()
      this.linkData = anchor
        ? { href: anchor.getAttribute('href'), text: anchor.textContent, target: anchor.getAttribute('target') }
        : { text: this.linkRange ? this.linkRange.toString() : '' }
      this.linkDialogVisible = true
    },
    linkAtSelection () {
      const range = this.linkRange
      if (!range) {
        return null
      }
      const node = range.startContainer
      const element = node.nodeType === 1 ? node : node.parentElement
      const anchor = element ? element.closest('a') : null
      return anchor && this.$refs.area.contains(anchor) ? anchor : null
    },
    // after the dialog has closed and given the focus back
    afterDialog (callback) {
      setTimeout(() => {
        this.restoreSelection(this.linkRange || this.imageRange || this.savedRange)
        callback()
        this.afterChange()
      }, 0)
    },
    applyLink ({ href, text, target }) {
      this.linkDialogVisible = false
      this.afterDialog(() => {
        const anchor = this.linkAtSelection()
        const label = text || href
        if (anchor) {
          anchor.setAttribute('href', href)
          this.setLinkTarget(anchor, target)
          if (text && text !== anchor.textContent) {
            anchor.textContent = text
          }
        } else if (!this.linkRange || this.linkRange.collapsed || (text && text !== this.linkRange.toString())) {
          const attributes = target === '_blank' ? ' target="_blank" rel="noopener noreferrer"' : ''
          document.execCommand('insertHTML', false, `<a href="${escapeAttribute(href)}"${attributes}>${escapeText(label)}</a>`)
        } else {
          document.execCommand('createLink', false, href)
          const range = window.getSelection().rangeCount ? window.getSelection().getRangeAt(0) : null
          Array.from(this.$refs.area.querySelectorAll('a')).filter(item => item.getAttribute('href') === href && (!range || range.intersectsNode(item))).forEach(item => this.setLinkTarget(item, target))
        }
        this.linkRange = null
      })
    },
    setLinkTarget (anchor, target) {
      if (target === '_blank') {
        anchor.setAttribute('target', '_blank')
        anchor.setAttribute('rel', 'noopener noreferrer')
      } else {
        anchor.removeAttribute('target')
        anchor.removeAttribute('rel')
      }
    },
    removeLink () {
      this.linkDialogVisible = false
      this.afterDialog(() => {
        const anchor = this.linkAtSelection()
        if (anchor) {
          anchor.replaceWith(...Array.from(anchor.childNodes))
        } else {
          document.execCommand('unlink')
        }
        this.linkRange = null
      })
    },
    openImageDialog () {
      this.saveSelection()
      this.imageRange = this.savedRange ? this.savedRange.cloneRange() : null
      this.imageDialogVisible = true
    },
    onImageApply ({ src, alt }) {
      this.imageDialogVisible = false
      const range = this.imageRange
      setTimeout(() => this.insertImage(src, alt, range), 0)
    },
    // a file from the computer: the app uploads it and calls insert(url) (or insertImage()) with its address
    onImageUpload ({ file, alt }) {
      this.imageDialogVisible = false
      const range = this.imageRange
      this.$emit('upload-image', {
        file,
        alt,
        insert: (src, text = alt) => this.insertImage(src, text, range)
      })
    },
    // public
    insertImage (src, alt = '', range = this.savedRange) {
      if (!src) {
        return
      }
      this.restoreSelection(range)
      this.exec('insertHTML', sanitizeHTML(`<img src="${escapeAttribute(src)}" alt="${escapeAttribute(alt || '')}">`))
      this.imageRange = null
    },
    // public: sanitized HTML at the selection
    insertHTML (html) {
      return this.exec('insertHTML', sanitizeHTML(html))
    },
    // public: plain text at the selection
    insertText (text) {
      return this.exec('insertText', text)
    },
    // public
    getHTML () {
      return this.readHTML()
    },
    // public
    getText () {
      return this.$refs.area ? this.$refs.area.innerText.trim() : ''
    },
    // public
    undo () {
      return this.exec('undo')
    },
    // public
    redo () {
      return this.exec('redo')
    },
    // public
    clear () {
      this.setContent('')
      this.lastEmitted = null
      this.emitValue()
    },
    // public
    focus () {
      if (this.currentMode === 'code' && this.$refs.code) {
        this.$refs.code.focus()
        return
      }
      this.restoreSelection()
    },
    // public
    blur () {
      if (document.activeElement && this.$el.contains(document.activeElement)) {
        document.activeElement.blur()
      }
    },
    // public: prints the text alone, from a hidden frame
    print () {
      const frame = document.createElement('iframe')
      frame.setAttribute('aria-hidden', 'true')
      frame.style.cssText = 'position: fixed; right: 0; bottom: 0; width: 0; height: 0; border: 0;'
      document.body.appendChild(frame)
      const title = escapeText(this.label || document.title || '')
      const doc = frame.contentDocument
      doc.open()
      doc.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title><style>body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; } img { max-width: 100%; } blockquote { margin-left: 0; padding-left: 1em; border-left: 3px solid #ccc; } pre { white-space: pre-wrap; }</style></head><body>${this.readHTML()}</body></html>`)
      doc.close()
      const run = () => {
        frame.contentWindow.focus()
        frame.contentWindow.print()
        setTimeout(() => frame.remove(), 1000)
      }
      if (doc.readyState === 'complete') {
        run()
      } else {
        frame.addEventListener('load', run, { once: true })
      }
    },
    // public: inline code: unwraps the <code> at the selection, or wraps the selected text in one
    toggleInlineCode () {
      if (!this.isEditable || this.currentMode !== 'visual') {
        return
      }
      this.restoreSelection()
      const selection = window.getSelection()
      if (!selection.rangeCount) {
        return
      }
      const range = selection.getRangeAt(0)
      const node = range.startContainer
      const element = node.nodeType === 1 ? node : node.parentElement
      const code = element ? element.closest('code') : null
      if (code && this.$refs.area.contains(code) && !code.closest('pre')) {
        code.replaceWith(...Array.from(code.childNodes))
        this.afterChange()
        return
      }
      if (range.collapsed) {
        return
      }
      document.execCommand('insertHTML', false, `<code>${escapeText(range.toString())}</code>`)
      this.afterChange()
    },
    // public
    setFullscreen (value) {
      const fullscreen = Boolean(value)
      if (fullscreen === this.currentFullscreen) {
        return
      }
      this.currentFullscreen = fullscreen
      this.$emit('update:fullscreen', fullscreen)
      this.$nextTick(() => this.focus())
    },
    // Escape leaves full screen (unless something inside used it: a dropdown, the color picker)
    onRootKeyDown ($event) {
      if ($event.key === 'Escape' && this.currentFullscreen && !$event.defaultPrevented) {
        $event.preventDefault()
        this.setFullscreen(false)
      }
    },
    // public: 'visual' or 'code'
    setMode (mode, emit = true) {
      if (!MODES.includes(mode) || mode === this.currentMode) {
        return
      }
      // a height the user dragged (CSS resize sets it inline) goes over to the other view
      const shown = this.currentMode === 'code' ? this.$refs.code : this.$refs.viewport && this.$refs.viewport.$el
      if (shown && shown.style.height && shown.style.height !== this.height) {
        this.resizedHeight = shown.style.height
      }
      if (mode === 'code') {
        this.codeText = formatHTML(this.readHTML())
      } else {
        const html = sanitizeHTML(compactHTML(this.codeText))
        this.$refs.area.innerHTML = html
        this.emitValue()
      }
      this.currentMode = mode
      if (emit) {
        this.$emit('update:mode', mode)
      }
    },
    onModeKeyDown ($event) {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes($event.key)) {
        return
      }
      $event.preventDefault()
      const index = MODES.indexOf(this.currentMode)
      const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: MODES.length - 1 }[$event.key]
      const mode = MODES[(next + MODES.length) % MODES.length]
      this.setMode(mode)
      this.$nextTick(() => {
        const button = this.$refs[`mode-${mode}`]
        const element = Array.isArray(button) ? button[0] : button
        if (element) {
          element.focus()
        }
      })
    },
    onCodeInput ($event) {
      this.codeText = $event.target.value
      // the indentation is only for reading: the value stays compact
      const html = sanitizeHTML(compactHTML(this.codeText))
      this.isEmpty = !html.replace(/<[^>]*>/g, '').trim()
      if (html !== this.lastEmitted) {
        this.lastEmitted = html
        this.$emit('update:value', html)
      }
    }
  }
}
</script>
<style>
.bc-editor .bc-editor-frame
{
  border: 1px solid var(--border-color-light);
  background: var(--bg-theme-light);
}

.bc-app-theme-dark .bc-editor .bc-editor-frame
{
  border-color: var(--border-color-dark);
  background: var(--bg-theme-dark);
}

.bc-editor .bc-editor-frame:focus-within
{
  box-shadow: 0 0 0 2px var(--outline-primary-outline);
}

.bc-app-theme-dark .bc-editor .bc-editor-frame:focus-within
{
  box-shadow: 0 0 0 2px var(--outline-primary-outline-dark);
}

/* the toolbar stands out from the text: a tint over the theme background (darker in the light theme, lighter in the dark one) */
.bc-editor .bc-editor-toolbar
{
  gap: 4px 2px;
  padding: 6px;
  border-bottom: 1px solid var(--border-color-light);
  background: linear-gradient(rgba(0, 0, 0, 0.045), rgba(0, 0, 0, 0.045)), var(--bg-theme-light);
}

.bc-app-theme-dark .bc-editor .bc-editor-toolbar
{
  border-bottom-color: var(--border-color-dark);
  background: linear-gradient(rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.06)), var(--bg-theme-dark);
}

/* groups divided by a line */
.bc-editor .bc-editor-group
{
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding-right: 6px;
  margin-right: 4px;
  border-right: 1px solid var(--border-color-light);
}

.bc-app-theme-dark .bc-editor .bc-editor-group
{
  border-right-color: var(--border-color-dark);
}

.bc-editor .bc-editor-group,
.bc-editor .bc-editor-more
{
  flex-shrink: 0;
}

/* a group wider than the toolbar (phones) wraps inside itself */
.bc-editor .bc-editor-group
{
  flex-wrap: wrap;
  max-width: 100%;
}

/* the more button ends the first row; the groups behind it start a row of their own */
.bc-editor .bc-editor-more
{
  min-width: 34px;
  min-height: 32px;
}

.bc-editor .bc-editor-more-break
{
  flex-basis: 100%;
  height: 0;
}

.bc-editor .bc-editor-group:last-child
{
  border-right: 0;
  margin-right: 0;
  padding-right: 0;
}

/* the button groups as compact as their buttons (a btn-group is a full-width table of equal cells by default) */
.bc-editor .bc-editor-toolbar .bc-editor-btn-group,
.bc-editor .bc-editor-toolbar .bc-editor-btn-group .bc-table-layout
{
  width: auto;
  table-layout: auto;
}

.bc-editor .bc-editor-toolbar .bc-editor-btn-group .bc-btn
{
  min-width: 34px;
  min-height: 32px;
}

/* the color picker's box: square, as the toolbar buttons, its icon readable on the color */
.bc-editor .bc-editor-color-picker
{
  margin: 0 4px;
}

.bc-editor .bc-editor-color-picker .bc-color-picker-preview
{
  width: 24px;
}

.bc-editor .bc-editor-color-picker .bc-color-picker-preview .bc-icon
{
  color: var(--bc-editor-color-icon);
  /* over the icon's inline 1.5em */
  font-size: 14px !important;
}

.bc-editor .bc-editor-viewport
{
  overflow: auto;
}

/* the browser's grip at the bottom right drags the height (between min-height and max-height) */
.bc-editor .bc-editor-viewport.bc-editor-resizable,
.bc-editor .bc-editor-code.bc-editor-resizable
{
  resize: vertical;
}

/* the text: its own typography, independent of the page's resets */
.bc-editor .bc-editor-area
{
  position: relative;
  min-height: 100%;
  padding: 12px 16px;
  line-height: 1.55;
  overflow-wrap: break-word;
  cursor: text;
}

.bc-editor .bc-editor-area.bc-editor-empty::before
{
  content: attr(data-placeholder);
  position: absolute;
  opacity: 0.5;
  pointer-events: none;
}

.bc-editor .bc-editor-area > :first-child
{
  margin-top: 0;
}

.bc-editor .bc-editor-area p,
.bc-editor .bc-editor-area ul,
.bc-editor .bc-editor-area ol,
.bc-editor .bc-editor-area blockquote,
.bc-editor .bc-editor-area pre
{
  margin: 0 0 0.75em;
}

.bc-editor .bc-editor-area h1,
.bc-editor .bc-editor-area h2,
.bc-editor .bc-editor-area h3,
.bc-editor .bc-editor-area h4,
.bc-editor .bc-editor-area h5,
.bc-editor .bc-editor-area h6
{
  margin: 1em 0 0.5em;
  font-weight: 700;
  line-height: 1.25;
}

.bc-editor .bc-editor-area h1
{
  font-size: 2em;
}

.bc-editor .bc-editor-area h2
{
  font-size: 1.6em;
}

.bc-editor .bc-editor-area h3
{
  font-size: 1.35em;
}

.bc-editor .bc-editor-area h4
{
  font-size: 1.15em;
}

.bc-editor .bc-editor-area h5
{
  font-size: 1em;
}

.bc-editor .bc-editor-area h6
{
  font-size: 0.875em;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.bc-editor .bc-editor-area ul,
.bc-editor .bc-editor-area ol
{
  padding-left: 1.75em;
}

.bc-editor .bc-editor-area ul
{
  list-style: disc;
}

.bc-editor .bc-editor-area ol
{
  list-style: decimal;
}

.bc-editor .bc-editor-area blockquote
{
  padding-left: 1em;
  border-left: 3px solid rgba(127, 127, 127, 0.4);
  opacity: 0.85;
}

.bc-editor .bc-editor-area pre
{
  padding: 0.75em 1em;
  border-radius: 6px;
  background: rgba(127, 127, 127, 0.12);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.9em;
  white-space: pre-wrap;
}

.bc-editor .bc-editor-area a
{
  color: var(--text-primary-outline);
  text-decoration: underline;
}

.bc-app-theme-dark .bc-editor .bc-editor-area a
{
  color: var(--text-primary-outline-dark);
}

.bc-editor .bc-editor-area img
{
  max-width: 100%;
  height: auto;
}

.bc-editor .bc-editor-area code
{
  padding: 0.1em 0.35em;
  border-radius: 4px;
  background: rgba(127, 127, 127, 0.16);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.9em;
}

.bc-editor .bc-editor-area pre code
{
  padding: 0;
  background: none;
  font-size: inherit;
}

.bc-editor .bc-editor-area hr
{
  height: 0;
  margin: 1em 0;
  border: 0;
  border-top: 1px solid rgba(127, 127, 127, 0.4);
}

.bc-editor .bc-editor-area sub,
.bc-editor .bc-editor-area sup
{
  font-size: 0.75em;
}

.bc-editor .bc-editor-area b,
.bc-editor .bc-editor-area strong
{
  font-weight: 700;
}

.bc-editor .bc-editor-area i,
.bc-editor .bc-editor-area em
{
  font-style: italic;
}

.bc-editor .bc-editor-code
{
  display: block;
  width: 100%;
  padding: 12px 16px;
  border: 0;
  resize: none;
  background: transparent;
  color: inherit;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13px;
  line-height: 1.5;
  outline: none;
}

.bc-editor .bc-editor-footer
{
  gap: 8px;
  padding: 0 4px;
  border-top: 1px solid var(--border-color-light);
  font-size: 12px;
}

.bc-app-theme-dark .bc-editor .bc-editor-footer
{
  border-top-color: var(--border-color-dark);
}

/* small tabs hanging from the footer's top border */
.bc-editor .bc-editor-mode
{
  padding: 4px 12px;
  border: 0;
  border-top: 2px solid transparent;
  background: none;
  color: inherit;
  font: inherit;
  opacity: 0.7;
  cursor: pointer;
}

.bc-editor .bc-editor-mode.bc-editor-mode-selected
{
  border-top-color: var(--text-primary-outline);
  opacity: 1;
  font-weight: 600;
}

.bc-app-theme-dark .bc-editor .bc-editor-mode.bc-editor-mode-selected
{
  border-top-color: var(--text-primary-outline-dark);
}

.bc-editor .bc-editor-mode:focus-visible
{
  box-shadow: inset 0 0 0 2px var(--text-theme-light);
}

.bc-app-theme-dark .bc-editor .bc-editor-mode:focus-visible
{
  box-shadow: inset 0 0 0 2px var(--text-theme-dark);
}

/* the dialogs' buttons: one row of equal columns, stacked below 480px (the dialogs are outside .bc-editor) */
.bc-editor-dialog-actions
{
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  gap: 8px;
}

@media (max-width: 480px)
{
  .bc-editor-dialog-actions
  {
    grid-auto-flow: row;
  }
}

/* full screen: the frame fills the window (below dialogs and popovers), the text takes the height left */
.bc-editor.bc-editor-fullscreen .bc-editor-frame
{
  position: fixed;
  inset: 0;
  z-index: 999;
  display: flex;
  flex-direction: column;
  border-radius: 0;
  box-shadow: none;
}

.bc-editor.bc-editor-fullscreen .bc-editor-viewport,
.bc-editor.bc-editor-fullscreen .bc-editor-code
{
  flex: 1 1 auto;
  height: auto !important;
  max-height: none !important;
  resize: none;
}

.bc-editor.bc-editor-readonly .bc-editor-area
{
  cursor: default;
}
</style>
