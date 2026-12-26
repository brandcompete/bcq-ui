# Audio Player (`bc-audio-player`)

Docs: https://bcq-ui.brandcompete.com/ui/audio-player/

The `audio-player` component plays self-hosted audio files: music, podcasts, audiobooks or voice messages. It has play/pause, previous/next and skip buttons, a seeker (a slider, or the track's waveform), elapsed and total or remaining time and a vertical volume slider. Tracks bring their title, artist, album and art; two or more make a playlist, and chapters mark the seeker and list themselves. It follows the color, variant and theme, shows tracks that can't be played, pauses other players and fills the lock screen's media controls.

The demo clips are public domain and CC0 recordings from [Musopen](https://musopen.org), found on [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Musopen), shortened for the demo.

## `<bc-audio-player>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:current-track` | Number |  | 0 | The index of the current track in `tracks` |
| `v-model:loop` | Boolean |  | false | Repeats: after the last track the first one plays again (a single track starts over). The repeat button toggles it |
| `v-model:muted` | Boolean |  | false | Mutes the audio; the mute button in the volume panel toggles it |
| `v-model:playing` | Boolean |  | false | Whether the audio plays; set it to start or stop the player. Browsers refuse to play before the user has interacted with the page: then it goes back to `false` |
| `v-model:volume` | Number |  | 100 | The volume, 0 to 100. Phones may ignore it (iOS leaves the volume to the device's buttons) |
| `appearance` | String |  | default | The look: `default`, or `winamp` for the look of the classic desktop player, the same in both themes: a dark beveled body, a black screen with the title, the time in big green digits and a spectrum moving while it plays, square gray beveled buttons, a green seeker (the `success` color, instead of `color`) and a black playlist with the current track white on blue |
| `autoplay` | Boolean |  | false | Starts playing when mounted, if the browser allows it |
| `chapter-list` | Boolean |  | true | Lists the current track's chapters below the controls (a press jumps to a chapter); the marks on the seeker and the current chapter's title stay without it |
| `color` | String |  | primary | The color of the play button, the seeker, the volume slider, the waveform's played part, the current chapter and list item |
| `disabled` | Boolean |  | false | Disables every control |
| `elevation` | String |  | sm | The shadow of the player |
| `exclusive` | Boolean |  | true | Only one player of the app plays at a time: one starting pauses the others (through the [event bus](https://bcq-ui.brandcompete.com/api/event-bus/)) |
| `icon-provider` | String |  | mdi | The icon provider of the control icons |
| `inert` | Boolean |  | false | Makes the whole player inert |
| `labels` | Object |  | {} | Texts for screen readers and the built-in texts, merged over the defaults: `chapters`, `error` (`{title}`), `loop`, `mute`, `next`, `nowPlaying` (`{title}`), `pause`, `play`, `player`, `playlist`, `previous`, `remainingTime`, `seek`, `seekValue` (`{time} of {duration}`), `skipBack`, `skipForward` (`{seconds}`), `trackError`, `untitled`, `volume` |
| `loop-control` | Boolean |  | true | Shows the repeat button |
| `media-session` | Boolean |  | true | Shows the playing track (title, artist, album, art) on the lock screen and in the browser's media controls, and lets their buttons and the media keys play, pause, skip and seek (Media Session API) |
| `playlist` | Boolean |  | true | Lists the tracks below the controls when there are two or more: art, title, artist and album, duration; a press plays a track |
| `playlist-height` | String |  | undefined | A maximum height for the playlist (e.g. `240px`), which then scrolls |
| `preload` | String |  | metadata | The audio element's `preload`: `none`, `metadata` (the duration) or `auto` |
| `remaining-time` | Boolean |  | false | Shows the remaining time instead of the duration on the right; pressing the time toggles it |
| `roundness` | String |  | lg | The roundness of the player |
| `seeker-height` | Number |  | 6 | The height of the seeker's track in px (its thumb is twice as high) |
| `seeker-thumb` | Boolean |  | true | Shows the seeker's thumb; without it the seeker still takes presses and drags |
| `skip-back` | Number |  | 10 | Seconds the back button rewinds; `0` hides it. 5, 10, 15, 30, 45 and 60 get an icon with the number |
| `skip-forward` | Number |  | 10 | Seconds the forward button skips; `0` hides it |
| `track-art` | Boolean |  | true | Shows the tracks' art (a note icon for tracks without one) |
| `tracks` | Array |  | [] | The tracks: `[{ src, title, artist, album, art, duration, chapters: [{ time, title }], peaks }]`. Only `src` is needed (the file name stands in for a missing title); `duration` (seconds) shows in the playlist before the file is loaded; `chapters` start at `time` seconds; `peaks`, an array of numbers, draws the waveform without decoding the file. Previous/next and the playlist show with two or more tracks |
| `variant` | String |  | solid | The variant of the play button |
| `volume-control` | Boolean |  | true | Shows the volume button, which opens a vertical volume slider with a mute button |
| `waveform` | Boolean |  | false | Replaces the seeker with the track's waveform (its played part in `color`). The file is fetched and decoded in the browser, so it must be on the same origin or sent with CORS headers; files that can't be read get the seeker. For long files pass precomputed `peaks` instead |
| `waveform-bars` | Number |  | 100 | The number of bars in the waveform |
| `waveform-height` | String |  | 56px | The height of the waveform |
| `width` | String |  | undefined | The width of the player (e.g. `420px`); without it, the width of its container |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:current-track` | Number | Emitted on updating the `v-model:current-track` |
| `update:loop` | Boolean | Emitted on updating the `v-model:loop` |
| `update:muted` | Boolean | Emitted on updating the `v-model:muted` |
| `update:playing` | Boolean | Emitted on updating the `v-model:playing` |
| `update:volume` | Number | Emitted on updating the `v-model:volume` |
| `play` | Object | The audio started playing: `{ track, index }` |
| `pause` | Object | The audio paused: `{ track, index }` |
| `ended` | Object | A track played to its end: `{ track, index }`; the next one starts (or the first, with `loop`) |
| `error` | Object | A track can't be played (not found, unsupported format): `{ track, index, error }`, `error` being the audio element's `MediaError` |
| `time-update` | Object | The playing position moved: `{ currentTime, duration }` in seconds, a few times a second |
| `bc-media:play` | Object | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), emitted and listened to: a player starting to play emits `{ id }`, and the other players with `exclusive` pause |

### Slots

| Slot | Description |
| --- | --- |
| `error` | The message of a track that can't be played, with `{ track, index }` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `next()` | undefined | Plays the next track |
| `pause()` | undefined | Pauses |
| `play()` | Promise | Starts playing; resolves once it plays or the browser refused |
| `previous()` | undefined | Plays the previous track, or starts the current one over when it has played more than 3 seconds |
| `seek(seconds)` | undefined | Jumps to a time |
| `selectTrack(index, play)` | undefined | Switches to a track; it plays unless `play` is `false`. The current track's index toggles play/pause |
| `skip(seconds)` | undefined | Moves by a number of seconds (negative: back) |
| `toggle()` | undefined | Plays or pauses |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-audio-player
      v-model:current-track="current"
      v-model:playing="playing"
      v-model:volume="volume"
      :tracks="tracks"
      :skip-back="15"
      :skip-forward="15"
      playlist-height="240px"
      @ended="log = `Finished: ${$event.track.title}`"
      @error="log = `Could not play: ${$event.track.title}`" />
    <p :class="['opacity-70', 'mt-3']">Track {{ current + 1 }} · {{ playing ? 'playing' : 'paused' }} · volume {{ volume }}% · {{ log }}</p>
    <bc-btn variant="soft" :class="['mr-2']" @click="playing = !playing">{{ playing ? 'Pause' : 'Play' }} from outside</bc-btn>
    <bc-btn variant="soft" @click="current = 2">Jump to track 3</bc-btn>
  </bc-container>
</template>
<script>
// self-hosted files: here the docs site's demo clips (public domain recordings from Musopen)
const base = 'https://bcq-ui.brandcompete.com'

export default {
  name: 'PageExample',
  data () {
    return {
      current: 0,
      playing: false,
      volume: 80,
      log: '',
      tracks: [{
        src: `${base}/audio/goldberg-aria.m4a`,
        title: 'Aria',
        artist: 'Shelley Katz',
        album: 'Goldberg Variations, BWV 988',
        art: `${base}/images/audio/goldberg.svg`
      }, {
        src: `${base}/audio/scriabin-prelude-op-67-1.m4a`,
        title: 'Prelude, Op. 67 No. 1',
        artist: 'Alexander Scriabin',
        art: `${base}/images/audio/scriabin.svg`
      }, {
        src: `${base}/audio/albinoni-oboe-concerto-op-9-2.m4a`,
        title: 'Oboe Concerto in D minor, Op. 9 No. 2 (excerpts)',
        artist: 'Tomaso Albinoni',
        art: `${base}/images/audio/albinoni.svg`,
        chapters: [
          { time: 0, title: 'I. Allegro' },
          { time: 50, title: 'II. Adagio' },
          { time: 100, title: 'III. Allegro' }
        ]
      }]
    }
  }
}
</script>
```
