<template>
  <bc-container :class="['p-4']">
    <bc-image-cropper ref="cropper" :image="photo" shape="circle" :output-width="256" straighten :class="['mb-3']" />
    <bc-upload label="Another photo..." :mime-types="['image/*']" @files="files => { photo = files[0] || photo }" />
    <bc-btn icon-left="crop" :class="['mt-3']" @click="crop">Crop</bc-btn>
    <p v-if="result"><img :src="result" alt="The cropped photo" width="128" :style="{ borderRadius: '50%' }" /></p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      // a URL (its server must allow CORS) or a file
      photo: 'https://picsum.photos/id/1025/1200/800',
      result: null
    }
  },
  methods: {
    crop () {
      // send the file to your server, or show it
      this.$refs.cropper.toFile('avatar.jpg').then(file => {
        this.result = URL.createObjectURL(file)
      })
    }
  }
}
</script>
