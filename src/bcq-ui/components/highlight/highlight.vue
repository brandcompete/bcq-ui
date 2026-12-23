<template>
  <component :is="tag" ref="root" :class="componentCssClasses"><template v-for="segment in segments" :key="segment.key"><mark v-if="segment.match" :class="markCssClasses(segment)" :data-index="segment.index" :aria-current="segment.index === activeIndex ? 'true' : null" @click="onMarkClick(segment, $event)"><slot name="mark" v-bind="markScope(segment)">{{ segment.text }}</slot></mark><template v-else>{{ segment.text }}</template></template></component>
</template>
<script>
import methods from '../../mixins/methods'

// letters, digits and the underscore: what counts as part of a word for whole-word
const WORD_CHAR = /[\p{L}\p{N}_]/u
const ACCENTS = /\p{M}/gu

export default {
  name: 'BcHighlight',
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('highlight')
    }
  },
  emits: [
    'mark-click',
    'matches',
    'update:active-index'
  ],
  watch: {
    matches: {
      immediate: true,
      handler (value) {
        this.$emit('matches', value.map(match => ({ text: match.text, start: match.start, end: match.end, term: match.term.text, index: match.index })))
      }
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.isNavigable ? `${this.baseCss}-navigable` : null
      ]
    },
    // active-index is bound: a click on a mark makes it the current one
    isNavigable () {
      return this.activeIndex !== undefined
    },
    // the query as { text, color, variant } terms, each normalized like the text; short and empty ones left out
    terms () {
      const list = Array.isArray(this.query) ? this.query : [this.query]
      const terms = []
      list.forEach(item => {
        const term = typeof item === 'string' ? { text: item } : (item && typeof item.text === 'string' ? item : null)
        if (!term) {
          return
        }
        const words = this.splitWords ? term.text.split(/\s+/) : [term.text.trim()]
        words.forEach(word => {
          const needle = this.normalize(word).text
          if (word.length >= Math.max(this.minLength, 1) && needle) {
            terms.push({ ...term, text: word, needle })
          }
        })
      })
      return terms
    },
    // the text normalized (lower case unless case-sensitive, accents removed with ignore-accents) and, for every
    // normalized character, where it starts and ends in the original text
    source () {
      return this.normalize(this.text || '')
    },
    // every match, left to right, none overlapping: at the same place the longest term wins
    matches () {
      const { text, starts, ends } = this.source
      const original = this.text || ''
      const found = []
      this.terms.forEach(term => {
        let position = text.indexOf(term.needle)
        while (position !== -1) {
          const start = starts[position]
          const end = ends[position + term.needle.length - 1]
          if (!this.wholeWord || this.isWordBoundary(original, start, end)) {
            found.push({ start, end, term })
          }
          position = text.indexOf(term.needle, position + 1)
        }
      })
      found.sort((a, b) => a.start - b.start || b.end - a.end)
      const matches = []
      let last = 0
      found.forEach(match => {
        if (match.start >= last) {
          matches.push({ ...match, text: original.slice(match.start, match.end), index: matches.length })
          last = match.end
        }
      })
      return matches
    },
    segments () {
      const original = this.text || ''
      const segments = []
      let last = 0
      this.matches.forEach(match => {
        if (match.start > last) {
          segments.push({ key: `t${last}`, text: original.slice(last, match.start) })
        }
        segments.push({ key: `m${match.start}`, text: match.text, match: true, index: match.index, term: match.term })
        last = match.end
      })
      if (last < original.length) {
        segments.push({ key: `t${last}`, text: original.slice(last) })
      }
      return segments
    }
  },
  props: {
    // the match marked as the current one (e.g. find next / previous), drawn in active-variant; v-model:active-index,
    // a click on a mark sets it
    activeIndex: {
      type: Number
    },
    activeVariant: {
      type: String,
      default: 'solid'
    },
    caseSensitive: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: 'caution'
    },
    // "Munchen" finds "München" and the other way round
    ignoreAccents: {
      type: Boolean,
      default: false
    },
    // shorter terms are not marked (e.g. while typing the first letters of a search)
    minLength: {
      type: Number,
      default: 1
    },
    // a string, or an array of strings and { text, color, variant } objects
    query: {
      type: [String, Array],
      default: ''
    },
    roundness: {
      type: String,
      default: 'xs'
    },
    // every word of the query marked on its own, not only the whole phrase
    splitWords: {
      type: Boolean,
      default: false
    },
    tag: {
      type: String,
      default: 'span'
    },
    text: {
      type: String,
      default: ''
    },
    variant: {
      type: String,
      default: 'soft'
    },
    wholeWord: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    // character by character (code points, so emoji stay whole), keeping each normalized character's origin
    normalize (value) {
      let text = ''
      const starts = []
      const ends = []
      let offset = 0
      Array.from(value).forEach(char => {
        let normalized = this.ignoreAccents ? char.normalize('NFD').replace(ACCENTS, '') : char
        if (!this.caseSensitive) {
          normalized = normalized.toLowerCase()
        }
        Array.from(normalized).forEach(part => {
          text += part
          for (let i = 0; i < part.length; i++) {
            starts.push(offset)
            ends.push(offset + char.length)
          }
        })
        offset += char.length
      })
      return { text, starts, ends }
    },
    isWordBoundary (text, start, end) {
      const before = start > 0 ? Array.from(text.slice(Math.max(0, start - 2), start)).pop() : ''
      const after = end < text.length ? Array.from(text.slice(end, end + 2))[0] : ''
      return !(before && WORD_CHAR.test(before)) && !(after && WORD_CHAR.test(after))
    },
    markCssClasses (segment) {
      const active = segment.index === this.activeIndex
      return [
        `${this.baseCss}-mark`,
        active ? `${this.baseCss}-mark-active` : null,
        this.makeUiColorVariant(segment.term.color || this.color, active ? this.activeVariant : (segment.term.variant || this.variant)),
        this.makeBorderRadius(this.roundness)
      ]
    },
    markScope (segment) {
      return {
        text: segment.text,
        index: segment.index,
        term: segment.term.text,
        active: segment.index === this.activeIndex
      }
    },
    onMarkClick (segment, event) {
      this.$emit('mark-click', { ...this.markScope(segment), $event: event })
      if (this.isNavigable && segment.index !== this.activeIndex) {
        this.$emit('update:active-index', segment.index)
      }
    },
    // scrolls a match into view (public), e.g. after changing active-index
    scrollToMatch (index, options = { block: 'nearest', behavior: 'smooth' }) {
      const mark = this.$refs.root?.querySelector(`[data-index="${index}"]`)
      if (mark) {
        mark.scrollIntoView(options)
      }
    }
  }
}
</script>
<style>
.bc-highlight .bc-highlight-mark
{
  padding: 0 0.1em;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}

.bc-highlight.bc-highlight-navigable .bc-highlight-mark
{
  cursor: pointer;
}

.bc-highlight .bc-highlight-mark-active
{
  box-shadow: 0 0 0 1px currentColor;
}
</style>
