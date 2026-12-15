<template>
  <bc-container :class="['p-4']">
    <bc-editor
      v-model:value="html"
      label="Message"
      placeholder="Write something…"
      code-view
      :toolbars="toolbars"
      @upload-image="onUploadImage" />
    <p :class="['mt-4', 'mb-1', 'font-semibold']">HTML</p>
    <pre :class="['text-xs', 'p-2', 'border-round-md']" style="white-space: pre-wrap; background: rgba(127, 127, 127, 0.12)">{{ html }}</pre>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      html: '<p>Hello <b>world</b>! Select some text and try the toolbar.</p>',
      toolbars: [
        { items: ['undo', 'redo'] },
        { items: ['style'] },
        { items: ['bold', 'italic', 'underline'] },
        { items: ['color', 'highlight'] },
        { items: ['bullet-list', 'ordered-list'] },
        { items: ['link', 'image'] },
        // an own tool: a name, an icon, a label and what it does
        { items: [{ name: 'date', icon: 'calendar-today', label: 'Insert the date', action: editor => editor.insertText(new Date().toLocaleDateString()) }] }
      ]
    }
  },
  methods: {
    // an image from the computer: upload it to your server and insert its URL; here it is read as a data URL
    onUploadImage ({ file, insert }) {
      const reader = new FileReader()
      reader.onload = () => insert(reader.result)
      reader.readAsDataURL(file)
    }
  }
}
</script>
