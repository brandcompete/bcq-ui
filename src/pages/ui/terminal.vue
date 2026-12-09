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
    },
    restart () {
      this.$refs.terminal.restart()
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
