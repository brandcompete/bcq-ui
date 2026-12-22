<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.snapPointsSelection" label="snap-points" :items="mapToDropdownArray(config.snapPointsOptions)" :visible-items="config.snapPointsOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.maxWidth" label="max-width" :items="mapToDropdownArray(config.maxWidths)" :visible-items="config.maxWidths.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.modal" label="modal" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.persistent" label="persistent" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.swipeToClose" label="swipe-to-close" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.handle" label="handle" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.dismissButton" label="dismiss-button" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.backdropBlur" label="backdrop-blur" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showFooter" label="footer slot" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid :class="['p-2']">
          <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['p-1']">
            <bc-btn :icon-left="$icons.share" :block="true" @click="shareVisible = true">Share sheet</bc-btn>
          </bc-grid-col>
          <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['p-1']">
            <bc-btn :icon-left="$icons.filter" variant="outline" :block="true" @click="formVisible = true">Sheet with a form</bc-btn>
          </bc-grid-col>
        </bc-grid>
        <bc-divider />
        <bc-container :class="['text-center', 'text-sm', 'py-2', 'opacity-70']">
          <code-chunk>v-model:visible: {{ shareVisible }}, v-model:snap: {{ snap }}</code-chunk>
        </bc-container>
        <!-- the configurable sheet -->
        <bc-bottom-sheet
          v-model:visible="shareVisible"
          v-model:snap="snap"
          title="Share this page"
          :snap-points="currentSnapPoints"
          :max-width="config.maxWidth[0]"
          :modal="config.modal"
          :persistent="config.persistent"
          :swipe-to-close="config.swipeToClose"
          :handle="config.handle"
          :dismiss-button="config.dismissButton"
          :backdrop-blur="config.backdropBlur"
          @update:visible="onUpdateVisible"
          @update:snap="onUpdateSnap">
          <p :class="['text-sm', 'opacity-70', 'mb-4']">Drag the handle or the title down to close the sheet{{ currentSnapPoints.length > 1 ? ', or up and down between the snap points' : '' }}. Escape closes it too, unless it is persistent.</p>
          <bc-grid>
            <bc-grid-col v-for="target in config.shareTargets" :key="target.label" :xl="3" :lg="3" :md="3" :sm="3" :xs="6" :class="['p-1']">
              <bc-btn :icon-left="target.icon" variant="ghost" :block="true" @click="onShare(target.label)">{{ target.label }}</bc-btn>
            </bc-grid-col>
          </bc-grid>
          <p v-for="paragraph in config.paragraphs" :key="paragraph" :class="['text-sm', 'mt-4']">{{ paragraph }}</p>
          <template v-if="config.showFooter" v-slot:footer>
            <bc-container display="flex" :class="['justify-content-end', 'gap-2']">
              <bc-btn variant="ghost" @click="shareVisible = false">Cancel</bc-btn>
              <bc-btn :icon-left="$icons.copy" @click="onShare('Copy link')">Copy link</bc-btn>
            </bc-container>
          </template>
        </bc-bottom-sheet>
        <!-- a form: the dropdown's list opens above the sheet -->
        <bc-bottom-sheet v-model:visible="formVisible" :dismiss-button="true" :persistent="formDirty" @update:visible="onUpdateVisible">
          <template v-slot:header>
            <bc-container :class="['text-lg', 'font-semibold']">Filter products</bc-container>
            <bc-container :class="['text-sm', 'opacity-70']">{{ formDirty ? 'Unsaved changes: apply or reset to close' : 'Custom header slot' }}</bc-container>
          </template>
          <bc-text-field v-model:value="form.search" label="Search" :class="['mb-3']" />
          <bc-dropdown v-model:value="form.category" label="Category" :items="mapToDropdownArray(config.categories)" :visible-items="config.categories.length" :class="['mb-3']" />
          <bc-slider v-model:value="form.price" label="Maximum price" :min="0" :max="500" />
          <template v-slot:footer>
            <bc-container display="flex" :class="['justify-content-end', 'gap-2']">
              <bc-btn variant="ghost" @click="resetForm">Reset</bc-btn>
              <bc-btn @click="applyForm">Apply</bc-btn>
            </bc-container>
          </template>
        </bc-bottom-sheet>
      </flat-card>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

const EMPTY_FORM = {
  search: '',
  category: [],
  price: 500
}

export default {
  name: 'PageBcBottomSheet',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      shareVisible: false,
      formVisible: false,
      snap: 0,
      form: { ...EMPTY_FORM }
    }
  },
  computed: {
    currentSnapPoints () {
      const selection = this.config.snapPointsSelection[0]
      return selection === 'none' ? [] : selection.split(', ')
    },
    formDirty () {
      return this.form.search !== EMPTY_FORM.search || this.form.category.length > 0 || this.form.price !== EMPTY_FORM.price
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
    onUpdateVisible ($event) {
      this.log('@update:visible', 'bc-bottom-sheet', $event)
    },
    onUpdateSnap ($event) {
      this.log('@update:snap', 'bc-bottom-sheet', $event)
    },
    onShare (target) {
      this.log('share', 'bc-bottom-sheet', target)
      this.shareVisible = false
    },
    resetForm () {
      this.form = { ...EMPTY_FORM, category: [] }
    },
    applyForm () {
      this.log('apply', 'bc-bottom-sheet', JSON.stringify(this.form))
      this.resetForm()
      this.formVisible = false
    }
  }
}
</script>
