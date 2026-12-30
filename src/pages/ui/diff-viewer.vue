<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.mode" label="mode" :items="mapToDropdownArray(config.modes)" :visible-items="config.modes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.expand" v-model:value="config.context" label="context" :items="mapToDropdownArray(config.contexts)" :visible-items="config.contexts.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(config.sizes)" :visible-items="config.sizes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.wordDiff" label="word-diff" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.ignoreWhitespace" label="ignore-whitespace" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.lineNumbers" label="line-numbers" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.wrap" label="wrap" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <bc-diff-viewer
            :before="config.before"
            :after="config.after"
            :before-label="config.beforeLabel"
            :after-label="config.afterLabel"
            :mode="config.mode[0]"
            :context="Number(config.context[0])"
            :size="config.size[0]"
            :word-diff="config.wordDiff"
            :ignore-whitespace="config.ignoreWhitespace"
            :line-numbers="config.lineNumbers"
            :wrap="config.wrap" />
        </bc-container>
        <!-- the two texts, to try it out -->
        <bc-container :class="['px-3', 'pb-3']">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12">
              <bc-text-field v-model:value="config.before" label="before" :rows="7" :spellcheck="false" :class="['diff-viewer-demo-field']" multiline block />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12">
              <bc-text-field v-model:value="config.after" label="after" :rows="7" :spellcheck="false" :class="['diff-viewer-demo-field']" multiline block />
            </bc-grid-col>
          </bc-grid>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]" :title="config.objectsTitle">
        <bc-container :class="['p-3']">
          <bc-diff-viewer :before="config.recordBefore" :after="config.recordAfter" :after-label="config.recordLabel" mode="unified" :context="1" sort-keys />
          <p :class="['text-sm', 'opacity-70', 'text-center', 'mt-3', 'mb-0']" v-html="config.objectsHint" />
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
  name: 'PageBcDiffViewer',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null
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
    }
  }
}
</script>
<style>
.diff-viewer-demo-field textarea
{
  font-family: var(--font-family-monospace);
  font-size: 0.85em;
}
</style>
