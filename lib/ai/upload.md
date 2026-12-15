# Upload (`bc-upload`)

Docs: https://bcq-ui.brandcompete.com/forms/upload/

Our async file uploader is using the HTML5 [Blobs](https://developer.mozilla.org/en-US/docs/Web/API/Blob) and [FileReader API](https://developer.mozilla.org/en-US/docs/Web/API/FileReader). Built on top of our [button](https://bcq-ui.brandcompete.com/ui/btn/), [list](https://bcq-ui.brandcompete.com/ui/list/), [icon](https://bcq-ui.brandcompete.com/ui/icon/), [avatar](https://bcq-ui.brandcompete.com/ui/avatar/) and [card](https://bcq-ui.brandcompete.com/ui/card/) components, it is fully customizable and offers plenty of options such as mime-type check, preview, multiple/single upload, [max-filesize](https://www.gbmb.org/kb-to-bytes) and custom validation messages.

## `<bc-upload>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `block` | Boolean |  | true | Render as `block` or `inline-block` level element |
| `clearable` | Boolean |  | true | Allow users to remove single files or fully reset the `FileList` |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `color-file-too-big` | String |  | 'danger' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `elevation` | String |  | 'md' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `file-list-image-thumbnail-size` | String |  | '48px' | Size of the image thumbnail previews in the selected files list |
| `file-list-max-height` | String |  | undefined | Optional `max-height` of the file list |
| `hint` | String |  | undefined | Optional component hint, rendered at the bottom |
| `icon-clearable` | String |  | 'close-circle' | Clearable icon |
| `icon-file` | String |  | 'file' | Generic file icon for the file list if selected item is not of image type |
| `icon-file-too-big` | String |  | 'alert' | Generic alert icon for the file list if selected item is too big |
| `icon-left` | String |  | undefined | Optional left icon |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `icon-right` | String |  | undefined | Optional right icon |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `label` | String |  | 'Choose File...' | Component label |
| `labels` | Object |  | {} | Texts for screen readers and tooltips, merged over the defaults (so a partial object works, e.g. for translations): `{ clear: 'Remove all files', remove: 'Remove {name}' }`, the names of the clear button and of each file's remove button |
| `labels-font-weight` | String |  | 'normal' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `labels-uppercase` | Boolean |  | false | Sets all of the component labels to uppercase |
| `loading` | Boolean |  | false | Sets the component to `inert` and shows a loading indicator |
| `max-file-size` | Number |  | undefined | Validates the selected file(s) by byte-size |
| `message-file-too-big` | String |  | 'File too big. Choose a smaller file' | Message if `max-file-size` was exceeded |
| `mime-types` | Array |  | [] | Array of accepted mime-types |
| `multiple` | Boolean |  | false | Allows multiple file selection |
| `name` | String |  | undefined | Optional HTML `name` attribute |
| `roundness` | String |  | 'full' | One of the `border-radius` options, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `size` | String |  | 'sm' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) `font-size` treatments |
| `sizes` | Array |  | [ 'Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB' ] | Byte-size units |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |
| `width` | String |  | undefined | Component CSS `width` in any supported unit |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `files` | FileList | Emitted on file(s) selection or file removal |
| `clear` | Empty FileList | Emitted on component reset |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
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
```
