<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.props" v-model:value="config.sample" :label="getLang.codeBlockPage.sample" :items="sampleItems" :visible-items="5" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.highlighter" label="highlighter" :items="mapToDropdownArray(config.highlighters)" :visible-items="4" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.fontSize" label="font-size" :items="mapToDropdownArray(config.fontSizes)" :visible-items="4" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-text-field v-model:value="config.highlightLines" label="highlight-lines" :placeholder="getLang.codeBlockPage.linesHint" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.lineNumbers" label="line-numbers" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showLanguage" label="show-language" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.wrap" label="wrap" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-4']">
          <bc-code-block
            :code="sample.code"
            :font-size="config.fontSize[0]"
            :highlight-lines="config.highlightLines"
            :highlighter="currentHighlighter.highlighter"
            :language="sample.language"
            :line-numbers="config.lineNumbers"
            :show-language="config.showLanguage"
            :title="sample.title"
            :wrap="config.wrap"
            @copy="log('@copy', 'bc-code-block', {})" />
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

import { highlighter as highlightJs } from '../../helpers/highlighters/highlight-js.js'
import { highlighter as prism } from '../../helpers/highlighters/prism.js'
import { highlighter as shiki } from '../../helpers/highlighters/shiki.js'
// their sources, shown as the "setup" sample
import highlightJsCode from '../../helpers/highlighters/highlight-js.js?raw'
import prismCode from '../../helpers/highlighters/prism.js?raw'
import shikiCode from '../../helpers/highlighters/shiki.js?raw'

const HIGHLIGHTERS = {
  'highlight.js': { highlighter: highlightJs, code: highlightJsCode },
  Shiki: { highlighter: shiki, code: shikiCode },
  Prism: { highlighter: prism, code: prismCode }
}
const SETUP = 'setup'

export default {
  name: 'PageBcCodeBlock',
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
  computed: {
    // none: no highlighter
    currentHighlighter () {
      return HIGHLIGHTERS[this.config.highlighter[0]] || { code: this.getLang.codeBlockPage.noHighlighter }
    },
    sample () {
      const name = this.config.sample[0]
      return name === SETUP ? { title: 'highlighter.js', code: this.currentHighlighter.code, language: 'javascript' } : { ...this.config.samples[name], language: name }
    },
    sampleItems () {
      return [...this.mapToDropdownArray(Object.keys(this.config.samples)), { value: SETUP, label: this.getLang.codeBlockPage.setup }]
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
