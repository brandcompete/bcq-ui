<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.penColor" label="pen-color" :items="mapToDropdownArray(config.penColors)" :visible-items="config.penColors.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.image" v-model:value="config.format" label="format" :items="mapToDropdownArray(['png', 'svg', 'jpeg'])" :visible-items="3" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.state" label="disabled, inert or readonly" :items="mapToDropdownArray(config.states)" :visible-items="config.states.length" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-slider v-model:value="config.minWidth" :label="makeSliderLabel('min-width', 'minWidth')" :min="0.5" :max="4" :step="0.5" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-slider v-model:value="config.maxWidth" :label="makeSliderLabel('max-width', 'maxWidth')" :min="1" :max="8" :step="0.5" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.allowTyped" label="allow-typed" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.baseline" label="baseline" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid :class="['p-2']">
          <bc-grid-col :xl="7" :lg="7" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-signature-pad
              ref="pad"
              v-model:value="signature"
              v-model:mode="mode"
              label="Signature"
              :hint="getLang.signaturePadHint"
              :pen-color="config.penColor[0]"
              :format="config.format[0]"
              :min-width="config.minWidth"
              :max-width="config.maxWidth"
              :allow-typed="config.allowTyped"
              :baseline="config.baseline"
              :disabled="config.state[0] === 'disabled'"
              :inert="config.state[0] === 'inert'"
              :readonly="config.state[0] === 'readonly'"
              height="220px" />
          </bc-grid-col>
          <bc-grid-col :xl="5" :lg="5" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-text-field-label :text="getLang.signaturePadValue" :class="['mb-1', 'px-1']" />
            <div :class="['signature-pad-demo-preview', 'border-1', 'border-round-sm', 'flex', 'justify-content-center', 'align-items-center']">
              <img v-if="signature" :src="signature" alt="" :class="['signature-pad-demo-image']">
              <span v-else :class="['opacity-60', 'text-sm']">null</span>
            </div>
            <code-chunk :class="['mt-2', 'block']">mode: {{ mode }}, {{ signature ? `${signature.slice(0, 22)}… (${Math.round(signature.length / 1024 * 10) / 10} KB)` : 'value: null' }}</code-chunk>
            <bc-btn variant="soft" size="sm" :icon-left="$icons.download" :disabled="!signature" :class="['mt-2']" @click="download">{{ getLang.signaturePadDownload }}</bc-btn>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :span="12" :class="['p-1']">
          <bc-text-field v-model:value="validation.name" name="name" label="Full name" :rules="['required']" block />
        </bc-grid-col>
        <bc-grid-col :span="12" :class="['p-1']">
          <bc-signature-pad v-model:value="validation.signature" name="signature" label="Signature" :rules="signatureRules" height="160px" />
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

export default {
  name: 'PageBcSignaturePad',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      signature: null,
      mode: 'draw',
      validation: {
        name: '',
        signature: null
      },
      signatureRules: [
        { required: true, message: 'Please sign (or type your name)' }
      ]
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
    resetValidationDemo () {
      this.validation = { name: '', signature: null }
    },
    // toBlob() in the chosen format, saved through a temporary link
    download () {
      const format = this.config.format[0]
      this.$refs.pad.toBlob(format).then(blob => {
        if (!blob) {
          return
        }
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `signature.${format === 'jpeg' ? 'jpg' : format}`
        link.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      })
    }
  }
}
</script>
<style>
/* the exported image on a light checkerboard, so a transparent background shows (and dark ink reads in the dark theme) */
.signature-pad-demo-preview
{
  height: 220px;
  border-style: solid;
  border-color: rgba(127, 127, 127, 0.4);
  background: repeating-conic-gradient(rgba(127, 127, 127, 0.2) 0 25%, transparent 0 50%) 0 0 / 16px 16px, rgb(250, 250, 250);
}

.signature-pad-demo-image
{
  max-width: 100%;
  max-height: 100%;
}
</style>
