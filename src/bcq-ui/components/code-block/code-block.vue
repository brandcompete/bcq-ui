<template>
  <div :class="componentCssClasses">
    <div v-if="hasHeader" :class="[`${baseCss}-header`]">
      <slot name="header">
        <span :class="[`${baseCss}-title`]">{{ title }}</span>
        <span v-if="showLanguage && language" :class="[`${baseCss}-language`]">{{ language }}</span>
      </slot>
      <slot name="actions" />
      <bc-copy-btn v-if="copyable" :text="code" :labels="copyLabels" color="secondary" variant="ghost" size="xs" @copy="$emit('copy', $event)" />
    </div>
    <bc-copy-btn v-else-if="copyable" :text="code" :labels="copyLabels" color="secondary" variant="soft" size="xs" :class="[`${baseCss}-copy`]" @copy="$emit('copy', $event)" />
    <!-- one line: spaces and line breaks inside a pre are shown -->
    <pre role="group" tabindex="0" :aria-label="title || currentLabels.code" :class="[`${baseCss}-scroll`]" :style="scrollStyle"><code :class="[`${baseCss}-code`]"><span v-for="line in lines" :key="line.number" :class="line.cssClasses" :data-line="line.number" v-html="line.html" /></code></pre>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcCopyBtn from '../copy-btn/copy-btn.vue'
import { escapeHtml, innerCode, lineMatcher, splitLines } from './lines.js'

const DEFAULT_LABELS = {
  code: 'Code',
  copy: 'Copy',
  copied: 'Copied',
  failed: 'Copy failed'
}

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcCodeBlock',
  components: {
    BcCopyBtn
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('code-block'),
      // the highlighter's HTML; null: the plain code
      highlighted: null
    }
  },
  emits: [
    'copy',
    'highlight-error'
  ],
  watch: {
    code () {
      this.highlight()
    },
    highlighter () {
      this.highlight()
    },
    language () {
      this.highlight()
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.makeFontSize(this.fontSize),
        this.makeBorderRadius(this.roundness),
        this.makeElevation(this.elevation),
        this.lineNumbers ? `${this.baseCss}-numbered` : null,
        this.wrap ? `${this.baseCss}-wrap` : null
      ]
    },
    currentLabels () {
      return { ...DEFAULT_LABELS, ...this.appDefault('labels'), ...this.labels }
    },
    copyLabels () {
      const { copy, copied, failed } = this.currentLabels
      return { copy, copied, failed }
    },
    hasHeader () {
      return Boolean(this.title || (this.showLanguage && this.language) || this.$slots.header || this.$slots.actions)
    },
    lines () {
      const isMarked = lineMatcher(this.highlightLines)
      const html = this.highlighted === null ? escapeHtml(this.code) : this.highlighted
      return splitLines(html).map((line, index) => {
        const number = this.startLine + index
        return {
          number,
          // the line break gives empty lines their height
          html: `${line}\n`,
          cssClasses: [
            `${this.baseCss}-line`,
            isMarked(number) ? `${this.baseCss}-line-highlighted` : null
          ]
        }
      })
    },
    scrollStyle () {
      return {
        maxHeight: this.maxHeight,
        '--bc-code-block-digits': String(this.startLine + this.lines.length - 1).length
      }
    }
  },
  props: {
    code: {
      type: String,
      default: ''
    },
    copyable: {
      type: Boolean,
      default: true
    },
    elevation: {
      type: String,
      default: 'none'
    },
    fontSize: {
      type: String,
      default: 'sm'
    },
    // an array: the app's defaults leave props of the type Function alone, and a highlighter is set once for the app
    highlighter: {
      type: [Function]
    },
    highlightLines: {
      type: [Array, Number, String]
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    language: {
      type: String
    },
    lineNumbers: {
      type: Boolean,
      default: false
    },
    maxHeight: {
      type: String
    },
    roundness: {
      type: String,
      default: 'md'
    },
    showLanguage: {
      type: Boolean,
      default: false
    },
    startLine: {
      type: Number,
      default: 1
    },
    title: {
      type: String
    },
    wrap: {
      type: Boolean,
      default: false
    }
  },
  // not mounted: server-rendered pages get the highlighted code too
  created () {
    this.highlight()
  },
  methods: {
    highlight () {
      // a slow answer for code that has changed since is dropped
      const run = this.run = (this.run || 0) + 1
      const done = html => {
        if (run === this.run) {
          this.highlighted = typeof html === 'string' ? innerCode(html) : null
        }
      }
      // e.g. a language the highlighter doesn't know: the code stays readable without colors
      const fail = error => {
        if (run === this.run) {
          this.highlighted = null
          this.$emit('highlight-error', error)
        }
      }
      if (!this.highlighter) {
        return done(null)
      }
      try {
        const result = this.highlighter(this.code, this.language)
        if (result && typeof result.then === 'function') {
          done(null)
          result.then(done, fail)
        } else {
          done(result)
        }
      } catch (error) {
        fail(error)
      }
    }
  }
}
</script>
<style>
/* contain: a flex or grid parent would otherwise grow to the longest line instead of letting it scroll */
.bc-code-block
{
  position: relative;
  contain: inline-size;
  overflow: hidden;
  border: 1px solid var(--border-color-light);
  background: var(--code-block-background-light);
  color: var(--code-block-text-light);
}

.bc-app-theme-dark .bc-code-block
{
  border-color: var(--border-color-dark);
  background: var(--code-block-background-dark);
  color: var(--code-block-text-dark);
}

.bc-code-block .bc-code-block-header
{
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.5rem;
  padding: 0.25rem 0.5rem 0.25rem 0.75rem;
  border-bottom: 1px solid var(--border-color-light);
}

.bc-app-theme-dark .bc-code-block .bc-code-block-header
{
  border-color: var(--border-color-dark);
}

.bc-code-block .bc-code-block-title
{
  flex: 1 1 0;
  min-width: 0;
  overflow-wrap: anywhere;
  font-weight: 600;
}

.bc-code-block .bc-code-block-language
{
  opacity: 0.75;
}

.bc-code-block .bc-code-block-copy
{
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  z-index: 1;
}

.bc-code-block .bc-code-block-scroll
{
  margin: 0;
  overflow: auto;
}

.bc-code-block .bc-code-block-scroll:focus-visible
{
  outline: none;
  box-shadow: inset 0 0 0 2px currentColor;
}

/* as wide as the longest line, so the background of a highlighted line doesn't end where the scrolling starts */
.bc-code-block .bc-code-block-code
{
  display: block;
  width: max-content;
  min-width: 100%;
  padding: 0.75rem 0;
  font-size: inherit;
  line-height: 1.6;
}

.bc-code-block .bc-code-block-line
{
  display: block;
  position: relative;
  padding: 0 0.75rem;
  white-space: pre;
}

.bc-code-block.bc-code-block-wrap .bc-code-block-code
{
  width: auto;
}

.bc-code-block.bc-code-block-wrap .bc-code-block-line
{
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.bc-code-block.bc-code-block-numbered .bc-code-block-line
{
  padding-left: calc(var(--bc-code-block-digits) * 1ch + 1.75rem);
}

/* generated, so the numbers are neither selected nor copied with the code */
.bc-code-block.bc-code-block-numbered .bc-code-block-line::before
{
  content: attr(data-line);
  position: absolute;
  left: 0.75rem;
  width: calc(var(--bc-code-block-digits) * 1ch);
  text-align: right;
  opacity: 0.6;
}

.bc-code-block .bc-code-block-line-highlighted
{
  background: var(--code-block-line-light);
  box-shadow: inset 3px 0 0 var(--code-block-line-border-light);
}

.bc-app-theme-dark .bc-code-block .bc-code-block-line-highlighted
{
  background: var(--code-block-line-dark);
  box-shadow: inset 3px 0 0 var(--code-block-line-border-dark);
}

/* the class names of highlight.js and Prism (.token); the color of the theme is picked once, here */
.bc-code-block
{
  --code-block-keyword: var(--code-block-keyword-light);
  --code-block-string: var(--code-block-string-light);
  --code-block-number: var(--code-block-number-light);
  --code-block-comment: var(--code-block-comment-light);
  --code-block-title: var(--code-block-title-light);
  --code-block-tag: var(--code-block-tag-light);
  --code-block-type: var(--code-block-type-light);
  --code-block-text: var(--code-block-text-light);
}

.bc-app-theme-dark .bc-code-block
{
  --code-block-keyword: var(--code-block-keyword-dark);
  --code-block-string: var(--code-block-string-dark);
  --code-block-number: var(--code-block-number-dark);
  --code-block-comment: var(--code-block-comment-dark);
  --code-block-title: var(--code-block-title-dark);
  --code-block-tag: var(--code-block-tag-dark);
  --code-block-type: var(--code-block-type-dark);
  --code-block-text: var(--code-block-text-dark);
}

.bc-code-block :is(.hljs-keyword, .hljs-doctag, .hljs-template-tag, .hljs-deletion, .token.keyword, .token.atrule, .token.important, .token.deleted)
{
  color: var(--code-block-keyword);
}

.bc-code-block :is(.hljs-string, .hljs-regexp, .hljs-link, .token.string, .token.char, .token.regex, .token.attr-value, .token.url)
{
  color: var(--code-block-string);
}

.bc-code-block :is(.hljs-number, .hljs-literal, .hljs-attr, .hljs-attribute, .hljs-variable, .hljs-template-variable, .hljs-symbol, .hljs-meta, .token.number, .token.boolean, .token.constant, .token.symbol, .token.attr-name, .token.property, .token.variable)
{
  color: var(--code-block-number);
}

.bc-code-block :is(.hljs-comment, .hljs-quote, .token.comment, .token.prolog, .token.doctype, .token.cdata)
{
  color: var(--code-block-comment);
}

.bc-code-block :is(.hljs-title, .hljs-section, .token.function, .token.title)
{
  color: var(--code-block-title);
}

.bc-code-block :is(.hljs-name, .hljs-selector-tag, .hljs-selector-class, .hljs-selector-id, .hljs-selector-attr, .hljs-selector-pseudo, .hljs-addition, .token.tag, .token.selector, .token.inserted)
{
  color: var(--code-block-tag);
}

.bc-code-block :is(.hljs-built_in, .hljs-type, .hljs-bullet, .hljs-variable.language_, .token.builtin, .token.class-name)
{
  color: var(--code-block-type);
}

/* inside a template string, the code is no string */
.bc-code-block :is(.hljs-subst, .token.interpolation, .token.punctuation)
{
  color: var(--code-block-text);
}

.bc-code-block :is(.hljs-strong, .token.bold)
{
  font-weight: 700;
}

.bc-code-block :is(.hljs-emphasis, .token.italic)
{
  font-style: italic;
}

/* Shiki with a light and a dark theme and defaultColor: false leaves both colors in variables */
.bc-code-block [style*="--shiki-light"]
{
  color: var(--shiki-light);
}

.bc-app-theme-dark .bc-code-block [style*="--shiki-dark"]
{
  color: var(--shiki-dark);
}
</style>
