<template>
  <bc-container :class="componentCssClasses" role="group" :aria-label="title || null">
    <bc-container v-if="titleBar" :class="titleBarCssClasses">
      <span :class="[`${baseCss}-title`, 'flex-grow-1', 'text-center', 'truncate', 'select-none']" v-text="title" />
    </bc-container>
    <button v-if="copyable && commandsText" type="button" :class="copyButtonCssClasses" :title="copied ? copiedLabel : copyLabel" :aria-label="copied ? copiedLabel : copyLabel" @click="copy">
      <bc-icon :name="copied ? copiedIcon : copyIcon" :provider="iconProvider" />
    </button>
    <pre ref="screen" :class="screenCssClasses" :style="screenStyle" :aria-busy="typingActive && !interactive ? 'true' : null" @click="onScreenClick"><code><template v-if="!linesCleared"><span v-for="(line, index) in normalizedLines" :key="index" ref="lines" :class="lineCssClasses(line)"><span v-if="line.type === 'command'" :class="promptCssClasses(index)" aria-hidden="true">{{ line.prompt }} </span><span>{{ lineParts(line, index).visible }}</span><span v-if="isCursorLine(index)" :class="`${baseCss}-cursor`" aria-hidden="true" /><span v-if="lineParts(line, index).hidden" class="invisible" aria-hidden="true">{{ lineParts(line, index).hidden }}</span></span></template><span v-if="interactive" role="log" :aria-label="currentLabels.output" :class="['block']"><span v-for="line in entries" :key="line.id" :class="lineCssClasses(line)"><span v-if="line.type === 'command'" :class="[`${baseCss}-prompt`, 'select-none']" aria-hidden="true">{{ line.prompt }} </span><span>{{ line.text }}</span></span></span><span v-if="interactive && running" :class="[`${baseCss}-line`, 'block']" aria-hidden="true"><span :class="`${baseCss}-cursor`" /></span><span v-if="interactive" v-show="!running && !typingActive" :class="[`${baseCss}-line`, `${baseCss}-input-line`, 'flex']"><span :class="[`${baseCss}-prompt`, 'select-none']" aria-hidden="true">{{ prompt }} </span><input ref="input" v-model="inputText" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" :aria-label="currentLabels.input" :class="`${baseCss}-input`" @keydown="onInputKeyDown" /></span><span v-else-if="idlePrompt" :class="[`${baseCss}-line`, 'block', typingActive ? 'invisible' : null]" aria-hidden="true"><span :class="`${baseCss}-prompt`">{{ prompt }} </span><span :class="`${baseCss}-cursor`" /></span></code></pre>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'
import { copyText } from '../copy-btn/clipboard.js'

const LINE_TYPES = ['command', 'output', 'comment', 'success', 'warning', 'error']

const DEFAULT_LABELS = {
  input: 'Command',
  output: 'Terminal output',
  notFound: 'command not found: {name}',
  help: 'Available commands:',
  helpDescription: 'lists the commands',
  clearDescription: 'clears the screen'
}

// splits a command line into words; "double" (with \" escapes) and 'single' quotes keep spaces
function parseArgs (input) {
  return Array.from(input.matchAll(/"((?:\\.|[^"\\])*)"|'([^']*)'|(\S+)/g), match => {
    if (match[1] !== undefined) {
      return match[1].replace(/\\(.)/g, '$1')
    }
    return match[2] !== undefined ? match[2] : match[3]
  })
}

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
      copiedTimer: null,
      // interactive mode: the session's lines (after lines), the input, its history and a running command
      entries: [],
      entryCount: 0,
      inputText: '',
      history: [],
      historyIndex: 0,
      draft: '',
      running: false,
      // clear() also hides the lines given as a prop, until they change
      linesCleared: false
    }
  },
  emits: [
    'command',
    'copy',
    'typing-end'
  ],
  watch: {
    lines: {
      deep: true,
      handler () {
        this.linesCleared = false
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
        this.interactive ? `${this.baseCss}-interactive` : null,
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
      return this.lines.map(line => this.normalizeLine(line, 'command'))
    },
    // what the copy button copies: the commands shown, without prompts
    commandsText () {
      const lines = this.linesCleared ? this.entries : this.normalizedLines.concat(this.entries)
      return lines.filter(line => line.type === 'command' && line.text).map(line => line.text).join('\n')
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    // built-ins first, so commands of the same name replace them; a command is a function or { handler, description, hidden }
    commandList () {
      const builtIns = {
        clear: {
          handler: () => {
            this.clear()
          },
          description: this.currentLabels.clearDescription
        },
        help: {
          handler: () => this.helpLines(),
          description: this.currentLabels.helpDescription
        }
      }
      const commands = {
        ...builtIns,
        ...this.commands
      }
      return Object.keys(commands).sort().map(name => {
        const command = commands[name]
        if (typeof command === 'function') {
          return { name, handler: command, description: '', hidden: false }
        }
        return {
          name,
          handler: command && command.handler,
          description: (command && command.description) || '',
          hidden: Boolean(command && command.hidden)
        }
      }).filter(command => typeof command.handler === 'function')
    },
    animated () {
      return this.typing && !this.prefersReducedMotion()
    }
  },
  props: {
    commands: {
      type: Object,
      default () {
        return {}
      }
    },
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
    interactive: {
      type: Boolean,
      default: false
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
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
    // a line from lines (strings are commands) or printed output (strings are output)
    normalizeLine (line, stringType) {
      if (typeof line === 'string') {
        return {
          type: stringType,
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
    },
    // adds output after the lines (interactive mode): a string, a line object or an array of them; strings are output
    print (lines) {
      if (lines === undefined || lines === null) {
        return
      }
      const items = (Array.isArray(lines) ? lines : [lines]).filter(line => line !== undefined && line !== null)
      this.addEntries(items.map(line => this.normalizeLine(line, 'output')))
    },
    addEntries (lines) {
      if (!lines.length) {
        return
      }
      lines.forEach(line => {
        this.entryCount++
        this.entries.push({ ...line, id: this.entryCount })
      })
      this.$nextTick(() => {
        this.scrollToEnd()
      })
    },
    // empties the screen: the session's lines and the lines prop (until it changes)
    clear () {
      this.entries = []
      this.linesCleared = true
    },
    focus () {
      if (this.$refs.input) {
        this.$refs.input.focus({ preventScroll: true })
      }
    },
    // runs a command as if it was typed: shows it after the prompt, adds it to the history and executes it;
    // resolves once a command returning a Promise is done
    run (input) {
      const text = input === undefined || input === null ? '' : String(input)
      this.addEntries([{ type: 'command', text, prompt: this.prompt }])
      const trimmed = text.trim()
      if (trimmed && this.history[this.history.length - 1] !== trimmed) {
        this.history.push(trimmed)
      }
      this.historyIndex = this.history.length
      this.draft = ''
      return trimmed ? this.execute(trimmed) : Promise.resolve()
    },
    execute (input) {
      const args = parseArgs(input)
      const name = args.shift() || ''
      const context = {
        name,
        args,
        input,
        print: lines => this.print(lines),
        clear: () => this.clear()
      }
      // the app can take over a command in the event (e.g. to send it to a server), as with DOM events
      let prevented = false
      this.$emit('command', {
        ...context,
        preventDefault () {
          prevented = true
        }
      })
      if (prevented) {
        return Promise.resolve()
      }
      const command = this.commandList.find(item => item.name === name)
      if (!command) {
        this.print({ type: 'error', text: this.currentLabels.notFound.replace('{name}', name) })
        return Promise.resolve()
      }
      let result
      try {
        result = command.handler(args, context)
      } catch (error) {
        this.printError(error)
        return Promise.resolve()
      }
      if (!result || typeof result.then !== 'function') {
        this.print(result)
        return Promise.resolve()
      }
      // a Promise: the input hides (a cursor shows meanwhile) and gets the focus back afterwards
      const hadFocus = typeof document !== 'undefined' && document.activeElement === this.$refs.input
      this.running = true
      return result.then(value => {
        this.print(value)
      }, error => {
        this.printError(error)
      }).then(() => {
        this.running = false
        if (hadFocus) {
          this.$nextTick(() => {
            this.focus()
          })
        }
      })
    },
    printError (error) {
      this.print({ type: 'error', text: error && error.message ? error.message : String(error) })
    },
    helpLines () {
      const commands = this.commandList.filter(command => !command.hidden)
      const width = Math.max(...commands.map(command => command.name.length))
      return [this.currentLabels.help].concat(commands.map(command => {
        return command.description ? `  ${command.name.padEnd(width)}  ${command.description}` : `  ${command.name}`
      }))
    },
    // a click on the screen focuses the input, unless it selected text (to copy)
    onScreenClick () {
      if (!this.interactive || this.running) {
        return
      }
      const selection = window.getSelection ? window.getSelection() : null
      if (selection && selection.toString()) {
        return
      }
      this.focus()
    },
    onInputKeyDown (event) {
      const key = event.key
      if (key === 'Enter') {
        event.preventDefault()
        const text = this.inputText
        this.inputText = ''
        this.run(text)
        return
      }
      if (key === 'ArrowUp' || key === 'ArrowDown') {
        event.preventDefault()
        this.browseHistory(key === 'ArrowUp' ? -1 : 1)
        return
      }
      // Tab only completes when there is something to complete, otherwise it moves the focus on as usual
      if (key === 'Tab' && !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey && this.complete()) {
        event.preventDefault()
        return
      }
      if (event.ctrlKey && !event.altKey && !event.metaKey && !event.shiftKey) {
        const letter = key.toLowerCase()
        if (letter === 'l') {
          event.preventDefault()
          this.clear()
          return
        }
        // Ctrl+C with selected text copies as usual; without, it drops the line, as in a shell
        const input = event.target
        if (letter === 'c' && input.selectionStart === input.selectionEnd) {
          event.preventDefault()
          this.addEntries([{ type: 'command', text: `${this.inputText}^C`, prompt: this.prompt }])
          this.inputText = ''
          this.historyIndex = this.history.length
        }
      }
    },
    browseHistory (step) {
      const length = this.history.length
      if (!length) {
        return
      }
      if (this.historyIndex === length) {
        this.draft = this.inputText
      }
      const index = Math.min(Math.max(this.historyIndex + step, 0), length)
      if (index === this.historyIndex) {
        return
      }
      this.historyIndex = index
      this.inputText = index === length ? this.draft : this.history[index]
      this.$nextTick(() => {
        const input = this.$refs.input
        if (input) {
          input.setSelectionRange(input.value.length, input.value.length)
        }
      })
    },
    // completes a command name: the only match, or the longest prefix the matches share
    complete () {
      const text = this.inputText
      if (!text || /\s/.test(text)) {
        return false
      }
      const names = this.commandList.filter(command => !command.hidden && command.name.startsWith(text)).map(command => command.name)
      if (!names.length) {
        return false
      }
      if (names.length === 1) {
        this.inputText = `${names[0]} `
        return true
      }
      const prefix = names.reduce((common, name) => {
        const length = Array.from(common).findIndex((character, index) => character !== name[index])
        return length === -1 ? common : common.slice(0, length)
      })
      if (prefix.length > text.length) {
        this.inputText = prefix
        return true
      }
      return false
    },
    // with a height the screen scrolls to the newest line; without, the page keeps a focused input in view
    scrollToEnd () {
      const screen = this.$refs.screen
      if (this.height && screen) {
        screen.scrollTop = screen.scrollHeight
        return
      }
      const input = this.$refs.input
      if (input && typeof document !== 'undefined' && document.activeElement === input) {
        input.scrollIntoView({ block: 'nearest' })
      }
    },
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
    // (denied permission, unfocused document; on plain http it falls back to execCommand, see copy-btn/clipboard.js)
    copy () {
      const text = this.commandsText
      return copyText(text, this.$el).then(() => {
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

/* interactive mode: the input is plain text after the prompt, the native caret in the prompt color */
.bc-terminal.bc-terminal-interactive .bc-terminal-screen
{
  cursor: text;
}

.bc-terminal .bc-terminal-input-line .bc-terminal-prompt
{
  flex-shrink: 0;
  white-space: pre;
}

.bc-terminal .bc-terminal-input
{
  appearance: none;
  background: transparent;
  border: none;
  caret-color: var(--terminal-prompt, rgb(66, 211, 146));
  color: var(--terminal-command, rgb(250, 250, 250));
  flex: 1 1 auto;
  font: inherit;
  line-height: inherit;
  margin: 0;
  min-width: 0;
  outline: none;
  padding: 0;
}

/* keyboard focus in the input: a ring around the whole terminal (box-shadow, like other focus rings) */
.bc-terminal.bc-terminal-interactive:has(.bc-terminal-input:focus-visible)
{
  box-shadow: 0 0 0 2px var(--terminal-prompt, rgb(66, 211, 146));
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
