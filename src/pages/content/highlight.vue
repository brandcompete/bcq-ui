<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
              <bc-text-field v-model:value="query" label="query" :icon-left="$icons.search" clearable />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.caseSensitive" label="case-sensitive" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.ignoreAccents" label="ignore-accents" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.wholeWord" label="whole-word" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.splitWords" label="split-words" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <bc-highlight
            ref="highlight"
            tag="p"
            :text="config.text"
            :query="query"
            :color="config.color[0]"
            :variant="config.variant[0]"
            :case-sensitive="config.caseSensitive"
            :ignore-accents="config.ignoreAccents"
            :whole-word="config.wholeWord"
            :split-words="config.splitWords"
            v-model:active-index="active"
            :class="['text-base', 'm-0', 'highlight-demo-text']"
            @matches="onMatches" />
        </bc-container>
        <bc-divider />
        <bc-container :class="['p-3', 'flex', 'align-items-center', 'justify-content-center', 'flex-wrap', 'gap-2']">
          <bc-btn size="sm" variant="outline" :icon="$icons.chevronUp" :disabled="!matchCount" :aria-label="config.previous" :title="config.previous" @click="step(-1)" />
          <bc-btn size="sm" variant="outline" :icon="$icons.chevronDown" :disabled="!matchCount" :aria-label="config.next" :title="config.next" @click="step(1)" />
          <code-chunk role="status">active-index: {{ matchCount ? active : 'none' }} · {{ matchCount ? `${active + 1} of ${matchCount}` : 'no matches' }}</code-chunk>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-container :class="['p-3']">
          <!-- the terms as JSON to play with; while it doesn't parse, the last valid terms stay marked -->
          <bc-text-field
            v-model:value="termsJson"
            label="query"
            :hint="termsError || config.termsHint"
            :error="!!termsError"
            :rows="8"
            :spellcheck="false"
            :class="['highlight-demo-json', 'mb-3']"
            multiline
            auto-resize
            block
            @update:value="onTermsInput" />
          <bc-highlight tag="p" :text="config.colorsText" :query="terms" whole-word :class="['text-base', 'm-0', 'text-center']" />
        </bc-container>
        <bc-container :class="['text-sm', 'pb-3', 'px-3', 'opacity-70', 'text-center']" v-html="config.colorsHint" />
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
  name: 'PageBcHighlight',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      query: '',
      active: 0,
      matchCount: 0,
      terms: [],
      termsJson: '',
      termsError: ''
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
        this.query = data.config.query
        this.terms = data.config.colorsQuery
        this.termsJson = this.formatTerms(data.config.colorsQuery)
      })
    },
    // one term per line, so it reads and edits like the docs
    formatTerms (terms) {
      return `[\n${terms.map(term => `  ${JSON.stringify(term).replace(/,"/g, ', "').replace(/":/g, '": ')}`).join(',\n')}\n]`
    },
    onTermsInput (value) {
      try {
        const terms = JSON.parse(value)
        if (!Array.isArray(terms)) {
          throw new Error(this.config.termsNotArray)
        }
        this.terms = terms
        this.termsError = ''
      } catch (error) {
        this.termsError = error.message
      }
    },
    // a new query starts at the first match
    onMatches (matches) {
      if (matches.length !== this.matchCount || this.active >= matches.length) {
        this.active = 0
      }
      this.matchCount = matches.length
    },
    // find next / previous: wraps around, scrolls the match into view
    step (direction) {
      this.active = (this.active + direction + this.matchCount) % this.matchCount
      this.$nextTick(() => {
        this.$refs.highlight.scrollToMatch(this.active)
      })
    }
  }
}
</script>
<style>
.highlight-demo-text
{
  line-height: 1.7;
}

.highlight-demo-json textarea
{
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.85em;
}
</style>
