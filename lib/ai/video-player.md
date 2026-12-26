# Video Player (`bc-video-player`)

Docs: https://bcq-ui.brandcompete.com/ui/video-player/

The `video-player` component plays self-hosted videos with controls of its own: play/pause, skip back and forward, a seeker with chapter marks, time, volume, captions, a settings panel (speed, captions, quality, chapters), picture in picture and full screen. It keeps the video's aspect ratio, shows a poster before playing, can start at a set time and covers the video with an overlay, a short note or a warning to pass first. It follows the color, variant, roundness and theme, shows videos that can't be played and works with the keyboard. For YouTube or Vimeo, use [vid](https://bcq-ui.brandcompete.com/ui/vid/).

The demo clip is the beginning of [Big Buck Bunny](https://peach.blender.org) (© Blender Foundation, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)); its captions describe the picture, the film has no dialogue.

## `<bc-video-player>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:muted` | Boolean |  | false | Mutes the video; the mute button in the volume panel (and the M key) toggle it |
| `v-model:playing` | Boolean |  | false | Whether the video plays; set it to start or stop the player. Browsers refuse to play with sound before the user has interacted with the page: then it goes back to `false` (muted videos may autoplay) |
| `v-model:volume` | Number |  | 100 | The volume, 0 to 100. Phones may ignore it (iOS leaves the volume to the device's buttons) |
| `appearance` | String |  | default | The look: `default`, or `youtube` for YouTube's look and feel: full-width controls on a dark gradient (in both themes), a thin red seeker (the `danger` color, instead of `color`) whose thumb shows on hover, a volume slider sliding out beside the mute button, a dark big play button turning red on hover and a red bar under the CC button while captions are on |
| `aspect-ratio` | String |  | 16 / 9 | The shape of the player (a CSS `aspect-ratio`); a video of another shape is letterboxed |
| `autoplay` | Boolean |  | false | Starts playing when mounted, if the browser allows it (usually only `muted`) |
| `captions` | Array |  | [] | Caption or subtitle tracks, WebVTT files: `[{ src, srclang, label, kind, default }]`. The player draws them above its controls; `default` turns a track on at the start, the CC button and the settings switch them. Files on another origin need `crossorigin` |
| `chapters` | Array |  | [] | `[{ time, title }]`, `time` in seconds: marks on the seeker, the current chapter's title in the controls and a chapter list in the settings |
| `color` | String |  | primary | The color of the play buttons, the seeker, the volume slider and the selected settings |
| `controls-timeout` | Number |  | 2500 | Milliseconds without the pointer or keys before the controls hide while playing |
| `crossorigin` | String |  | undefined | The video element's `crossorigin` (`anonymous` or `use-credentials`), for captions from another origin, which has to send CORS headers |
| `disabled` | Boolean |  | false | Disables every control |
| `elevation` | String |  | sm | The shadow of the player |
| `exclusive` | Boolean |  | true | Only one player of the app plays at a time: one starting pauses the others, [audio players](https://bcq-ui.brandcompete.com/ui/audio-player/) too (through the [event bus](https://bcq-ui.brandcompete.com/api/event-bus/)) |
| `fullscreen-control` | Boolean |  | true | Shows the full screen button (also F and a double click). The whole player goes full screen, with its controls and captions; on iPhones the video does, with the system's controls |
| `icon-provider` | String |  | mdi | The icon provider of the control icons |
| `inert` | Boolean |  | false | Makes the whole player inert |
| `keyboard` | Boolean |  | true | Shortcuts while the focus is in the player: Space or K play/pause, Left/Right skip, Up/Down the volume, M mute, F full screen, C captions |
| `labels` | Object |  | {} | Texts for screen readers and the built-in texts, merged over the defaults: `captions`, `captionsOff`, `chapters`, `continue`, `error`, `fullscreen`, `mute`, `normalSpeed`, `pause`, `pictureInPicture`, `play`, `player`, `quality`, `retry`, `seek`, `seekValue` (`{time} of {duration}`), `settings`, `skipBack`, `skipForward` (`{seconds}`), `speed`, `volume` |
| `loop` | Boolean |  | false | Starts over at the end |
| `media-session` | Boolean |  | true | Shows the playing video (title, poster) on the lock screen and in the browser's media controls, and lets their buttons and the media keys play, pause, skip and seek (Media Session API) |
| `overlay` | String |  | undefined | A note over the video, e.g. *Viewer discretion is advised*; the `overlay` slot for richer content |
| `overlay-duration` | Number |  | 5 | Seconds the badge overlay shows once the video plays |
| `overlay-mode` | String |  | badge | `badge`: the overlay shows in a corner for `overlay-duration` seconds when the video first plays. `gate`: it covers the player until the viewer presses Continue, e.g. an age or content warning |
| `picture-in-picture-control` | Boolean |  | true | Shows the picture in picture button where the browser supports it |
| `playback-rates` | Array |  | [0.5, 0.75, 1, 1.25, 1.5, 2] | The speeds in the settings; one or none leaves the speed out |
| `poster` | String |  | undefined | An image shown before the video plays (the thumbnail), also the lock screen's artwork |
| `preload` | String |  | metadata | The video element's `preload`: `none`, `metadata` or `auto` |
| `roundness` | String |  | lg | The roundness of the player (none in full screen) |
| `seeker-height` | Number |  | 4 | The height of the seeker's track in px (its thumb is twice as high) |
| `seeker-thumb` | Boolean |  | true | Shows the seeker's thumb; without it the seeker still takes presses and drags |
| `settings` | Boolean |  | true | Shows the settings button, a panel with the speed, the captions, the quality (with two or more `sources`) and the chapters |
| `skip-back` | Number |  | 10 | Seconds the back button (and Left) rewinds; `0` hides the button. 5, 10, 15, 30, 45 and 60 get an icon with the number |
| `skip-forward` | Number |  | 10 | Seconds the forward button (and Right) skips; `0` hides the button |
| `sources` | Array |  | [] | The video in several qualities or formats: `[{ src, type, label }]`. Sources whose `type` the browser can't play are left out; the first one plays, the settings switch between them (by `label`) at the same time |
| `src` | String |  | undefined | The video's url, for a single file |
| `start-at` | Number |  | 0 | Seconds into the video where it starts |
| `title` | String |  | undefined | Shown at the top while the controls show, the player's name for screen readers and on the lock screen |
| `variant` | String |  | solid | The variant of the play buttons |
| `volume-control` | Boolean |  | true | Shows the volume button, which opens a vertical volume slider with a mute button |
| `width` | String |  | undefined | The width of the player (e.g. `640px`); without it, the width of its container |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:muted` | Boolean | Emitted on updating the `v-model:muted` |
| `update:playing` | Boolean | Emitted on updating the `v-model:playing` |
| `update:volume` | Number | Emitted on updating the `v-model:volume` |
| `play` | undefined | The video started playing |
| `pause` | undefined | The video paused |
| `ended` | undefined | The video played to its end |
| `error` | Object | The video can't be played (not found, unsupported format): `{ error, src }`, `error` being the video element's `MediaError` |
| `time-update` | Object | The playing position moved: `{ currentTime, duration }` in seconds, a few times a second |
| `fullscreen-change` | Boolean | The player went into or out of full screen |
| `overlay-continue` | undefined | The viewer passed the gate overlay |
| `bc-media:play` | Object | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), emitted and listened to: a player starting to play emits `{ id }`, and the other audio and video players with `exclusive` pause |

### Slots

| Slot | Description |
| --- | --- |
| `default` | Layers over the video, e.g. a logo or an end screen |
| `controls` | Buttons of your own in the control bar, before the captions and settings, with `{ playing, currentTime, duration }` |
| `error` | The message when the video can't be played, with `{ error }` |
| `overlay` | The overlay's content (instead of `overlay`), with `{ mode }` |
| `title` | The top bar's content (instead of `title`) |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `pause()` | undefined | Pauses |
| `play()` | Promise | Starts playing; resolves once it plays or the browser refused |
| `seek(seconds)` | undefined | Jumps to a time |
| `setCaptions(index)` | undefined | Shows a caption track by its index in `captions`, `-1` none |
| `setPlaybackRate(rate)` | undefined | Changes the speed |
| `setQuality(index)` | undefined | Switches to another of the `sources`, at the same time |
| `skip(seconds)` | undefined | Moves by a number of seconds (negative: back) |
| `toggle()` | undefined | Plays or pauses |
| `toggleCaptions()` | undefined | Turns the captions on (the last chosen track) or off |
| `toggleFullscreen()` | undefined | Goes into or out of full screen |
| `togglePictureInPicture()` | undefined | Goes into or out of picture in picture |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-video-player
      v-model:playing="playing"
      :src="`${base}/video/big-buck-bunny.mp4`"
      :poster="`${base}/images/video/big-buck-bunny.jpg`"
      :chapters="chapters"
      title="Big Buck Bunny"
      overlay="Viewer discretion is advised"
      @ended="log = 'The end'"
      @error="log = 'The video could not be played'" />
    <p :class="['opacity-70', 'mt-3']">{{ playing ? 'Playing' : 'Paused' }} · {{ log }}</p>
    <bc-btn variant="soft" @click="playing = !playing">{{ playing ? 'Pause' : 'Play' }} from outside</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      // self-hosted files: here the docs site's demo clip (Big Buck Bunny, CC BY 3.0, Blender Foundation)
      base: 'https://bcq-ui.brandcompete.com',
      playing: false,
      log: '',
      chapters: [
        { time: 0, title: 'Morning in the meadow' },
        { time: 20, title: 'The burrow' },
        { time: 56, title: 'Flowers' },
        { time: 70, title: 'A butterfly' },
        { time: 78, title: 'The apple' },
        { time: 110, title: 'Three rodents' }
      ]
    }
  }
}
</script>
```
