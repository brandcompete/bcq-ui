<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.roundness" v-model:value="config.roundness" label="roundness" :items="mapToDropdownArray(config.roundnesses)" :visible-items="config.roundnesses.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['align-content-end', 'text-left']">
              <bc-checkbox v-model:checked="config.withLabel" label="label" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['copy-btn-demo-line', 'flex', 'align-items-center', 'justify-content-center', 'p-3']">
          <code :class="['copy-btn-demo-code', 'truncate']">{{ config.link }}</code>
          <bc-copy-btn
            :text="config.link"
            :label="config.withLabel ? config.label : null"
            :color="config.color[0]"
            :variant="config.variant[0]"
            :size="config.size[0]"
            :roundness="config.roundness[0]"
            :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
            :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
            :class="['ml-2']"
            @copy="onCopy"
            @error="onError" />
        </bc-container>
        <p :class="['text-center', 'text-sm', 'opacity-70']">{{ status }}</p>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.copyBtnTextSources }}</bc-heading>
        <bc-grid :class="['py-3', 'px-1']">
          <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['mb-4', 'px-2']">
            <p :class="['text-sm', 'mb-2', 'opacity-70']">target: an input's value</p>
            <div :class="['flex', 'align-items-end']">
              <bc-text-field id="copy-btn-demo-field" v-model:value="message" label="Message" :class="['flex-grow-1']" />
              <bc-copy-btn target="#copy-btn-demo-field input" :class="['ml-2', 'mb-1']" @copy="onCopy" @error="onError" />
            </div>
          </bc-grid-col>
          <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['mb-4', 'px-2']">
            <p :class="['text-sm', 'mb-2', 'opacity-70']">target: an element's text, with a label</p>
            <pre id="copy-btn-demo-pre" :class="['copy-btn-demo-pre', 'p-2', 'border-round-md', 'mb-2']">{{ config.command }}</pre>
            <bc-copy-btn target="#copy-btn-demo-pre" label="Copy command" variant="outline" block @copy="onCopy" @error="onError" />
          </bc-grid-col>
          <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['mb-4', 'px-2']">
            <p :class="['text-sm', 'mb-2', 'opacity-70']">text: a function returning a Promise, own labels and slot</p>
            <bc-copy-btn :text="loadApiKey" color="secondary" variant="solid" block :labels="{ copy: 'Copy API key', copied: 'API key copied' }" @copy="onCopy" @error="onError">
              <template v-slot:default="{ state }">{{ state === 'copied' ? 'Copied!' : 'Copy API key' }}</template>
            </bc-copy-btn>
          </bc-grid-col>
          <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['mb-4', 'px-2']">
            <p :class="['text-sm', 'mb-2', 'opacity-70']">a function that fails: the failed state and the error event</p>
            <bc-copy-btn :text="failingText" label="Copy" block @copy="onCopy" @error="onError" />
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
  name: 'PageBcCopyBtn',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      message: 'Hello from bc-copy-btn',
      status: 'Nothing copied yet'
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
    // e.g. a key fetched from the server only when it is copied
    loadApiKey () {
      return this.sleep(300).then(() => this.config.apiKey)
    },
    failingText () {
      throw new Error('No text to copy')
    },
    onCopy (text) {
      this.status = `Copied: ${text}`
      this.log('@copy', 'bc-copy-btn', text)
    },
    onError (error) {
      this.status = `Not copied: ${error.message}`
      this.log('@error', 'bc-copy-btn', error)
    }
  }
}
</script>
<style>
.copy-btn-demo-code
{
  min-width: 0;
}

.copy-btn-demo-line .bc-copy-btn
{
  flex-shrink: 0;
}

.copy-btn-demo-pre
{
  overflow: auto;
  border: 1px solid var(--border-color-light);
}

.bc-app-theme-dark .copy-btn-demo-pre
{
  border-color: var(--border-color-dark);
}
</style>
