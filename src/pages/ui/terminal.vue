<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.console" v-model:value="config.prompt" label="prompt" :items="mapToDropdownArray(config.prompts)" :visible-items="config.prompts.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['p-1', 'text-left']">
              <bc-checkbox v-model:checked="config.typing" label="typing" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['p-1', 'text-left']">
              <bc-checkbox v-model:checked="config.titleBar" label="title-bar" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['p-1', 'text-left']">
              <bc-checkbox v-model:checked="config.copyable" label="copyable" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['p-1', 'text-left']">
              <bc-checkbox v-model:checked="config.idlePrompt" label="idle-prompt" :block="false" />
            </bc-grid-col>
            <bc-grid-col :span="12" :class="['p-1']">
              <bc-btn :icon-left="$icons.replay" :disabled="!config.typing" :block="true" @click="restart">restart()</bc-btn>
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid>
          <bc-grid-col :span="12" :class="['p-2']">
            <bc-terminal
              ref="terminal"
              :key="`terminal-${config.typing}`"
              :lines="config.lines"
              :title="config.title"
              :prompt="config.prompt[0]"
              :size="config.size[0]"
              :typing="config.typing"
              :title-bar="config.titleBar"
              :copyable="config.copyable"
              :idle-prompt="config.idlePrompt"
              @copy="onCopy"
              @typing-end="onTypingEnd" />
          </bc-grid-col>
          <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-2']">
            <bc-terminal :lines="config.windowsLines" title="Windows PowerShell" prompt="PS C:\app>" height="200px" :size="config.size[0]" />
          </bc-grid-col>
          <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-2']">
            <bc-terminal :lines="config.logLines" title="deploy.log" height="200px" :size="config.size[0]" :copyable="false" typing :typing-speed="20" :line-delay="250" />
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.terminalInteractive }}</bc-heading>
        <bc-grid>
          <bc-grid-col :span="12" :class="['p-2']">
            <bc-terminal
              ref="interactiveTerminal"
              interactive
              title="bcq-shell"
              height="280px"
              :lines="config.interactiveLines"
              :commands="commands"
              :size="config.size[0]"
              :prompt="config.prompt[0]"
              @command="onCommand" />
          </bc-grid-col>
          <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="4" :class="['p-2']">
            <bc-btn :icon-left="$icons.console" variant="outline" block @click="runHelp">run('help')</bc-btn>
          </bc-grid-col>
          <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="4" :class="['p-2']">
            <bc-btn :icon-left="$icons.console" variant="outline" block @click="printLine">print(line)</bc-btn>
          </bc-grid-col>
          <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="4" :class="['p-2']">
            <bc-btn :icon-left="$icons.console" variant="outline" block @click="$refs.interactiveTerminal.clear()">clear()</bc-btn>
          </bc-grid-col>
          <!-- the demo's code, kept in sync with this card by hand -->
          <bc-grid-col :span="12" :class="['p-2']">
            <syntax-highlight :url="config.interactiveCode" language="xml" :margin="[]" :title="getLang.codeFiles['validation-demo']" />
          </bc-grid-col>
        </bc-grid>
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
  name: 'PageBcTerminal',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      // the interactive demo's commands: functions or { handler, description, hidden }
      commands: {
        echo: {
          description: 'prints its arguments',
          handler: args => args.join(' ')
        },
        date: {
          description: 'prints the date and time',
          handler: () => new Date().toString()
        },
        sum: {
          description: 'adds numbers, e.g. sum 1 2 3',
          handler: args => {
            const numbers = args.map(Number)
            if (!numbers.length || numbers.some(Number.isNaN)) {
              return { type: 'error', text: 'usage: sum <number> <number> ...' }
            }
            return String(numbers.reduce((total, number) => total + number, 0))
          }
        },
        install: {
          description: 'pretends to install a package (a Promise)',
          handler: args => {
            const name = args[0] || '@martin.ivanov.brandcompete/bcq-ui'
            return this.sleep(1200).then(() => [
              'added 1 package in 1.2s',
              { type: 'success', text: `✔ ${name} installed` }
            ])
          }
        },
        deploy: {
          description: 'fails after a moment (a rejected Promise)',
          handler: () => this.sleep(800).then(() => {
            throw new Error('deploy failed: no production credentials')
          })
        },
        coffee: {
          hidden: true,
          handler: () => ({ type: 'warning', text: '418: I\'m a teapot' })
        }
      }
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
    restart () {
      this.$refs.terminal.restart()
    },
    // "ask" is taken over in the event: the terminal neither runs it nor prints "command not found"
    onCommand ($event) {
      this.log('@command', 'bc-terminal', $event)
      if ($event.name === 'ask') {
        $event.preventDefault()
        setTimeout(() => {
          $event.print($event.args.length ? 'Answered by the app: 42' : { type: 'comment', text: '# ask <question>' })
        }, 500)
      }
    },
    runHelp () {
      this.$refs.interactiveTerminal.run('help')
    },
    printLine () {
      this.$refs.interactiveTerminal.print({ type: 'success', text: `printed by the app at ${new Date().toLocaleTimeString()}` })
    },
    onCopy ($event) {
      this.log('@copy', 'bc-terminal', $event)
    },
    onTypingEnd () {
      this.log('@typing-end', 'bc-terminal', null)
    }
  }
}
</script>
