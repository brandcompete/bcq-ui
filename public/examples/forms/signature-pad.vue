<template>
  <bc-container :class="['p-4']">
    <bc-signature-pad ref="pad" v-model:value="signature" label="Signature" hint="Draw, or type your name instead" />
    <bc-btn variant="soft" :disabled="!signature" :class="['mt-3']" @click="upload">Upload as a file</bc-btn>
    <p v-if="file" :class="['mt-2']">{{ file }}</p>
    <img v-if="signature" :src="signature" alt="Your signature" :class="['mt-2']" style="max-width: 240px">
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      signature: null,
      file: ''
    }
  },
  methods: {
    // toBlob() gives a file, e.g. for a FormData upload
    upload () {
      this.$refs.pad.toBlob('png').then(blob => {
        this.file = `A ${blob.type} file of ${Math.round(blob.size / 1024)} KB is ready to upload`
      })
    }
  }
}
</script>
