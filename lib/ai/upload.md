# Upload (`bc-upload`)

Docs: https://bcq-ui.brandcompete.com/forms/upload/

The `upload` [component](https://bcq-ui.brandcompete.com/forms/) picks files with a button or a drop zone they can be dragged onto (folders too) or pasted into, and lists them with image thumbnails or icons by type, as a list or a grid. `v-model:files` holds the added files; `mime-types`, `max-file-size` and `max-files` keep others out with a message, and large photos can be scaled down first. Give it an `upload` function returning a Promise and it shows each file's progress, with cancel and retry; the component never sends anything itself. It takes the shared [validation rules](https://bcq-ui.brandcompete.com/forms/async-form/).

## `<bc-upload>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:files` | Array |  | undefined | The added files, an array of `File`s (files refused by a check stay out of it). Set it to list files or to `[]` to empty the list |
| `auto-upload` | Boolean |  | true | With `upload`: uploads added files right away; when off, `uploadAll()` starts them |
| `block` | Boolean |  | true | Render as `block` or `inline-block` level element |
| `capture` | String |  | undefined | The `capture` attribute for phones: `'environment'` (back camera) or `'user'` (front camera) opens the camera instead of the files |
| `clearable` | Boolean |  | true | Shows a button removing all files and a remove button per file (files that weren't added and uploads running can always be removed) |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `color-file-too-big` | String |  | 'danger' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), for the files that weren't added (too big, wrong type, too many) or whose upload failed |
| `directory` | Boolean |  | false | Chooses a whole folder and adds the files in it (each listed with its path); dropped folders are always read |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `drop-zone` | Boolean |  | false | Shows a dashed area to drag files onto, with the browse button inside (files can be dropped onto the button too, and pasted while the field has the focus) |
| `drop-zone-height` | String |  | '180px' | The drop zone's `min-height` |
| `elevation` | String |  | 'md' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `file-icons` | Object |  | {} | Icons by kind of file, merged over the defaults: `{ image: 'file-image', pdf: 'file-pdf-box', video: 'file-video', audio: 'file-music', archive: 'folder-zip', word: 'file-word', excel: 'file-excel', powerpoint: 'file-powerpoint', text: 'file-document', code: 'file-code' }`; other files get `icon-file` |
| `file-list-image-thumbnail-size` | String |  | '48px' | Size of the image thumbnail previews in the selected files list |
| `file-list-layout` | String |  | 'list' | `'list'`, or `'grid'`: tiles with the image itself or a big icon |
| `file-list-max-height` | String |  | undefined | Optional `max-height` of the file list |
| `file-tile-size` | String |  | '120px' | The smallest width of a tile in the `grid` layout |
| `hint` | String |  | undefined | Optional component hint, rendered at the bottom |
| `icon-clearable` | String |  | 'close-circle' | Clearable icon |
| `icon-drop-zone` | String |  | 'cloud-upload-outline' | The drop zone's icon |
| `icon-file` | String |  | 'file' | Generic file icon for the file list if selected item is not of image type |
| `icon-file-too-big` | String |  | 'alert' | The icon of a file that wasn't added |
| `icon-left` | String |  | undefined | Optional left icon |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `icon-retry` | String |  | 'refresh' | The icon of the button uploading a failed file again |
| `icon-right` | String |  | undefined | Optional right icon |
| `image-quality` | Number |  | 0.85 | With `max-image-dimension`: the JPEG/WebP quality of the scaled images, from 0 to 1 |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `label` | String |  | 'Choose File...' | The browse button's text |
| `labels` | Object |  | {} | Texts, merged over the defaults (so a partial object works, e.g. for translations): `{ clear: 'Remove all files', remove: 'Remove {name}', cancel: 'Cancel the upload of {name}', retry: 'Upload {name} again', progress: 'Uploading {name}', dropZone: 'Drag and drop files here, or paste them', dropActive: 'Drop the files to add them', tooBig: 'Too big: at most {max}', notAllowed: 'This type of file is not accepted', tooMany: 'Not added: at most {max} files', added: 'Files added: {count}', notAdded: 'Not added: {name}, {message}', uploading: 'Uploading…', uploaded: 'Uploaded', failed: 'Upload failed' }` |
| `labels-font-weight` | String |  | 'normal' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `labels-uppercase` | Boolean |  | false | Sets all of the component labels to uppercase |
| `loading` | Boolean |  | false | Sets the component to `inert` and shows a loading indicator |
| `max-file-size` | Number |  | undefined | The largest file in bytes; larger files aren't added (checked after `max-image-dimension` scaled the images) |
| `max-files` | Number |  | undefined | With `multiple`: the most files the list takes; more aren't added |
| `max-image-dimension` | Number |  | undefined | Scales JPEG, PNG and WebP images down in the browser before adding them, so their longer side is at most this many pixels |
| `message-file-too-big` | String |  | undefined | Deprecated, use `labels.tooBig`: replaces the message of a file over `max-file-size` |
| `mime-types` | Array |  | [] | The accepted types, as in the `accept` attribute: mime types (`'image/png'`), wildcards (`'image/*'`) or extensions (`'.pdf'`); other files aren't added |
| `multiple` | Boolean |  | false | Allows several files; each new choice adds to the list (the same file isn't added twice). Without it a new choice replaces the file |
| `name` | String |  | undefined | The input's `name`: a plain form submit sends the listed files |
| `parallel-uploads` | Number |  | 3 | With `upload`: how many files upload at the same time |
| `roundness` | String |  | 'full' | One of the `border-radius` options, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `rules` | Array |  | [] | Validation rules for the array of added files, checked in order; the first failed rule's message replaces the hint and marks the field invalid. Strings (`'required'`), objects (`{ minItems: 2, message: '...' }`) or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `size` | String |  | 'sm' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) `font-size` treatments |
| `sizes` | Array |  | [ 'Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB' ] | Byte-size units |
| `upload` | Function |  | undefined | Uploads a file: `(file, { signal, onProgress }) => Promise`. The component never sends anything itself; call `onProgress(loaded, total)` (or with a fraction from 0 to 1) for the progress bar, which runs indeterminate otherwise, and stop when the `AbortSignal` aborts (the file was removed). A rejection marks the file failed (its `message` shown) with a retry button |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on every change and on focus out, `'input'` on every change, `'submit'` only by the form or `validate()`. A field showing a message is checked again on every change, so the message goes once the value is fixed |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |
| `width` | String |  | undefined | Component CSS `width` in any supported unit |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:files` | Array | Emitted on updating the `v-model:files` |
| `files` | FileList | Emitted with the added files whenever they change |
| `clear` | Empty FileList | Emitted when the list is emptied |
| `reject` | Array | Files that weren't added: `[{ file, reason, message }]`, `reason` being `'tooBig'`, `'notAllowed'` or `'tooMany'` |
| `upload-start` | Object | `{ file }`, when its upload starts |
| `upload-success` | Object | `{ file, response }`, `response` being what the `upload` Promise resolved to |
| `upload-error` | Object | `{ file, error }`, when the `upload` Promise rejected |
| `upload-complete` | Object | `{ uploaded, failed }` (arrays of files), when no upload is queued or running any more |

### Slots

| Slot | Description |
| --- | --- |
| `drop-zone` | The drop zone's content above the buttons, with `{ dragging, browse }` |
| `file` | A file's text in the list or under its tile, with `{ file, name, size, status, progress, error, preview, remove, retry }`; `status` is `null`, `'queued'`, `'uploading'`, `'done'` or `'failed'` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `browse()` | undefined | Opens the file dialog |
| `clear()` | undefined | Removes every file, cancelling running uploads |
| `focus()` | undefined | Focuses the browse button |
| `getFiles()` | Array | A copy of the added files |
| `uploadAll()` | undefined | Uploads every file not uploaded yet, the failed ones included |
| `validate()` | Promise | Checks the `rules` now and shows the first failed rule's message; resolves to whether the value is valid |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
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
```
