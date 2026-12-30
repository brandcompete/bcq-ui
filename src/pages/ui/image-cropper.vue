<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.aspectRatio" label="aspect-ratio" :items="config.aspectRatios" :visible-items="config.aspectRatios.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.shape" label="shape" :items="mapToDropdownArray(config.shapes)" :visible-items="config.shapes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.image" v-model:value="config.format" label="format" :items="mapToDropdownArray(config.formats)" :visible-items="config.formats.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :items="mapToDropdownArray(config.colors)" :visible-items="6" />
            </bc-grid-col>
            <bc-grid-col :span="12">
              <bc-auto-grid :max-columns="5" min-item-width="140px" :class="['text-left']">
                <bc-checkbox v-model:checked="config.straighten" label="straighten" :block="false" />
                <bc-checkbox v-model:checked="config.grid" label="grid" :block="false" />
                <bc-checkbox v-model:checked="config.controls" label="controls" :block="false" />
                <bc-checkbox v-model:checked="config.downloadable" label="downloadable" :block="false" />
                <bc-checkbox v-model:checked="config.disabled" label="disabled" :block="false" />
              </bc-auto-grid>
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <bc-image-cropper
            ref="cropper"
            :image="config.image"
            v-model:crop="crop"
            :aspect-ratio="config.aspectRatio[0] === 'free' ? 'free' : Number(config.aspectRatio[0])"
            :shape="config.shape[0]"
            :format="config.format[0]"
            :color="config.color[0]"
            :straighten="config.straighten"
            :grid="config.grid"
            :controls="config.controls"
            :downloadable="config.downloadable"
            :disabled="config.disabled"
            height="360px" />
          <p :class="['text-center', 'mt-2', 'mb-0']"><code-chunk :class="['white-space-break-spaces', 'word-break-all']">{{ JSON.stringify(crop) }}</code-chunk></p>
          <div :class="['text-center', 'mt-3']">
            <bc-btn icon-left="crop" @click="cut">{{ config.cut }}</bc-btn>
          </div>
          <div v-if="result" :class="['text-center', 'mt-3']">
            <img :src="result.url" :alt="config.result" :class="['image-cropper-demo-result']" />
            <p :class="['text-sm', 'opacity-70', 'mb-0']">{{ result.text }}</p>
          </div>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]" :title="config.avatarTitle">
        <bc-container :class="['p-3', 'flex', 'align-items-center', 'gap-3']">
          <bc-avatar :key="avatar" size="96px" :src="avatar || undefined" :icon="avatar ? undefined : 'account'" variant="soft" />
          <bc-upload v-model:files="files" :label="config.avatarLabel" :hint="config.avatarHint" :mime-types="['image/*']" icon-left="image" :class="['flex-grow-1']" />
        </bc-container>
      </flat-card>
      <bc-dialog-box v-model:visible="dialog" :title="config.avatarDialog" icon="crop" max-width="520px" :content-padding="['p-3']">
        <bc-image-cropper ref="avatarCropper" :image="picked" shape="circle" :output-width="256" straighten />
        <div :class="['flex', 'justify-content-end', 'gap-2', 'mt-3']">
          <bc-btn variant="ghost" @click="dialog = false">{{ config.cancel }}</bc-btn>
          <bc-btn @click="useAvatar">{{ config.use }}</bc-btn>
        </div>
      </bc-dialog-box>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

export default {
  name: 'PageBcImageCropper',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      crop: null,
      // { url, text } of the exported image
      result: null,
      avatar: null,
      files: [],
      picked: null,
      dialog: false
    }
  },
  watch: {
    // a chosen photo is cropped first; the cropped file then takes its place
    files ([file]) {
      if (file && file !== this.cropped) {
        this.picked = file
        this.dialog = true
      }
    },
    // dismissed without cropping: back to the file before
    dialog (visible) {
      if (!visible && this.files[0] !== this.cropped) {
        this.files = this.cropped ? [this.cropped] : []
      }
    }
  },
  mounted () {
    this.init()
  },
  beforeUnmount () {
    this.release(this.result && this.result.url)
    this.release(this.avatar)
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    release (url) {
      if (url) {
        URL.revokeObjectURL(url)
      }
    },
    cut () {
      const { width, height } = this.$refs.cropper.toCanvas()
      this.$refs.cropper.toFile().then(file => {
        this.release(this.result && this.result.url)
        this.result = {
          url: URL.createObjectURL(file),
          text: `${file.name}, ${width} × ${height}, ${Math.round(file.size / 1024)} KB`
        }
        this.log('toFile()', 'bc-image-cropper', { name: file.name, type: file.type, size: file.size })
      })
    },
    useAvatar () {
      this.$refs.avatarCropper.toFile().then(file => {
        this.release(this.avatar)
        this.avatar = URL.createObjectURL(file)
        this.cropped = file
        this.files = [file]
        this.dialog = false
      })
    }
  }
}
</script>
<style>
.image-cropper-demo-result
{
  display: inline-block;
  max-width: 100%;
  max-height: 240px;
}
</style>
