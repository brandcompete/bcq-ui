The <code>upload</code> <a href="/forms" v-link>component</a> picks files with a button or a drop zone they can be
dragged onto (folders too) or pasted into, and lists them with image thumbnails or icons by type, as a list or a grid.
<code>v-model:files</code> holds the added files; <code>mime-types</code>, <code>max-file-size</code> and
<code>max-files</code> keep others out with a message, and large photos can be scaled down first. Give it an
<code>upload</code> function returning a Promise and it shows each file's progress, with cancel and retry; the
component never sends anything itself. It takes the shared <a href="/forms/async-form" v-link>validation rules</a>.
