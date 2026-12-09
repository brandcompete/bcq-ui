<template>
  <bc-container :class="['p-4']">
    <bc-progressbar v-model:value="upload" label="Uploading report-2026.pdf" :hint="`${upload}%`" progress-color="primary" :class="['mb-6']" />
    <bc-progressbar :value="storage" :comparator="128" label="Storage" :hint="`${storage} of 128 GB`" progress-color="caution" height="12px" :class="['mb-6']" />
    <bc-progressbar indeterminate label="Syncing" progress-color="discovery" labels-uppercase :class="['mb-6']" />
    <bc-progressbar v-model:value="volume" icon-left="volume-minus" icon-right="volume-plus" icon-cursor="pointer" progress-color="success" @icon-left-click="changeVolume(-10)" @icon-right-click="changeVolume(10)" />
    <p :class="['mt-2', 'opacity-70']">Volume: {{ volume }}% (click the icons)</p>
    <bc-btn size="sm" icon-left="upload" :class="['mt-4']" @click="startUpload">Upload again</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      upload: 0,
      storage: 92,
      volume: 40,
      timer: null
    }
  },
  mounted () {
    this.startUpload()
  },
  beforeUnmount () {
    clearInterval(this.timer)
  },
  methods: {
    startUpload () {
      clearInterval(this.timer)
      this.upload = 0
      this.timer = setInterval(() => {
        this.upload = Math.min(this.upload + 5, 100)
        if (this.upload === 100) {
          clearInterval(this.timer)
        }
      }, 200)
    },
    changeVolume (step) {
      this.volume = Math.min(Math.max(this.volume + step, 0), 100)
    }
  }
}
</script>
