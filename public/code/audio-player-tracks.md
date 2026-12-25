// tracks prop: self-hosted files (any format the browser plays: mp3, m4a/aac, ogg, opus, wav, flac)
[{
  src: String, // the file's url, the only key needed
  title: String, // without it, the file name
  artist: String,
  album: String,
  art: String, // an image url: the cover in the player, the playlist and on the lock screen
  duration: Number, // seconds: shown in the playlist before the file is loaded
  chapters: [{
    time: Number, // seconds from the start
    title: String
  }],
  peaks: Array // numbers (any scale) for the waveform, instead of decoding the file in the browser
}]
