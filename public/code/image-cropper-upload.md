<bc-image-cropper ref="cropper" :image="photo" v-model:crop="crop" />
<bc-btn @click="sendFile">Save</bc-btn>

<script>
export default {
  data () {
    return {
      photo: '/images/photo.jpg',
      crop: null
    }
  },
  methods: {
    // the cropped image as a file: the server only has to store it
    sendFile () {
      this.$refs.cropper.toFile('avatar.jpg').then(file => {
        const body = new FormData()
        body.append('avatar', file)
        return fetch('/api/avatar', { method: 'POST', body })
      })
    },
    // or only the numbers, to cut the original on the server:
    // { x: 121, y: 0, width: 340, height: 340, rotation: 0, flipped: false }
    // there, in this order: apply the photo's EXIF rotation (as the browser did), mirror (flipped), rotate clockwise
    // (rotation), extract the rectangle
    sendCrop () {
      return fetch('/api/photo/crop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.crop)
      })
    }
  }
}
</script>
