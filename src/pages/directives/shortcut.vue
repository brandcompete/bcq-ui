<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="12" :lg="12" :md="12" :sm="12" :xs="12" :class="['text-left']">
              <bc-checkbox :block="false" v-model:checked="archiveDisabled" label="disable Archive" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-4']">
          <bc-container :class="['flex', 'flex-wrap', 'align-items-center', 'gap-2', 'mb-3']">
            <bc-text-field v-shortcut="['/', 'alt+k']" :placeholder="`Search (/ or ${keysText('alt+k')})`" icon-left="magnify" :class="['shortcut-demo-search']" />
            <bc-btn v-shortcut="'mod+s'" roundness="sm" elevation="none" color="success" icon-left="content-save" @click="run('Saved')">Save <span :class="['shortcut-demo-keys']" aria-hidden="true"><kbd v-for="part in keyParts('mod+s')" :key="part">{{ part }}</kbd></span></bc-btn>
            <bc-btn v-shortcut="'e'" roundness="sm" elevation="none" variant="outline" icon-left="archive" :disabled="archiveDisabled" @click="run('Archived')">Archive <span :class="['shortcut-demo-keys']" aria-hidden="true"><kbd>E</kbd></span></bc-btn>
            <span v-shortcut="{ keys: 'shift+?', handler: toggleHelp }" />
          </bc-container>
          <p :class="['m-0', 'shortcut-demo-status']" role="status">{{ result }}</p>
          <bc-alert v-if="help" color="info" variant="soft" :class="['mt-3']">
            / or {{ keysText('alt+k') }} search, {{ keysText('mod+s') }} save, E archive (not while typing), ? this help
          </bc-alert>
          <p :class="['opacity-70', 'text-sm', 'mt-3', 'mb-0']">Press ? for the list of shortcuts.</p>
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

const IS_MAC = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || '')

export default {
  name: 'PageBcShortcut',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      archiveDisabled: false,
      help: false,
      result: ''
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    keyParts (keys) {
      return keys.split('+').map(part => ({ mod: IS_MAC ? '⌘' : 'Ctrl', alt: IS_MAC ? '⌥' : 'Alt', shift: '⇧' }[part] || part.toUpperCase()))
    },
    keysText (keys) {
      return this.keyParts(keys).join(IS_MAC ? '' : '+')
    },
    run (text) {
      this.result = `${text} at ${new Date().toLocaleTimeString()}`
      this.log('v-shortcut', text)
    },
    toggleHelp () {
      this.help = !this.help
    },
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    }
  }
}
</script>
<style>
.shortcut-demo-search
{
  width: 18rem;
  max-width: 100%;
}

.shortcut-demo-keys kbd
{
  margin-left: 4px;
  padding: 0 4px;
  border: solid 1px currentColor;
  border-radius: 3px;
  font-size: 0.75em;
  opacity: 0.7;
}
</style>
