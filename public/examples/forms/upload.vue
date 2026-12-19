<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <!-- a drop zone uploading the photos as they are added: upload() stands in for a request -->
        <bc-upload
          v-model:files="photos"
          label="Choose photos"
          hint="Images up to 2 MB, at most six; large photos are scaled down first"
          icon-left="image"
          drop-zone
          multiple
          file-list-layout="grid"
          :mime-types="['image/*']"
          :max-file-size="2000000"
          :max-files="6"
          :max-image-dimension="1600"
          :upload="upload"
          @upload-complete="onComplete" />
        <p :class="['mt-2', 'opacity-70']">{{ status }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-upload
          v-model:files="cv"
          label="Upload your CV (PDF)"
          hint="Up to 1 MB"
          icon-left="file-pdf-box"
          color="discovery"
          variant="soft"
          roundness="sm"
          :mime-types="['.pdf']"
          :max-file-size="1000000" />
        <p :class="['mt-2', 'opacity-70']">{{ cv.length ? `${cv[0].name} (${Math.round(cv[0].size / 1024)} KB)` : 'No file selected' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-upload label="Uploading..." color="success" loading />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-upload label="Uploads are closed" variant="outline" disabled />
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      photos: [],
      cv: [],
      status: 'Nothing uploaded yet'
    }
  },
  methods: {
    // send the file with fetch or axios in a real app; here the progress is made up
    upload (file, { signal, onProgress }) {
      return new Promise((resolve, reject) => {
        let progress = 0
        const timer = setInterval(() => {
          progress = Math.min(1, progress + 0.1)
          onProgress(progress)
          if (progress === 1) {
            clearInterval(timer)
            resolve({ name: file.name })
          }
        }, 150)
        signal.addEventListener('abort', () => {
          clearInterval(timer)
          reject(new Error('Cancelled'))
        })
      })
    },
    onComplete ({ uploaded, failed }) {
      this.status = `Uploaded: ${uploaded.length}, failed: ${failed.length}`
    }
  }
}
</script>
