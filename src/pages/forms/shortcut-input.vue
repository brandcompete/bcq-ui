<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :items="mapToDropdownArray(getUiColors)" :visible-items="mapToDropdownArray(getUiColors).length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :items="mapToDropdownArray(getUiColorVariants)" :visible-items="mapToDropdownArray(getUiColorVariants).length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(config.sizes)" :visible-items="config.sizes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.state" label="disabled, inert or readonly" :items="mapToDropdownArray(config.states)" :visible-items="config.states.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.clearable" label="clearable" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.requireModifier" label="require-modifier" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.useMod" label="use-mod" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <p :class="['text-sm', 'opacity-70', 'mb-3']">{{ getLang.shortcutInputTry }}</p>
          <div
            v-for="command in config.commands"
            :key="command.name"
            :class="['shortcut-input-demo-row', 'p-2', 'border-round-md', lastPressed === command.name ? 'shortcut-input-demo-pressed' : null]">
            <span :class="['shortcut-input-demo-command']">{{ command.label }}</span>
            <bc-shortcut-input
              v-model:value="command.shortcut"
              :label="null"
              :labels="{ field: command.label }"
              :color="config.color[0]"
              :variant="config.variant[0]"
              :size="config.size[0]"
              :clearable="config.clearable"
              :require-modifier="config.requireModifier"
              :use-mod="config.useMod"
              :disabled="config.state[0] === 'disabled'"
              :inert="config.state[0] === 'inert'"
              :readonly="config.state[0] === 'readonly'"
              block
              @record="recording = $event" />
            <code-chunk :class="['shortcut-input-demo-value']">{{ JSON.stringify(command.shortcut || null) }}</code-chunk>
          </div>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-shortcut-input v-model:value="validation.search" name="search" label="Search" :rules="['required']" block />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-shortcut-input v-model:value="validation.save" name="save" label="Save" hint="Ctrl/⌘ + S is taken" :rules="saveRules" require-modifier block />
        </bc-grid-col>
      </bc-grid>
    </validation-demo>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'
import { matchesShortcut, parseShortcut } from '../../bcq-ui/components/command-palette/search.js'

export default {
  name: 'PageBcShortcutInput',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      // the command whose shortcut was pressed last (its row lights up)
      lastPressed: null,
      // no shortcut is tried while a field records
      recording: false,
      validation: {
        search: null,
        save: null
      },
      saveRules: [
        { required: true, message: 'Record a shortcut for saving' },
        value => value !== 'mod+s' || 'Ctrl/⌘ + S is taken: choose another one'
      ]
    }
  },
  mounted () {
    this.init()
    document.addEventListener('keydown', this.onDocumentKeyDown)
  },
  beforeUnmount () {
    document.removeEventListener('keydown', this.onDocumentKeyDown)
    clearTimeout(this.pressedTimer)
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    resetValidationDemo () {
      this.validation = { search: null, save: null }
    },
    // the recorded shortcuts work on the page: the matching row lights up
    onDocumentKeyDown ($event) {
      if (!this.config || this.recording) {
        return
      }
      const command = this.config.commands.find(entry => entry.shortcut && matchesShortcut($event, parseShortcut(entry.shortcut)))
      if (!command) {
        return
      }
      $event.preventDefault()
      this.lastPressed = command.name
      clearTimeout(this.pressedTimer)
      this.pressedTimer = setTimeout(() => {
        this.lastPressed = null
      }, 900)
    }
  }
}
</script>
<style>
/* command, field and value in three columns; stacked on phones */
.shortcut-input-demo-row
{
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 260px) minmax(0, 160px);
  gap: 8px 16px;
  align-items: center;
  transition: background-color 0.3s ease;
}

@media (max-width: 576px)
{
  .shortcut-input-demo-row
  {
    grid-template-columns: minmax(0, 1fr);
  }
}

.shortcut-input-demo-row + .shortcut-input-demo-row
{
  margin-top: 4px;
}

.shortcut-input-demo-pressed
{
  background-color: rgba(66, 211, 146, 0.25);
}

.shortcut-input-demo-value
{
  overflow-wrap: anywhere;
}
</style>
