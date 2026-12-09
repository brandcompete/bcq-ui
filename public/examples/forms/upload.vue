<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-upload
          label="Choose images..."
          hint="PNG, JPEG or GIF, up to 300 KB each"
          icon-left="image"
          :mime-types="['image/png', 'image/jpeg', 'image/gif']"
          :max-file-size="300000"
          multiple
          @files="onFiles"
          @clear="onClear" />
        <p :class="['mt-2', 'opacity-70']">{{ files.length ? files.map(file => file.name).join(', ') : 'No files selected' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-upload
          label="Upload your CV (PDF)"
          hint="Up to 1 MB"
          icon-left="file-pdf-box"
          color="discovery"
          variant="soft"
          roundness="sm"
          :mime-types="['application/pdf']"
          :max-file-size="1000000"
          @files="onCv" />
        <p :class="['mt-2', 'opacity-70']">{{ cv ? `${cv.name} (${Math.round(cv.size / 1024)} KB)` : 'No file selected' }}</p>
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
      files: [],
      cv: null
    }
  },
  methods: {
    // the events carry a FileList
    onFiles (fileList) {
      this.files = Array.from(fileList)
    },
    onClear () {
      this.files = []
    },
    onCv (fileList) {
      this.cv = fileList.length ? fileList[0] : null
    }
  }
}
</script>
