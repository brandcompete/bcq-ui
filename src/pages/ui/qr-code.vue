<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :items="mapToDropdownArray(config.colors)" :visible-items="config.colors.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.image" v-model:value="config.shape" label="shape" :items="mapToDropdownArray(config.shapes)" :visible-items="config.shapes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.level" label="level" :items="mapToDropdownArray(config.levels)" :visible-items="config.levels.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-slider v-model:value="config.quietZone" :label="makeSliderLabel('quiet-zone', 'quietZone')" :min="0" :max="8" :step="1" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-slider v-model:value="config.logoSize" :label="makeSliderLabel('logo-size', 'logoSize')" :min="0.1" :max="0.3" :step="0.02" :disabled="!config.withLogo" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['align-content-end', 'text-left']">
              <bc-checkbox v-model:checked="config.withLogo" label="logo" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid :class="['p-2']">
          <bc-grid-col :xl="7" :lg="7" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-text-field v-model:value="text" :label="getLang.qrCodeText" :multiline="true" :rows="4" block />
            <code-chunk v-if="details" :class="['mt-2', 'block']">@encoded: version {{ details.version }}, level {{ details.level }}, {{ details.modules }}×{{ details.modules }} modules, mask {{ details.mask }}</code-chunk>
            <bc-alert v-if="tooLong" color="danger" :class="['mt-2']">{{ getLang.qrCodeTooLong }}</bc-alert>
            <bc-container :class="['mt-3', 'flex', 'flex-wrap', 'gap-2']">
              <bc-btn variant="soft" size="sm" :icon-left="$icons.download" :disabled="tooLong" @click="download('png')">download('qr-code', 'png')</bc-btn>
              <bc-btn variant="soft" size="sm" :icon-left="$icons.download" :disabled="tooLong" @click="download('svg')">download('qr-code', 'svg')</bc-btn>
            </bc-container>
          </bc-grid-col>
          <bc-grid-col :xl="5" :lg="5" :md="12" :sm="12" :xs="12" :class="['p-2', 'flex', 'justify-content-center', 'align-items-center']">
            <bc-qr-code
              ref="code"
              :value="text"
              :color="config.color[0]"
              :shape="config.shape[0]"
              :level="config.level[0] === 'auto' ? undefined : config.level[0]"
              :quiet-zone="config.quietZone"
              :logo="config.withLogo ? config.logo : undefined"
              :logo-size="config.logoSize"
              size="240px"
              roundness="md"
              @encoded="onEncoded"
              @error="onError" />
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.qrCodeMore }}</bc-heading>
        <bc-grid :class="['py-3', 'px-1']">
          <bc-grid-col v-for="(example, index) in config.examples" :key="index" :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['mb-3', 'px-2', 'text-center']">
            <bc-qr-code :value="example.value" :color="example.color" :background="example.background" :shape="example.shape" roundness="sm" size="180px">
              <template v-if="example.icon" v-slot:logo>
                <bc-icon :name="example.icon" :size="2" :class="['qr-code-demo-icon']" />
              </template>
            </bc-qr-code>
            <p :class="['text-sm', 'mt-2', 'opacity-70']">{{ example.caption }}</p>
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
  name: 'PageBcQrCode',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      text: '',
      details: null,
      tooLong: false
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
        this.text = data.config.text
      })
    },
    onEncoded (details) {
      this.details = details
      this.tooLong = false
    },
    onError () {
      this.details = null
      this.tooLong = true
    },
    download (format) {
      this.$refs.code.download('qr-code', format)
    }
  }
}
</script>
<style>
/* the slot's icon on the code's background, which is light in both themes */
.qr-code-demo-icon
{
  color: rgb(24, 24, 24);
}
</style>
