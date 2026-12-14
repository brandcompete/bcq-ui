<template>
  <bc-container :class="componentCssClasses" role="group" :aria-label="title || null">
    <bc-container v-if="titleBar" :class="titleBarCssClasses">
      <span :class="[`${baseCss}-title`, 'flex-grow-1', 'text-center', 'truncate', 'select-none']" v-text="title" />
    </bc-container>
    <button v-if="copyable && commandsText" type="button" :class="copyButtonCssClasses" :title="copied ? copiedLabel : copyLabel" :aria-label="copied ? copiedLabel : copyLabel" @click="copy">
      <bc-icon :name="copied ? copiedIcon : copyIcon" :provider="iconProvider" />
    </button>
    <pre ref="screen" :class="screenCssClasses" :style="screenStyle" :aria-busy="typingActive ? 'true' : null"><code><span v-for="(line, index) in normalizedLines" :key="index" ref="lines" :class="lineCssClasses(line)"><span v-if="line.type === 'command'" :class="promptCssClasses(index)" aria-hidden="true">{{ line.prompt }} </span><span>{{ lineParts(line, index).visible }}</span><span v-if="isCursorLine(index)" :class="`${baseCss}-cursor`" aria-hidden="true" /><span v-if="lineParts(line, index).hidden" class="invisible" aria-hidden="true">{{ lineParts(line, index).hidden }}</span></span><span v-if="idlePrompt" :class="[`${baseCss}-line`, 'block', typingActive ? 'invisible' : null]" aria-hidden="true"><span :class="`${baseCss}-prompt`">{{ prompt }} </span><span :class="`${baseCss}-cursor`" /></span></code></pre>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'

const LINE_TYPES = ['command', 'output', 'comment', 'success', 'warning', 'error']

export default {
  name: 'BcTerminal',
  components: {
    BcContainer,
    BcIcon
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('terminal'),
      // typing animation: lines shown so far (the last one may still be typing) and its typed characters
      shownCount: 0,
      typedChars: 0,
      typingActive: false,
      timer: null,
      observer: null,
      // the animation waits until the terminal is in view and has lines (they may be loaded later)
      inView: false,
      played: false,
      copied: false,
      copiedTimer: null
    }
  },
  emits: [
    'copy',
    'typing-end'
  ],
  watch: {
    lines: {
      deep: true,
      handler () {
        if (!this.typing) {
          return
        }
        // new lines after the animation started are played again; lines arriving later start it
        if (this.played) {
          this.restart()
        } else {
          this.startWhenReady()
        }
      }
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.makeElevation(this.elevation),
        this.makeBorderRadius(this.roundness),
        this.makeFontSize(this.size),
        'relative',
        'overflow-hidden'
      ]
    },
    titleBarCssClasses () {
      return [
        `${this.baseCss}-title-bar`,
        'flex',
        'align-items-center',
        'gap-2',
        'px-3',
        'py-2'
      ]
    },
    copyButtonCssClasses () {
      return [
        `${this.baseCss}-copy`,
        this.copied ? `${this.baseCss}-copy-copied` : null,
        this.makeBorderRadius('sm'),
        'absolute',
        'cursor-pointer',
        'flex',
        'align-items-center'
      ]
    },
    screenCssClasses () {
      return [
        `${this.baseCss}-screen`,
        this.height ? 'overflow-auto' : null,
        'm-0',
        'p-3'
      ]
    },
    screenStyle () {
      return {
        height: this.height
      }
    },
    // strings are commands; objects can set type, text and prompt
    normalizedLines () {
      return this.lines.map(line => {
        if (typeof line === 'string') {
          return {
            type: 'command',
            text: line,
            prompt: this.prompt
          }
        }
        const item = line || {}
        return {
          type: LINE_TYPES.includes(item.type) ? item.type : 'output',
          text: item.text === undefined || item.text === null ? '' : String(item.text),
          prompt: item.prompt === undefined ? this.prompt : item.prompt
        }
      })
    },
    // what the copy button copies: the commands only, without prompts
    commandsText () {
      return this.normalizedLines.filter(line => line.type === 'command').map(line => line.text).join('\n')
    },
    animated () {
      return this.typing && !this.prefersReducedMotion()
    }
  },
  props: {
    copiedIcon: {
      type: String,
      default: 'check'
    },
    copiedLabel: {
      type: String,
      default: 'Copied'
    },
    copyable: {
      type: Boolean,
      default: true
    },
    copyIcon: {
      type: String,
      default: 'content-copy'
    },
    copyLabel: {
      type: String,
      default: 'Copy commands'
    },
    elevation: {
      type: String,
      default: 'md'
    },
    height: {
      type: String
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    idlePrompt: {
      type: Boolean,
      default: false
    },
    lineDelay: {
      type: Number,
      default: 400
    },
    lines: {
      type: Array,
      default () {
        return []
      }
    },
    prompt: {
      type: String,
      default: '$'
    },
    roundness: {
      type: String,
      default: 'md'
    },
    size: {
      type: String,
      default: 'sm'
    },
    title: {
      type: String
    },
    titleBar: {
      type: Boolean,
      default: true
    },
    typing: {
      type: Boolean,
      default: false
    },
    typingSpeed: {
      type: Number,
      default: 40
    }
  },
  mounted () {
    if (!this.animated) {
      return
    }
    // the animation starts once the terminal scrolls into view
    if (typeof IntersectionObserver === 'undefined') {
      this.inView = true
      this.startWhenReady()
      return
    }
    this.typingActive = true
    this.observer = new IntersectionObserver(entries => {
      this.inView = entries.some(entry => entry.isIntersecting)
      this.startWhenReady()
    }, {
      threshold: .25
    })
    this.observer.observe(this.$el)
  },
  unmounted () {
    this.stop()
    clearTimeout(this.copiedTimer)
    if (this.observer) {
      this.observer.disconnect()
    }
  },
  methods: {
    prefersReducedMotion () {
      return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    },
    lineCssClasses (line) {
      return [
        `${this.baseCss}-line`,
        `${this.baseCss}-line-${line.type}`,
        'block'
      ]
    },
    promptCssClasses (index) {
      return [
        `${this.baseCss}-prompt`,
        this.isLineHidden(index) ? 'invisible' : null,
        'select-none'
      ]
    },
    isLineHidden (index) {
      return this.typingActive && index >= this.shownCount
    },
    isCursorLine (index) {
      return this.typingActive && index === this.shownCount - 1
    },
    // the visible text of a line and the not yet typed rest, which keeps its place (no layout shift while typing)
    lineParts (line, index) {
      if (!this.typingActive) {
        return { visible: line.text, hidden: '' }
      }
      if (index >= this.shownCount) {
        return { visible: '', hidden: line.text }
      }
      if (index === this.shownCount - 1 && line.type === 'command') {
        return { visible: line.text.slice(0, this.typedChars), hidden: line.text.slice(this.typedChars) }
      }
      return { visible: line.text, hidden: '' }
    },
    // plays the typing animation from the start (with typing off, it does nothing)
    startWhenReady () {
      if (this.played || !this.inView || !this.normalizedLines.length) {
        return
      }
      if (this.observer) {
        this.observer.disconnect()
        this.observer = null
      }
      this.restart()
    },
    restart () {
      this.stop()
      if (!this.animated) {
        return
      }
      this.played = true
      this.shownCount = 0
      this.typedChars = 0
      this.typingActive = true
      this.nextLine()
    },
    stop () {
      clearTimeout(this.timer)
      this.timer = null
      this.typingActive = false
    },
    nextLine () {
      const lines = this.normalizedLines
      if (this.shownCount >= lines.length) {
        this.typingActive = false
        this.$emit('typing-end')
        return
      }
      const line = lines[this.shownCount]
      this.timer = setTimeout(() => {
        this.shownCount++
        this.typedChars = 0
        this.scrollToLine(this.shownCount - 1)
        if (line.type === 'command') {
          this.typeCharacter(line)
        } else {
          this.nextLine()
        }
      }, this.shownCount ? this.lineDelay : 0)
    },
    typeCharacter (line) {
      if (this.typedChars >= line.text.length) {
        this.nextLine()
        return
      }
      this.timer = setTimeout(() => {
        this.typedChars++
        this.typeCharacter(line)
      }, this.typingSpeed)
    },
    // with a height, keeps the current line in view (the not yet shown lines below it take their space already)
    scrollToLine (index) {
      const screen = this.$refs.screen
      const line = this.$refs.lines && this.$refs.lines[index]
      if (!this.height || !screen || !line) {
        return
      }
      const bottom = line.offsetTop + line.offsetHeight - screen.clientHeight + parseInt(getComputedStyle(screen).paddingBottom, 10)
      if (bottom > screen.scrollTop) {
        screen.scrollTop = bottom
      }
    },
    // copies the commands (without prompts) to the clipboard; resolves to false when the browser refuses
    // (no clipboard API outside https, denied permission, unfocused document)
    copy () {
      const text = this.commandsText
      if (typeof navigator === 'undefined' || !navigator.clipboard) {
        return Promise.resolve(false)
      }
      return navigator.clipboard.writeText(text).then(() => {
        this.copied = true
        this.$emit('copy', text)
        clearTimeout(this.copiedTimer)
        this.copiedTimer = setTimeout(() => {
          this.copied = false
        }, 2000)
        return true
      }).catch(() => false)
    }
  }
}
</script>
<style>
/* fallbacks: projects whose own variables.css copy predates bc-terminal have no --terminal-* variables */
.bc-terminal
{
  background: var(--terminal-background, rgb(24, 24, 27));
  border: solid 1px var(--terminal-border, rgba(255, 255, 255, .08));
  color: var(--terminal-output, rgb(170, 170, 178));
}

.bc-terminal .bc-terminal-title-bar
{
  background: var(--terminal-title-bar, rgb(39, 39, 42));
  border-bottom: solid 1px var(--terminal-border, rgba(255, 255, 255, .08));
  color: var(--terminal-output, rgb(170, 170, 178));
  min-height: 36px;
}

/* the title stays centered, clear of the copy button on the right */
/* width 0 + flex-grow: a long title is truncated instead of making the terminal (and its parents) as wide as the text */
.bc-terminal .bc-terminal-title
{
  padding: 0 32px;
  width: 0;
}

.bc-terminal .bc-terminal-copy
{
  background: transparent;
  border: none;
  color: var(--terminal-output, rgb(170, 170, 178));
  font-size: 1.1em;
  opacity: .6;
  padding: 4px;
  right: 8px;
  top: 4px;
  transition: opacity .2s;
  z-index: 1;
}

.bc-terminal .bc-terminal-copy:hover,
.bc-terminal .bc-terminal-copy:focus-visible,
.bc-terminal .bc-terminal-copy-copied
{
  opacity: 1;
}

.bc-terminal .bc-terminal-copy-copied
{
  color: var(--terminal-success, rgb(74, 222, 128));
}

.bc-terminal .bc-terminal-screen
{
  background: transparent;
  color: inherit;
  font-size: inherit;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

.bc-terminal .bc-terminal-screen code
{
  background: transparent;
  color: inherit;
  font-size: inherit;
  padding: 0;
}

.bc-terminal .bc-terminal-prompt
{
  color: var(--terminal-prompt, rgb(66, 211, 146));
}

.bc-terminal .bc-terminal-line-command
{
  color: var(--terminal-command, rgb(250, 250, 250));
}

.bc-terminal .bc-terminal-line-comment
{
  color: var(--terminal-comment, rgb(113, 113, 122));
}

.bc-terminal .bc-terminal-line-success
{
  color: var(--terminal-success, rgb(74, 222, 128));
}

.bc-terminal .bc-terminal-line-warning
{
  color: var(--terminal-warning, rgb(250, 204, 21));
}

.bc-terminal .bc-terminal-line-error
{
  color: var(--terminal-error, rgb(248, 113, 113));
}

.bc-terminal .bc-terminal-cursor
{
  animation: bc-terminal-blink 1s steps(1) infinite;
  background: var(--terminal-command, rgb(250, 250, 250));
  display: inline-block;
  height: 1.1em;
  margin-left: 1px;
  vertical-align: text-bottom;
  width: .55em;
}

@keyframes bc-terminal-blink
{
  50%
  {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce)
{
  .bc-terminal .bc-terminal-cursor
  {
    animation: none;
  }
}
</style>
