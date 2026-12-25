// sources prop: the video in several qualities (or formats); the first one the browser can play plays first
[{
  src: String, // the file's url (mp4/H.264 plays everywhere; webm, mov and others where the browser supports them)
  type: String, // e.g. 'video/mp4', 'video/webm': sources the browser can't play are left out
  label: String // its name in the settings' quality list, e.g. '1080p', 'Data saver'
}]

// captions prop: WebVTT files
[{
  src: String, // the .vtt file (another origin needs the crossorigin prop and CORS headers)
  srclang: String, // e.g. 'en'
  label: String, // its name in the settings, e.g. 'English'
  kind: String, // 'captions' (default) or 'subtitles'
  default: Boolean // on at the start
}]

// chapters prop
[{
  time: Number, // seconds from the start
  title: String
}]
