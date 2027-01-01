<template>
  <div ref="root" :class="componentCssClasses">
    <!-- an application: the arrow keys turn the model instead of reading on -->
    <div
      ref="stage"
      :role="loaded ? 'application' : null"
      :tabindex="loaded ? 0 : null"
      :aria-label="loaded ? stageLabel : null"
      :aria-describedby="loaded ? `${id}-help` : null"
      data-no-swipe
      :class="stageCssClasses"
      :style="{ height: fullscreen ? null : height }"
      @contextmenu="onContextMenu"
      @dragenter="onDragOver"
      @dragleave="onDragLeave"
      @dragover="onDragOver"
      @drop="onDrop"
      @keydown="onKeyDown"
      @lostpointercapture="onPointerUp"
      @pointercancel="onPointerUp"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @wheel="onWheel">
      <!-- the engine puts its canvas here -->
      <div ref="canvas" aria-hidden="true" :class="[`${baseCss}-canvas`, loaded ? null : 'invisible']" />
      <div v-if="state === 'loading'" :class="[`${baseCss}-message`]">
        <bc-progressbar :value="progress || 0" :indeterminate="progress === null" :progress-color="color" :labels="{ progress: currentLabels.loading }" width="200px" />
      </div>
      <div v-else-if="state === 'empty'" :class="[`${baseCss}-message`]">
        <slot name="empty" :open="openDialog">
          <bc-icon name="cube-scan" :class="['text-4xl', 'opacity-50']" />
          <p :class="['m-0']">{{ openable ? currentLabels.drop : currentLabels.empty }}</p>
          <bc-btn v-if="openable" icon-left="folder-open-outline" :color="color" size="sm" variant="soft" @click="openDialog">{{ currentLabels.open }}</bc-btn>
        </slot>
      </div>
      <div v-else-if="state === 'error'" :class="[`${baseCss}-message`]">
        <bc-icon name="cube-off-outline" :class="['text-4xl', 'opacity-50']" />
        <p role="alert" :class="['m-0']">{{ errorText }}</p>
      </div>
      <p v-if="loaded && missingText" :class="[`${baseCss}-missing`, 'text-xs']">{{ missingText }}</p>
      <div v-if="dropping" aria-hidden="true" :class="[`${baseCss}-drop`]" />
      <span v-if="loaded" :id="`${id}-help`" :class="['sr-only']">{{ currentLabels.help }}</span>
    </div>
    <!-- always there: a live region has to exist before its text changes -->
    <span role="status" :class="['sr-only']">{{ statusText }}</span>
    <div v-if="controls" ref="controls" role="group" :aria-label="currentLabels.controls" :class="controlsCssClasses" :style="{ '--bc-model-viewer-columns': columns }">
      <bc-btn v-if="openable" v-bind="buttonAttrs('folder-open-outline', currentLabels.open)" @click="openDialog">{{ currentLabels.open }}</bc-btn>
      <bc-btn v-for="action in actions" :key="action.icon" v-bind="buttonAttrs(action.icon, action.label)" :disabled="!loaded" @click="action.run">{{ action.label }}</bc-btn>
      <!-- in full screen only what is inside the root is shown, so the panel stays there -->
      <bc-popover v-model:visible="viewsVisible" :disabled="!loaded" :teleport-to="fullscreen ? false : '.bc-app'" placement="top">
        <template v-slot:activator="{ attrs }">
          <bc-btn v-bind="{ ...attrs, ...buttonAttrs('cube-scan', currentLabels.view) }" :disabled="!loaded">{{ currentLabels.view }}</bc-btn>
        </template>
        <div role="group" :aria-label="currentLabels.view" :class="[`${baseCss}-views`]">
          <bc-btn v-for="name in VIEWS" :key="name" :aria-pressed="currentView === name ? 'true' : 'false'" :color="color" size="sm" :variant="currentView === name ? 'solid' : 'ghost'" block @click="chooseView(name)">{{ currentLabels.views[name] }}</bc-btn>
        </div>
      </bc-popover>
      <bc-btn v-for="toggle in toggles" :key="toggle.name" v-bind="buttonAttrs(toggle.icon, toggle.label, settings[toggle.name])" :disabled="!loaded" :aria-pressed="settings[toggle.name] ? 'true' : 'false'" @click="toggleSetting(toggle.name)">{{ toggle.label }}</bc-btn>
      <bc-btn v-if="downloadable" v-bind="buttonAttrs('download', currentLabels.download)" :disabled="!loaded" @click="download()">{{ currentLabels.download }}</bc-btn>
      <bc-btn v-if="canFullscreen" v-bind="buttonAttrs(fullscreen ? 'fullscreen-exit' : 'fullscreen', currentLabels.fullscreen)" :aria-pressed="fullscreen ? 'true' : 'false'" @click="toggleFullscreen">{{ currentLabels.fullscreen }}</bc-btn>
      <slot name="toolbar" :loaded="loaded" />
    </div>
    <!-- accept is set in openDialog() -->
    <input v-if="openable" ref="input" type="file" multiple tabindex="-1" aria-hidden="true" :class="['hidden']" @change="onFiles" />
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'
import BcIcon from '../icon/icon.vue'
import BcPopover from '../popover/popover.vue'
import BcProgressbar from '../progressbar/progressbar.vue'
import { saveBlob } from '../../utils/svg-export.js'

const DEFAULT_LABELS = {
  stage: '3D model',
  help: 'Arrow keys turn the model, with Shift they move it. Plus and minus zoom, Q and E tilt, F shows the whole model, 0 resets, 1 to 7 choose a view, Space turns it on its own.',
  controls: 'Model tools',
  open: 'Open model',
  fit: 'Fit to view',
  reset: 'Reset',
  view: 'View',
  autoRotate: 'Auto-rotate',
  upright: 'Keep level',
  wireframe: 'Wireframe',
  grid: 'Grid',
  axes: 'Axes',
  download: 'Save image',
  fullscreen: 'Full screen',
  loading: 'Loading the model',
  loaded: 'The model is loaded',
  empty: 'No model',
  drop: 'Drop a 3D model here (GLB, glTF, OBJ or STL)',
  missing: 'Not found: {files}',
  views: {
    '3d': '3D',
    front: 'Front',
    back: 'Back',
    left: 'Left',
    right: 'Right',
    top: 'Top',
    bottom: 'Bottom'
  },
  errors: {
    engine: 'The 3D viewer could not be loaded',
    webgl: 'This browser or device can\'t show 3D graphics (WebGL)',
    network: 'The model could not be downloaded',
    format: 'This is not a GLB, glTF, OBJ or STL file',
    missing: 'Files of this model are missing: {files}. Open them together with it',
    compressed: 'This model is compressed in a way that is not supported ({extension})',
    empty: 'There is nothing to show in this file',
    failed: 'The model could not be read, the file may be damaged'
  }
}

const VIEWS = ['3d', 'front', 'back', 'left', 'right', 'top', 'bottom']
// the props the toolbar can change, with v-model
const SETTINGS = ['autoRotate', 'axes', 'grid', 'upright', 'wireframe']
// what the file dialog offers: the models, and the files that belong to them
const FILE_ENDINGS = ['.glb', '.gltf', '.obj', '.stl', '.bin', '.mtl', '.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.bmp']
const TYPES = { jpeg: 'image/jpeg', png: 'image/png' }
// px, degrees and factor per key
const KEY_STEP = 24
const KEY_ROLL = 10
const KEY_ZOOM = 1.2
// px, of the buttons with texts; the gap as in the css
const BUTTON_WIDTH = 120
const BUTTON_GAP = 4

const fill = (text, values) => String(text).replace(/\{(\w+)\}/g, (match, key) => key in values ? values[key] : match)
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default {
  name: 'BcModelViewer',
  components: {
    BcBtn,
    BcIcon,
    BcPopover,
    BcProgressbar
  },
  mixins: [
    methods
  ],
  data () {
    return {
      id: `bc-model-viewer-${this.uuid()}`,
      baseCss: this.componentBaseCss('model-viewer'),
      VIEWS,
      // empty, loading, loaded or error
      state: this.src ? 'loading' : 'empty',
      // percent, null while it isn't known
      progress: null,
      // { code, message, files }
      error: null,
      // what the last loaded file contains, see the load event
      info: null,
      // null once the model was turned by hand
      currentView: this.view,
      settings: Object.fromEntries(SETTINGS.map(name => [name, this[name]])),
      viewsVisible: false,
      dropping: false,
      moving: false,
      fullscreen: false,
      canFullscreen: false,
      // of the buttons with texts, see measureControls()
      columns: 2
    }
  },
  emits: [
    'error',
    'load',
    'progress',
    'update:autoRotate',
    'update:axes',
    'update:grid',
    'update:upright',
    'update:view',
    'update:wireframe'
  ],
  watch: {
    ...Object.fromEntries(SETTINGS.map(name => [name, function (value) {
      this.applySetting(name, value)
    }])),
    src (value) {
      this.open(value || null)
    },
    up (value) {
      this.callViewer('set', { up: value })
    },
    view (value) {
      if (value && value !== this.currentView) {
        this.setView(value)
      }
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.fullscreen ? `${this.baseCss}-fullscreen` : null
      ]
    },
    stageCssClasses () {
      return [
        `${this.baseCss}-stage`,
        this.loaded ? `${this.baseCss}-stage-ready` : null,
        this.moving ? `${this.baseCss}-stage-moving` : null,
        this.fullscreen ? null : this.makeBorderRadius(this.roundness)
      ]
    },
    controlsCssClasses () {
      return [
        `${this.baseCss}-controls`,
        this.showLabels ? `${this.baseCss}-controls-labels` : null
      ]
    },
    currentLabels () {
      const app = this.appDefault('labels') || {}
      return {
        ...DEFAULT_LABELS,
        ...app,
        ...this.labels,
        views: { ...DEFAULT_LABELS.views, ...app.views, ...this.labels.views },
        errors: { ...DEFAULT_LABELS.errors, ...app.errors, ...this.labels.errors }
      }
    },
    loaded () {
      return this.state === 'loaded'
    },
    stageLabel () {
      return [this.label, this.currentLabels.stage].filter(Boolean).join(', ')
    },
    statusText () {
      return { loading: this.currentLabels.loading, loaded: [this.currentLabels.loaded, this.missingText].filter(Boolean).join('. ') }[this.state] || ''
    },
    errorText () {
      const { errors } = this.currentLabels
      const { code, files = [], extension = '' } = this.error || {}
      return fill(errors[code] || errors.failed, { files: files.join(', '), extension })
    },
    // the model is shown without them
    missingText () {
      return this.info && this.info.missing.length ? fill(this.currentLabels.missing, { files: this.info.missing.join(', ') }) : ''
    },
    actions () {
      const labels = this.currentLabels
      return [
        { icon: 'fit-to-screen-outline', label: labels.fit, run: () => this.fit() },
        { icon: 'restore', label: labels.reset, run: () => this.reset() }
      ]
    },
    toggles () {
      const labels = this.currentLabels
      return [
        { name: 'autoRotate', icon: 'rotate-3d-variant', label: labels.autoRotate },
        { name: 'upright', icon: 'spirit-level', label: labels.upright },
        { name: 'wireframe', icon: 'vector-triangle', label: labels.wireframe },
        { name: 'grid', icon: 'grid', label: labels.grid },
        { name: 'axes', icon: 'axis-arrow', label: labels.axes }
      ]
    }
  },
  props: {
    // v-model, the model turns on its own
    autoRotate: {
      type: Boolean,
      default: false
    },
    // v-model, the file's axes: x red, y green, z blue
    axes: {
      type: Boolean,
      default: false
    },
    // of the buttons
    color: {
      type: String,
      default: 'primary'
    },
    controls: {
      type: Boolean,
      default: true
    },
    // a button saving an image of the model
    downloadable: {
      type: Boolean,
      default: false
    },
    // bcq-ui/model-viewer-engine, or a function giving it (or a Promise of it)
    engine: {
      type: [Function, Object]
    },
    // v-model
    grid: {
      type: Boolean,
      default: false
    },
    height: {
      type: String,
      default: '400px'
    },
    // what the model is, for screen readers
    label: {
      type: String
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    // the visitor's own files, with a button or dropped
    openable: {
      type: Boolean,
      default: true
    },
    roundness: {
      type: String,
      default: 'md'
    },
    // text on the buttons, not only icons
    showLabels: {
      type: Boolean,
      default: true
    },
    // a url, a File or Blob, or several Files that belong together
    src: {
      type: [String, Object, Array]
    },
    // the file's axis that points up; auto: z in stl files, else y
    up: {
      type: String,
      default: 'auto',
      validator: value => ['auto', 'y', 'z'].includes(value)
    },
    // v-model, no tilting: up stays up
    upright: {
      type: Boolean,
      default: false
    },
    // v-model, null once it was turned by hand
    view: {
      type: String,
      default: '3d',
      validator: value => VIEWS.includes(value)
    },
    // v-model
    wireframe: {
      type: Boolean,
      default: false
    }
  },
  created () {
    // not reactive: three.js objects must stay what they are; the pressed pointers by id
    this.viewer = null
    this.loading = null
    this.pointers = new Map()
    this.initialView = this.view || '3d'
  },
  mounted () {
    const root = this.$refs.root
    this.canFullscreen = Boolean(root.requestFullscreen ? document.fullscreenEnabled : root.webkitRequestFullscreen)
    document.addEventListener('fullscreenchange', this.onFullscreenChange)
    document.addEventListener('webkitfullscreenchange', this.onFullscreenChange)
    // turning on its own is an animation nobody asked for; the button still starts it
    if (this.settings.autoRotate && prefersReducedMotion()) {
      this.settings.autoRotate = false
    }
    this.measureControls()
    this.resizeObserver = new ResizeObserver(() => this.measureControls())
    this.resizeObserver.observe(root)
    this.ready = this.start()
    this.ready.catch(error => {
      if (!this.src) {
        this.showError(error)
      }
    })
    if (this.src) {
      this.open(this.src)
    }
  },
  // buttons come and go with the props and the slot
  updated () {
    this.measureControls()
  },
  beforeUnmount () {
    this.resizeObserver.disconnect()
    document.removeEventListener('fullscreenchange', this.onFullscreenChange)
    document.removeEventListener('webkitfullscreenchange', this.onFullscreenChange)
    this.unmounting = true
    this.stopLoading()
    this.callViewer('dispose')
    this.viewer = null
  },
  methods: {
    // the engine and its canvas (a Promise)
    start () {
      const failed = cause => Object.assign(new Error('BcModelViewer: the engine prop has to give bcq-ui/model-viewer-engine, and three has to be installed'), { code: 'engine', cause })
      return Promise.resolve()
        .then(() => typeof this.engine === 'function' ? this.engine() : this.engine)
        .catch(error => Promise.reject(failed(error)))
        .then(module => {
          const source = module && (module.createModelViewer ? module : module.default)
          if (!source || typeof source.createModelViewer !== 'function') {
            throw failed()
          }
          if (!this.unmounting) {
            this.viewer = source.createModelViewer(this.$refs.canvas, { ...this.settings, up: this.up })
          }
        })
    },
    callViewer (name, ...values) {
      return this.viewer ? this.viewer[name](...values) : null
    },
    stopLoading () {
      if (this.loading) {
        this.loading.abort()
        this.loading = null
      }
    },
    showError (error) {
      const { code, files = [], extension } = error
      this.error = { code: typeof code === 'string' ? code : 'failed', files, extension }
      this.state = 'error'
      this.$emit('error', { code: this.error.code, message: this.errorText, files, cause: error })
    },
    applySetting (name, value) {
      if (this.settings[name] !== value) {
        this.settings[name] = value
        this.callViewer('set', { [name]: value, animate: !prefersReducedMotion() })
        if (name === 'autoRotate' && value) {
          this.leaveView()
        }
      }
    },
    toggleSetting (name) {
      this.applySetting(name, !this.settings[name])
      this.$emit(`update:${name}`, this.settings[name])
    },
    // the model no longer shows one of the views
    leaveView () {
      if (this.currentView !== null) {
        this.currentView = null
        this.$emit('update:view', null)
      }
    },
    chooseView (name) {
      this.viewsVisible = false
      this.setView(name)
    },
    rotate (x, y) {
      this.callViewer('rotate', x, y)
      this.leaveView()
    },
    roll (degrees) {
      if (!this.settings.upright) {
        this.callViewer('roll', degrees)
        this.leaveView()
      }
    },
    // from the middle of the stage
    positionOf ({ clientX, clientY }) {
      const rect = this.$refs.stage.getBoundingClientRect()
      return { x: clientX - rect.left - rect.width / 2, y: clientY - rect.top - rect.height / 2 }
    },
    onPointerDown ($event) {
      if (!this.loaded || this.pointers.size > 1) {
        return
      }
      $event.preventDefault()
      this.$refs.stage.focus({ preventScroll: true })
      this.$refs.stage.setPointerCapture($event.pointerId)
      this.pointers.set($event.pointerId, this.positionOf($event))
      // the right or middle button moves the model, like Shift
      this.panning = $event.button > 0
      this.moving = true
      this.callViewer('set', { paused: true })
    },
    onPointerMove ($event) {
      const last = this.pointers.get($event.pointerId)
      if (!last) {
        return
      }
      const position = this.positionOf($event)
      const x = position.x - last.x
      const y = position.y - last.y
      this.pointers.set($event.pointerId, position)
      if (!x && !y) {
        return
      }
      if (this.pointers.size === 1) {
        if (this.panning || $event.shiftKey) {
          this.callViewer('pan', x, y)
        } else if ($event.altKey) {
          this.roll(x / 2)
        } else {
          this.rotate(x, y)
        }
        return
      }
      // two fingers: zoom by their distance, tilt by their angle, move with the point between them
      const other = Array.from(this.pointers.entries()).find(([id]) => id !== $event.pointerId)[1]
      const distance = point => Math.max(1, Math.hypot(point.x - other.x, point.y - other.y))
      const angle = point => Math.atan2(point.y - other.y, point.x - other.x) * 180 / Math.PI
      const turned = (angle(position) - angle(last) + 540) % 360 - 180
      this.callViewer('pan', x / 2, y / 2)
      this.callViewer('zoom', distance(position) / distance(last), { x: (position.x + other.x) / 2, y: (position.y + other.y) / 2 })
      this.roll(turned)
    },
    onPointerUp ($event) {
      this.pointers.delete($event.pointerId)
      if (!this.pointers.size && this.moving) {
        this.moving = false
        this.callViewer('set', { paused: false })
      }
    },
    // the right button moves the model
    onContextMenu ($event) {
      if (this.loaded) {
        $event.preventDefault()
      }
    },
    // only with the focus, or pinching on a trackpad (ctrlKey): scrolling the page past it must not zoom
    onWheel ($event) {
      if (!this.loaded || !($event.ctrlKey || this.fullscreen || document.activeElement === this.$refs.stage)) {
        return
      }
      $event.preventDefault()
      const pixels = $event.deltaY * ($event.deltaMode === 1 ? 16 : 1)
      this.callViewer('zoom', Math.exp(-pixels * ($event.ctrlKey ? 0.01 : 0.002)), this.positionOf($event))
    },
    onKeyDown ($event) {
      // keys of the buttons in the empty slot are theirs
      if (!this.loaded || $event.target !== this.$refs.stage || $event.ctrlKey || $event.metaKey || $event.altKey) {
        return
      }
      const move = (x, y) => $event.shiftKey ? this.callViewer('pan', x * KEY_STEP, y * KEY_STEP) : this.rotate(x * KEY_STEP, y * KEY_STEP)
      const zoom = factor => this.callViewer('zoom', factor)
      const key = $event.key.length === 1 ? $event.key.toLowerCase() : $event.key
      const action = {
        ArrowLeft: () => move(-1, 0),
        ArrowRight: () => move(1, 0),
        ArrowUp: () => move(0, -1),
        ArrowDown: () => move(0, 1),
        '+': () => zoom(KEY_ZOOM),
        '=': () => zoom(KEY_ZOOM),
        '-': () => zoom(1 / KEY_ZOOM),
        q: () => this.roll(-KEY_ROLL),
        e: () => this.roll(KEY_ROLL),
        f: () => this.fit(),
        0: () => this.reset(),
        ' ': () => this.toggleSetting('autoRotate')
      }[key] || (VIEWS[Number(key) - 1] ? () => this.setView(VIEWS[Number(key) - 1]) : null)
      if (action) {
        $event.preventDefault()
        action()
      }
    },
    // the fewest rows, with the buttons spread evenly: 11 as 6 and 5, not 7 and 4
    measureControls () {
      const { controls } = this.$refs
      if (!controls || !this.showLabels || !controls.clientWidth) {
        return
      }
      // without the panel of the views, which is in here in full screen
      const count = Array.from(controls.children).filter(child => child.getAttribute('role') !== 'dialog').length
      const fitting = Math.max(1, Math.floor((controls.clientWidth + BUTTON_GAP) / (BUTTON_WIDTH + BUTTON_GAP)))
      this.columns = Math.max(1, Math.ceil(count / Math.ceil(count / fitting)))
    },
    // of a toolbar button; the title also shows a label that was cut
    buttonAttrs (icon, label, active = false) {
      return {
        [this.showLabels ? 'iconLeft' : 'icon']: icon,
        'aria-label': label,
        title: label,
        color: this.color,
        size: 'sm',
        variant: active ? 'solid' : 'ghost'
      }
    },
    // files from outside the browser
    hasFiles ($event) {
      return this.openable && Boolean($event.dataTransfer) && Array.from($event.dataTransfer.types).includes('Files')
    },
    onDragOver ($event) {
      if (this.hasFiles($event)) {
        $event.preventDefault()
        $event.dataTransfer.dropEffect = 'copy'
        this.dropping = true
      }
    },
    onDragLeave ($event) {
      if (!this.$refs.stage.contains($event.relatedTarget)) {
        this.dropping = false
      }
    },
    onDrop ($event) {
      this.dropping = false
      if (this.hasFiles($event)) {
        $event.preventDefault()
        this.open($event.dataTransfer.files)
      }
    },
    onFiles ($event) {
      // copied: emptying the input empties its list too, and lets the same file be chosen again
      const files = Array.from($event.target.files)
      $event.target.value = ''
      if (files.length) {
        this.open(files)
      }
    },
    openDialog () {
      const { input } = this.$refs
      // not on phones and tablets: they don't know the endings and would refuse the files
      input.accept = window.matchMedia('(pointer: coarse)').matches ? '' : FILE_ENDINGS.join(',')
      input.click()
    },
    toggleFullscreen () {
      const root = this.$refs.root
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        (document.exitFullscreen || document.webkitExitFullscreen).call(document)
      } else {
        Promise.resolve((root.requestFullscreen || root.webkitRequestFullscreen).call(root)).catch(() => {})
      }
    },
    onFullscreenChange () {
      this.viewsVisible = false
      this.fullscreen = (document.fullscreenElement || document.webkitFullscreenElement) === this.$refs.root
    },
    // public
    // shows a url, a File, or several Files; null for none. A Promise of what the load event gives, null when it failed
    // or something else was opened meanwhile
    open (source) {
      this.stopLoading()
      this.info = null
      this.error = null
      this.callViewer('clear')
      if (!source) {
        this.state = 'empty'
        return Promise.resolve(null)
      }
      const loading = new AbortController()
      const isCurrent = () => this.loading === loading
      this.loading = loading
      this.progress = null
      this.state = 'loading'
      return this.ready.then(() => isCurrent() ? this.viewer.load(source, {
        signal: loading.signal,
        view: this.currentView || this.initialView,
        onProgress: progress => {
          if (isCurrent()) {
            this.progress = progress.percent
            this.$emit('progress', progress)
          }
        }
      }) : null).then(info => {
        if (!info || !isCurrent()) {
          return null
        }
        this.loading = null
        this.info = info
        this.state = 'loaded'
        if (this.settings.autoRotate) {
          this.leaveView()
        }
        this.$emit('load', info)
        return info
      }).catch(error => {
        if (isCurrent()) {
          this.loading = null
          this.showError(error)
        }
        return null
      })
    },
    // the whole model, seen from the same side
    fit () {
      this.callViewer('fit', !prefersReducedMotion())
    },
    // 3d, front, back, left, right, top or bottom
    setView (name) {
      if (!VIEWS.includes(name)) {
        return
      }
      if (this.settings.autoRotate) {
        this.toggleSetting('autoRotate')
      }
      this.callViewer('setView', name, !prefersReducedMotion())
      if (this.currentView !== name) {
        this.currentView = name
        this.$emit('update:view', name)
      }
    },
    // back to the view it started with
    reset () {
      this.setView(this.initialView)
    },
    themeBackground () {
      return getComputedStyle(this.$refs.stage).backgroundColor
    },
    // what is shown, as a canvas; null without a model. background: a CSS color or 'transparent', the theme's by default
    toCanvas (scale = 2, background) {
      return this.loaded ? this.callViewer('toCanvas', scale, background || this.themeBackground()) : null
    },
    // png or jpeg (a Promise)
    toBlob (format = 'png', scale = 2, background) {
      return new Promise((resolve, reject) => {
        const canvas = this.toCanvas(scale, background)
        if (!canvas) {
          return reject(new Error('There is no model to export'))
        }
        canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('The image could not be exported')), TYPES[format] || TYPES.png, 0.92)
      })
    },
    // saves it on the visitor's device, by default named after the model
    download (fileName, format = 'png', scale = 2, background) {
      const name = fileName || (this.info ? this.info.name.replace(/\.[^.]+$/, '') : '') || 'model'
      return this.toBlob(format, scale, background).then(blob => saveBlob(blob, `${name}.${format}`))
    }
  }
}
</script>
<style>
.bc-model-viewer .bc-model-viewer-stage
{
  position: relative;
  overflow: hidden;
  background: var(--bc-model-viewer-background, var(--bg-theme-light, #ffffff));
  border: 1px solid rgba(128, 128, 128, 0.3);
  user-select: none;
  -webkit-user-select: none;
}

.bc-app-theme-dark .bc-model-viewer .bc-model-viewer-stage
{
  background: var(--bc-model-viewer-background, var(--bg-theme-dark, #000000));
}

.bc-model-viewer .bc-model-viewer-stage-ready
{
  cursor: grab;
  touch-action: none;
}

.bc-model-viewer .bc-model-viewer-stage-moving
{
  cursor: grabbing;
}

.bc-model-viewer .bc-model-viewer-stage:focus-visible
{
  outline: none;
  box-shadow: 0 0 0 2px var(--bg-theme-light), 0 0 0 4px var(--text-theme-light, currentColor);
}

.bc-app-theme-dark .bc-model-viewer .bc-model-viewer-stage:focus-visible
{
  box-shadow: 0 0 0 2px var(--bg-theme-dark), 0 0 0 4px var(--text-theme-dark, currentColor);
}

.bc-model-viewer .bc-model-viewer-canvas
{
  position: absolute;
  inset: 0;
}

.bc-model-viewer .bc-model-viewer-message
{
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 1rem;
  text-align: center;
  overflow-wrap: anywhere;
}

.bc-model-viewer .bc-model-viewer-missing
{
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  margin: 0;
  padding: 0.25rem 0.5rem;
  background: rgba(0, 0, 0, 0.65);
  color: rgb(255, 255, 255);
  overflow-wrap: anywhere;
  pointer-events: none;
}

.bc-model-viewer .bc-model-viewer-drop
{
  position: absolute;
  inset: 0;
  border: 2px dashed currentColor;
  border-radius: inherit;
  background: rgba(128, 128, 128, 0.2);
  pointer-events: none;
}

.bc-model-viewer .bc-model-viewer-controls
{
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  margin-top: 0.5rem;
}

/* with texts: equal widths, the last row is centered */
.bc-model-viewer .bc-model-viewer-controls-labels > :not([role="dialog"])
{
  flex: 0 0 auto;
  width: calc((100% - (var(--bc-model-viewer-columns) - 1) * 0.25rem) / var(--bc-model-viewer-columns) - 0.02px);
}

.bc-model-viewer .bc-model-viewer-controls-labels .bc-popover-activator .bc-btn
{
  width: 100%;
}

/* a table never gets narrower than its text: this way long texts are cut */
.bc-model-viewer .bc-model-viewer-controls-labels .bc-btn .bc-table-layout
{
  display: block;
  max-width: 100%;
}

.bc-model-viewer .bc-model-viewer-controls-labels .bc-btn .bc-table-layout-row
{
  display: flex;
  align-items: center;
  justify-content: center;
}

.bc-model-viewer .bc-model-viewer-controls-labels .bc-btn .bc-btn-label-cell
{
  min-width: 0;
}

.bc-model-viewer-views
{
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 110px;
  padding: 0.5rem;
}

.bc-model-viewer.bc-model-viewer-fullscreen
{
  display: flex;
  flex-direction: column;
  padding-bottom: 0.5rem;
  background: var(--bg-theme-light, #ffffff);
}

.bc-app-theme-dark .bc-model-viewer.bc-model-viewer-fullscreen
{
  background: var(--bg-theme-dark, #000000);
}

.bc-model-viewer.bc-model-viewer-fullscreen .bc-model-viewer-stage
{
  flex: 1 1 auto;
  min-height: 0;
  border-width: 0 0 1px;
}
</style>
