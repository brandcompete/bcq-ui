<template>
  <div :id="id" role="group" :aria-label="currentLabels.player" :inert="inert" :class="componentCssClasses" :style="componentStyle">
    <audio
      ref="audio"
      :src="currentSrc"
      :preload="preload"
      @play="onPlay"
      @pause="onPause"
      @ended="onEnded"
      @timeupdate="onTimeUpdate"
      @loadedmetadata="onMetadata"
      @durationchange="onMetadata"
      @waiting="buffering = true"
      @playing="buffering = false"
      @canplay="buffering = false"
      @error="onError" />
    <!-- the current track: art, title, artist and album, the chapter -->
    <div :class="[`${baseCss}-head`, 'flex', 'align-items-center']">
      <div v-if="trackArt" aria-hidden="true" :class="[`${baseCss}-art`, 'flex', 'align-items-center', 'justify-content-center', 'overflow-hidden']">
        <img v-if="track.art" :src="track.art" alt="" :class="[`${baseCss}-art-image`]" />
        <bc-icon v-else :name="musicIcon" :provider="iconProvider" />
      </div>
      <div :class="['flex-grow-1', 'min-w-0']">
        <div :class="[`${baseCss}-title`, 'font-semibold', 'truncate']">{{ trackTitle }}</div>
        <div v-if="trackSubtitle" :class="[`${baseCss}-subtitle`, 'text-sm', 'truncate']">{{ trackSubtitle }}</div>
        <div v-if="currentChapter" :class="[`${baseCss}-chapter`, 'text-xs', 'truncate']">{{ currentChapter.title }}</div>
      </div>
      <!-- the winamp look: the elapsed time in big digits and a spectrum moving while it plays (decorative: the times row
           and the seeker carry the time for screen readers, and a real spectrum would need audio the page may read) -->
      <div v-if="isWinamp" aria-hidden="true" :class="[`${baseCss}-lcd`, 'flex', 'flex-column', 'align-items-end']">
        <span :class="[`${baseCss}-lcd-time`]">{{ formatTime(currentTime) }}</span>
        <span :class="[`${baseCss}-spectrum`, 'flex', 'align-items-end']">
          <span v-for="bar in 16" :key="bar" />
        </span>
      </div>
    </div>
    <!-- the seeker: a waveform (a transparent native range over the bars, which keeps the keyboard and screen readers)
         or a slider; the chapters as marks on it -->
    <div :class="[`${baseCss}-seeker`, 'relative']">
      <div v-if="showWaveform" :class="[`${baseCss}-waveform`, 'relative']" :style="waveformStyle">
        <input
          type="range"
          :aria-label="currentLabels.seek"
          :aria-valuetext="seekValueText()"
          :min="0"
          :max="duration || 0"
          :step="1"
          :value="currentTime"
          :disabled="disabled || !duration"
          :class="[`${baseCss}-waveform-input`, 'absolute', 'w-full', 'h-full', 'm-0']"
          @input="seek(parseFloat($event.target.value))" />
        <svg aria-hidden="true" :viewBox="`0 0 ${waveformBars * 3} 100`" preserveAspectRatio="none" :class="[`${baseCss}-waveform-bars`, 'block', 'w-full', 'h-full', peaks ? null : `${baseCss}-waveform-loading`]">
          <defs>
            <clipPath :id="`${id}-played`">
              <rect x="0" y="0" :width="waveformBars * 3 * progress" height="100" />
            </clipPath>
          </defs>
          <g :class="[`${baseCss}-waveform-rest`]">
            <rect v-for="(bar, index) in bars" :key="index" :x="index * 3" :y="(100 - bar) / 2" width="2" :height="bar" />
          </g>
          <g :class="[`${baseCss}-waveform-played`]" :clip-path="`url(#${id}-played)`">
            <rect v-for="(bar, index) in bars" :key="index" :x="index * 3" :y="(100 - bar) / 2" width="2" :height="bar" />
          </g>
        </svg>
        <span v-for="chapter in chapterMarks" :key="chapter.time" aria-hidden="true" :class="[`${baseCss}-mark`, `${baseCss}-waveform-mark`, 'absolute']" :style="{ left: `${chapter.ratio * 100}%` }" />
      </div>
      <template v-else>
        <bc-slider
          :value="currentTime"
          :max="duration || 0"
          :step="1"
          :color="accentColor"
          :height="isWinamp ? 6 : seekerHeight"
          :show-thumb="seekerThumb"
          :min-max-labels="false"
          :aria-label="currentLabels.seek"
          :value-template="seekValueText"
          :disabled="disabled || !duration"
          :class="[`${baseCss}-slider`]"
          @update:value="seek" />
        <span v-for="chapter in chapterMarks" :key="chapter.time" aria-hidden="true" :class="[`${baseCss}-mark`, `${baseCss}-slider-mark`, 'absolute']" :style="sliderMarkStyle(chapter.ratio)" />
      </template>
    </div>
    <div :class="[`${baseCss}-times`, 'flex', 'justify-content-between', 'align-items-center', 'text-xs']">
      <span :class="[`${baseCss}-time`]">{{ formatTime(currentTime) }}</span>
      <button
        type="button"
        :aria-pressed="showRemaining ? 'true' : 'false'"
        :aria-label="currentLabels.remainingTime"
        :title="currentLabels.remainingTime"
        :disabled="disabled"
        :class="[`${baseCss}-time`, `${baseCss}-time-toggle`, 'cursor-pointer']"
        @click="showRemaining = !showRemaining">{{ showRemaining ? `-${formatTime(Math.max(duration - currentTime, 0))}` : formatTime(duration) }}</button>
    </div>
    <!-- the controls: loop on the start, the transport in the middle, the volume on the end -->
    <div :class="[`${baseCss}-controls`]">
      <div :class="[`${baseCss}-controls-start`, 'flex', 'align-items-center']">
        <button
          v-if="loopControl"
          type="button"
          :aria-pressed="currentLoop ? 'true' : 'false'"
          :aria-label="currentLabels.loop"
          :title="currentLabels.loop"
          :disabled="disabled"
          :class="controlCssClasses(currentLoop)"
          @click="setLoop(!currentLoop)">
          <bc-icon :name="tracks.length > 1 ? 'repeat' : 'repeat-once'" :provider="iconProvider" />
        </button>
      </div>
      <div :class="[`${baseCss}-controls-center`, 'flex', 'align-items-center', 'justify-content-center']">
        <button v-if="hasPlaylist" type="button" :aria-label="currentLabels.previous" :title="currentLabels.previous" :disabled="disabled || !canGoPrevious" :class="controlCssClasses()" @click="previous()">
          <bc-icon name="skip-previous" :provider="iconProvider" />
        </button>
        <button v-if="skipBack > 0" type="button" :aria-label="format(currentLabels.skipBack, { seconds: skipBack })" :title="format(currentLabels.skipBack, { seconds: skipBack })" :disabled="disabled || !duration" :class="controlCssClasses()" @click="skip(-skipBack)">
          <bc-icon :name="skipIcon('rewind', skipBack)" :provider="iconProvider" />
        </button>
        <button
          type="button"
          :aria-label="currentPlaying ? currentLabels.pause : currentLabels.play"
          :title="currentPlaying ? currentLabels.pause : currentLabels.play"
          :disabled="disabled || !currentSrc"
          :class="playCssClasses"
          @click="toggle()">
          <bc-icon :name="buffering && currentPlaying ? 'loading' : (currentPlaying ? 'pause' : 'play')" :provider="iconProvider" :class="[buffering && currentPlaying ? 'animate-spin' : null]" />
        </button>
        <button v-if="skipForward > 0" type="button" :aria-label="format(currentLabels.skipForward, { seconds: skipForward })" :title="format(currentLabels.skipForward, { seconds: skipForward })" :disabled="disabled || !duration" :class="controlCssClasses()" @click="skip(skipForward)">
          <bc-icon :name="skipIcon('fast-forward', skipForward)" :provider="iconProvider" />
        </button>
        <button v-if="hasPlaylist" type="button" :aria-label="currentLabels.next" :title="currentLabels.next" :disabled="disabled || !canGoNext" :class="controlCssClasses()" @click="next()">
          <bc-icon name="skip-next" :provider="iconProvider" />
        </button>
      </div>
      <div :class="[`${baseCss}-controls-end`, 'flex', 'align-items-center', 'justify-content-end']">
        <!-- the volume: a button opening a vertical slider with a mute button -->
        <div v-if="volumeControl" v-click-outside="{ handler: closeVolume, disabled: !volumeOpen }" :class="[`${baseCss}-volume`, 'relative']" @keydown.esc="closeVolume(true)">
          <button
            ref="volumeToggle"
            type="button"
            :aria-expanded="volumeOpen ? 'true' : 'false'"
            :aria-controls="`${id}-volume`"
            :aria-label="currentLabels.volume"
            :title="currentLabels.volume"
            :disabled="disabled"
            :class="controlCssClasses(volumeOpen)"
            @click="volumeOpen = !volumeOpen">
            <bc-icon :name="volumeIcon" :provider="iconProvider" />
          </button>
          <div v-show="volumeOpen" :id="`${id}-volume`" :class="[`${baseCss}-volume-panel`, 'absolute', 'flex', 'flex-column', 'align-items-center', makeElevation('md')]">
            <bc-slider
              vertical
              :value="currentMuted ? 0 : currentVolume"
              :color="accentColor"
              :height="6"
              :min-max-labels="false"
              :aria-label="currentLabels.volume"
              :value-template="value => `${value}%`"
              length="110px"
              @update:value="setVolume" />
            <button
              type="button"
              :aria-pressed="currentMuted ? 'true' : 'false'"
              :aria-label="currentLabels.mute"
              :title="currentLabels.mute"
              :class="controlCssClasses(currentMuted)"
              @click="setMuted(!currentMuted)">
              <bc-icon :name="currentMuted ? 'volume-off' : 'volume-mute'" :provider="iconProvider" />
            </button>
          </div>
        </div>
      </div>
    </div>
    <!-- a track that can't be played: an alert (announced) -->
    <bc-alert v-if="errorIndex !== null" visible color="danger" variant="soft" :icon="errorIcon" :icon-provider="iconProvider" :dismissible="false" size="sm" :class="[`${baseCss}-error`, 'mt-3']">
      <slot name="error" :track="track" :index="errorIndex">{{ format(currentLabels.error, { title: trackTitle }) }}</slot>
    </bc-alert>
    <!-- the chapters of the current track -->
    <div v-if="chapterList && trackChapters.length" :class="[`${baseCss}-list-block`, 'mt-3']">
      <div :id="`${id}-chapters`" :class="[`${baseCss}-list-heading`, 'text-xs', 'font-semibold', 'uppercase']">{{ currentLabels.chapters }}</div>
      <ol :aria-labelledby="`${id}-chapters`" :class="[`${baseCss}-list`, 'm-0', 'p-0']">
        <li v-for="(chapter, index) in trackChapters" :key="chapter.time">
          <button
            type="button"
            :aria-current="currentChapter === chapter ? 'true' : null"
            :disabled="disabled"
            :class="itemCssClasses(currentChapter === chapter)"
            @click="playChapter(chapter)">
            <span :class="[`${baseCss}-item-index`, 'text-xs']">{{ index + 1 }}</span>
            <span :class="[`${baseCss}-item-title`, 'flex-grow-1', 'min-w-0', 'truncate', 'text-left']">{{ chapter.title }}</span>
            <span :class="[`${baseCss}-item-time`, 'text-xs']">{{ formatTime(chapter.time) }}</span>
          </button>
        </li>
      </ol>
    </div>
    <!-- the playlist -->
    <div v-if="hasPlaylist && playlist" :class="[`${baseCss}-list-block`, 'mt-3']">
      <div :id="`${id}-playlist`" :class="[`${baseCss}-list-heading`, 'text-xs', 'font-semibold', 'uppercase']">{{ currentLabels.playlist }}</div>
      <ol :aria-labelledby="`${id}-playlist`" :class="[`${baseCss}-list`, `${baseCss}-playlist`, 'm-0', 'p-0']" :style="playlistStyle">
        <li v-for="(item, index) in tracks" :key="`${index}-${item.src}`">
          <button
            type="button"
            :aria-current="index === currentIndex ? 'true' : null"
            :disabled="disabled"
            :class="itemCssClasses(index === currentIndex)"
            @click="selectTrack(index)">
            <span v-if="trackArt" aria-hidden="true" :class="[`${baseCss}-item-art`, 'relative', 'flex', 'align-items-center', 'justify-content-center', 'overflow-hidden']">
              <img v-if="item.art" :src="item.art" alt="" :class="[`${baseCss}-art-image`]" />
              <bc-icon v-else :name="musicIcon" :provider="iconProvider" />
              <span v-if="index === currentIndex && currentPlaying" :class="[`${baseCss}-equalizer`, 'absolute', 'flex', 'align-items-end', 'justify-content-center']">
                <span /><span /><span />
              </span>
            </span>
            <span :class="['flex-grow-1', 'min-w-0', 'text-left']">
              <span :class="[`${baseCss}-item-title`, 'block', 'truncate']">{{ item.title || fileName(item.src) }}</span>
              <span v-if="subtitle(item)" :class="[`${baseCss}-item-subtitle`, 'block', 'truncate', 'text-xs']">{{ subtitle(item) }}</span>
            </span>
            <bc-icon v-if="errors.includes(index)" :name="errorIcon" :provider="iconProvider" role="img" :aria-label="currentLabels.trackError" :class="[`${baseCss}-item-error`]" />
            <span v-else-if="trackDuration(index)" :class="[`${baseCss}-item-time`, 'text-xs']">{{ formatTime(trackDuration(index)) }}</span>
          </button>
        </li>
      </ol>
    </div>
    <!-- the track a next/previous/playlist press started, for screen readers -->
    <span aria-live="polite" :class="['sr-only']">{{ announcement }}</span>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcAlert from '../alert/alert.vue'
import BcIcon from '../icon/icon.vue'
import BcSlider from '../slider/slider.vue'
import ClickOutside from '../../directives/click-outside.js'
import { chapterAt, clearMediaSession, fillTemplate, formatTime, setMediaSession, skipIcon, sortChapters } from '../../utils/media.js'

const DEFAULT_LABELS = {
  chapters: 'Chapters',
  error: '"{title}" could not be played.',
  loop: 'Repeat',
  mute: 'Mute',
  next: 'Next track',
  nowPlaying: 'Now playing: {title}',
  pause: 'Pause',
  play: 'Play',
  player: 'Audio player',
  playlist: 'Playlist',
  previous: 'Previous track',
  remainingTime: 'Show the remaining time',
  seek: 'Seek',
  seekValue: '{time} of {duration}',
  skipBack: 'Back {seconds} seconds',
  skipForward: 'Forward {seconds} seconds',
  trackError: 'Could not be played',
  untitled: 'Untitled',
  volume: 'Volume'
}

// a press on previous after this many seconds restarts the track instead
const RESTART_AFTER = 3

// the looks (skins): default, then the ones imitating other players, each with its own css under bc-audio-player-<name>
const APPEARANCES = [
  'default',
  'winamp'
]

// the bar heights (0 to 100) of decoded files, per src and bar count: decoded once per page, whatever the players
const peaksCache = new Map()

// a track's peaks: its own (resampled to the bar count), or decoded from the file (needs the file on the same origin or
// served with CORS headers); resolves to null when the file can't be read
const loadPeaks = (track, count) => {
  if (Array.isArray(track.peaks) && track.peaks.length) {
    return Promise.resolve(normalizePeaks(resample(track.peaks.map(Number), count)))
  }
  const key = `${track.src}|${count}`
  if (!peaksCache.has(key)) {
    const Context = typeof window !== 'undefined' ? (window.OfflineAudioContext || window.webkitOfflineAudioContext) : null
    const promise = !Context || !track.src
      ? Promise.resolve(null)
      : fetch(track.src)
        .then(response => response.ok ? response.arrayBuffer() : Promise.reject(new Error(response.statusText)))
        .then(buffer => new Context(1, 1, 44100).decodeAudioData(buffer))
        .then(audio => normalizePeaks(blockPeaks(audio.getChannelData(0), count)))
        .catch(() => {
          peaksCache.delete(key)
          return null
        })
    peaksCache.set(key, promise)
  }
  return peaksCache.get(key)
}

// the loudest sample of each of `count` blocks
const blockPeaks = (data, count) => {
  const size = Math.max(Math.floor(data.length / count), 1)
  return Array.from({ length: count }, (item, index) => {
    let peak = 0
    const end = Math.min((index + 1) * size, data.length)
    for (let sample = index * size; sample < end; sample++) {
      const value = Math.abs(data[sample])
      if (value > peak) {
        peak = value
      }
    }
    return peak
  })
}

// given peaks to `count` bars: the highest of the values each bar covers
const resample = (values, count) => Array.from({ length: count }, (item, index) => {
  const start = Math.floor(index * values.length / count)
  const end = Math.max(Math.floor((index + 1) * values.length / count), start + 1)
  return Math.max(...values.slice(start, end).map(value => Math.abs(value) || 0))
})

// 0 to 100, the loudest bar full height, the quietest still visible
const normalizePeaks = values => {
  const max = Math.max(...values, 0) || 1
  return values.map(value => Math.max(Math.round(value / max * 100), 4))
}

export default {
  name: 'BcAudioPlayer',
  components: {
    BcAlert,
    BcIcon,
    BcSlider
  },
  directives: {
    clickOutside: ClickOutside
  },
  mixins: [
    methods
  ],
  data () {
    return {
      id: `bc-audio-player-${this.uuid()}`,
      baseCss: this.componentBaseCss('audio-player'),
      announcement: '',
      buffering: false,
      currentIndex: 0,
      currentLoop: false,
      currentMuted: false,
      currentPlaying: false,
      currentTime: 0,
      currentVolume: 100,
      duration: 0,
      // the durations read from the files, by track index
      durations: {},
      errorIndex: null,
      errors: [],
      musicIcon: 'music-note',
      errorIcon: 'alert-circle-outline',
      // set while this player's track is on the lock screen (cleared on unmount)
      ownsMediaSession: false,
      peaks: null,
      showRemaining: false,
      volumeOpen: false
    }
  },
  emits: [
    'ended',
    'error',
    'pause',
    'play',
    'time-update',
    'update:current-track',
    'update:loop',
    'update:muted',
    'update:playing',
    'update:volume'
  ],
  watch: {
    currentTrack () {
      this.goTo(this.currentTrack, { announce: false })
    },
    loop () {
      this.currentLoop = this.loop
    },
    muted () {
      this.setMuted(this.muted)
    },
    playing () {
      if (this.playing !== this.currentPlaying) {
        this.playing ? this.play() : this.pause()
      }
    },
    remainingTime () {
      this.showRemaining = this.remainingTime
    },
    tracks () {
      // the list changed under the current track: keep the index in range
      if (this.currentIndex >= this.tracks.length) {
        this.goTo(0, { announce: false })
      }
      this.loadWaveform()
    },
    volume () {
      this.setVolume(this.volume)
    },
    waveform () {
      this.loadWaveform()
    },
    waveformBars () {
      this.loadWaveform()
    }
  },
  computed: {
    isWinamp () {
      return this.appearance === 'winamp'
    },
    // the winamp look has its own green (the success color)
    accentColor () {
      return this.isWinamp ? 'success' : this.color
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    track () {
      return this.tracks[this.currentIndex] || {}
    },
    currentSrc () {
      return this.track.src || null
    },
    trackTitle () {
      return this.track.title || this.fileName(this.track.src) || this.currentLabels.untitled
    },
    trackSubtitle () {
      return this.subtitle(this.track)
    },
    hasPlaylist () {
      return this.tracks.length > 1
    },
    canGoPrevious () {
      return this.currentTime > RESTART_AFTER || this.currentIndex > 0 || this.currentLoop
    },
    canGoNext () {
      return this.currentIndex < this.tracks.length - 1 || this.currentLoop
    },
    // the chapters in time order, the times as numbers
    trackChapters () {
      return sortChapters(this.track.chapters)
    },
    currentChapter () {
      return chapterAt(this.trackChapters, this.currentTime)
    },
    // the marks on the seeker (the first chapter starts at 0, where a mark shows nothing)
    chapterMarks () {
      return this.duration
        ? this.trackChapters.filter(chapter => chapter.time > 0 && chapter.time < this.duration).map(chapter => ({ ...chapter, ratio: chapter.time / this.duration }))
        : []
    },
    progress () {
      return this.duration ? Math.min(this.currentTime / this.duration, 1) : 0
    },
    showWaveform () {
      return this.waveform && this.peaks !== false
    },
    // the bars while the peaks load: a flat line
    bars () {
      return this.peaks || Array.from({ length: this.waveformBars }, () => 4)
    },
    volumeIcon () {
      const volume = this.currentMuted ? 0 : this.currentVolume
      if (!volume) {
        return 'volume-off'
      }
      return volume < 34 ? 'volume-low' : (volume < 67 ? 'volume-medium' : 'volume-high')
    },
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        this.makeBorderRadius(this.roundness),
        this.makeElevation(this.elevation),
        this.disabled && !this.inert ? 'disabled' : null,
        this.currentPlaying ? `${baseCss}-playing` : null,
        this.appearance === 'default' ? null : `${baseCss}-${this.appearance}`,
        'block',
        'relative'
      ]
    },
    // the accent (waveform, marks, the current list item) in both themes, from the color's solid variant
    componentStyle () {
      return {
        width: this.width,
        '--bc-audio-player-accent-light': `var(--bg-${this.accentColor}-solid)`,
        '--bc-audio-player-accent-dark': `var(--bg-${this.accentColor}-solid-dark)`
      }
    },
    playCssClasses () {
      return [
        `${this.baseCss}-play`,
        // the winamp look: a beveled gray button like the others (its own css)
        this.isWinamp ? null : this.makeUiColorVariant(this.color, this.variant),
        'flex',
        'align-items-center',
        'justify-content-center',
        'cursor-pointer',
        this.isWinamp ? 'border-round-xs' : 'border-round-full'
      ]
    },
    waveformStyle () {
      return {
        height: this.waveformHeight
      }
    },
    playlistStyle () {
      return {
        maxHeight: this.playlistHeight
      }
    }
  },
  props: {
    // the look: default, or winamp (a dark beveled body, a black screen with green digits and a spectrum, gray buttons)
    appearance: {
      type: String,
      default: 'default',
      validator: value => APPEARANCES.includes(value)
    },
    autoplay: {
      type: Boolean,
      default: false
    },
    chapterList: {
      type: Boolean,
      default: true
    },
    color: {
      type: String,
      default: 'primary'
    },
    currentTrack: {
      type: Number,
      default: 0
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: 'sm'
    },
    // only one player of the app plays at a time
    exclusive: {
      type: Boolean,
      default: true
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    inert: {
      type: Boolean,
      default: false
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    loop: {
      type: Boolean,
      default: false
    },
    loopControl: {
      type: Boolean,
      default: true
    },
    // the lock screen, headset buttons and the browser's media controls (Media Session API)
    mediaSession: {
      type: Boolean,
      default: true
    },
    muted: {
      type: Boolean,
      default: false
    },
    playing: {
      type: Boolean,
      default: false
    },
    playlist: {
      type: Boolean,
      default: true
    },
    playlistHeight: {
      type: String
    },
    preload: {
      type: String,
      default: 'metadata'
    },
    remainingTime: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: 'lg'
    },
    seekerHeight: {
      type: Number,
      default: 6
    },
    seekerThumb: {
      type: Boolean,
      default: true
    },
    skipBack: {
      type: Number,
      default: 10
    },
    skipForward: {
      type: Number,
      default: 10
    },
    trackArt: {
      type: Boolean,
      default: true
    },
    // { src, title, artist, album, art, duration, chapters: [{ time, title }], peaks }
    tracks: {
      type: Array,
      default () {
        return []
      }
    },
    variant: {
      type: String,
      default: 'solid'
    },
    volume: {
      type: Number,
      default: 100
    },
    volumeControl: {
      type: Boolean,
      default: true
    },
    waveform: {
      type: Boolean,
      default: false
    },
    waveformBars: {
      type: Number,
      default: 100
    },
    waveformHeight: {
      type: String,
      default: '56px'
    },
    width: {
      type: String
    }
  },
  mounted () {
    this.init()
  },
  beforeUnmount () {
    this.getEmitter().off('bc-media:play', this.onOtherPlay)
    this.clearMediaSession()
  },
  methods: {
    init () {
      this.currentIndex = this.normalizeIndex(this.currentTrack)
      this.currentLoop = this.loop
      this.showRemaining = this.remainingTime
      this.setVolume(this.volume, false)
      this.setMuted(this.muted, false)
      this.getEmitter().on('bc-media:play', this.onOtherPlay)
      this.loadWaveform()
      if (this.autoplay || this.playing) {
        this.play()
      }
    },
    normalizeIndex (index) {
      const number = parseInt(index, 10) || 0
      return Math.min(Math.max(number, 0), Math.max(this.tracks.length - 1, 0))
    },
    format (text, values) {
      return fillTemplate(text, values)
    },
    formatTime (value) {
      return formatTime(value)
    },
    seekValueText (value = this.currentTime) {
      return this.format(this.currentLabels.seekValue, { time: this.formatTime(value), duration: this.formatTime(this.duration) })
    },
    fileName (src) {
      return src ? decodeURIComponent(String(src).split(/[?#]/)[0].split('/').pop()) : ''
    },
    subtitle (track) {
      return [track.artist, track.album].filter(Boolean).join(' · ')
    },
    trackDuration (index) {
      return this.durations[index] || Number(this.tracks[index]?.duration) || 0
    },
    skipIcon (name, seconds) {
      return skipIcon(name, seconds)
    },
    controlCssClasses (pressed = false) {
      return [
        `${this.baseCss}-control`,
        pressed ? `${this.baseCss}-control-pressed` : null,
        'flex',
        'align-items-center',
        'justify-content-center',
        'cursor-pointer',
        this.isWinamp ? 'border-round-xs' : 'border-round-full'
      ]
    },
    itemCssClasses (current) {
      return [
        `${this.baseCss}-item`,
        current ? `${this.baseCss}-item-current` : null,
        'flex',
        'align-items-center',
        'w-full',
        'cursor-pointer'
      ]
    },
    // a mark over the slider's track, which runs from half a thumb inside one end to half a thumb inside the other
    sliderMarkStyle (ratio) {
      const thumb = this.seekerHeight * 2
      return {
        left: `calc(0.25rem + ${thumb / 2}px + (100% - 0.5rem - ${thumb}px) * ${ratio})`
      }
    },
    // public: starts playing; resolves when it plays (browsers refuse to play before the page had a user gesture)
    play () {
      const audio = this.$refs.audio
      if (!audio || !this.currentSrc) {
        return Promise.resolve()
      }
      return Promise.resolve(audio.play()).catch(() => {
        this.setPlaying(false)
      })
    },
    // public
    pause () {
      this.$refs.audio?.pause()
    },
    // public
    toggle () {
      return this.currentPlaying ? this.pause() : this.play()
    },
    // public: jumps to a time, in seconds
    seek (seconds) {
      const audio = this.$refs.audio
      if (!audio || !this.duration) {
        return
      }
      const time = Math.min(Math.max(Number(seconds) || 0, 0), this.duration)
      audio.currentTime = time
      this.currentTime = time
    },
    // public: moves by seconds (negative: back)
    skip (seconds) {
      this.seek(this.currentTime + seconds)
    },
    // public: the previous track, or the start of this one when it played a few seconds
    previous () {
      if (this.currentTime > RESTART_AFTER || (this.currentIndex === 0 && !this.currentLoop)) {
        this.seek(0)
        return
      }
      this.goTo(this.currentIndex === 0 ? this.tracks.length - 1 : this.currentIndex - 1)
    },
    // public
    next () {
      if (!this.canGoNext) {
        return
      }
      this.goTo(this.currentIndex === this.tracks.length - 1 ? 0 : this.currentIndex + 1)
    },
    // public: a track by index; it plays at once when the player was playing (or `play`)
    selectTrack (index, play = true) {
      if (index === this.currentIndex) {
        this.toggle()
        return
      }
      this.goTo(index, { play })
    },
    playChapter (chapter) {
      this.seek(chapter.time)
      this.play()
    },
    goTo (index, { play = this.currentPlaying, announce = true } = {}) {
      const next = this.normalizeIndex(index)
      if (next === this.currentIndex) {
        return
      }
      this.currentIndex = next
      this.currentTime = 0
      this.duration = Number(this.track.duration) || 0
      this.errorIndex = null
      this.buffering = false
      if (next !== this.currentTrack) {
        this.$emit('update:current-track', next)
      }
      if (announce) {
        this.announcement = this.format(this.currentLabels.nowPlaying, { title: this.trackTitle })
      }
      this.loadWaveform()
      // the new src is set on the next render; the element loads it then
      this.$nextTick(() => {
        if (play) {
          this.play()
        }
        this.updateMediaSession()
      })
    },
    setLoop (loop) {
      this.currentLoop = loop
      if (loop !== this.loop) {
        this.$emit('update:loop', loop)
      }
    },
    setVolume (value, emit = true) {
      const volume = Math.min(Math.max(Math.round(Number(value) || 0), 0), 100)
      this.currentVolume = volume
      if (this.$refs.audio) {
        this.$refs.audio.volume = volume / 100
      }
      // dragging the volume up unmutes
      if (emit && volume > 0 && this.currentMuted) {
        this.setMuted(false)
      }
      if (emit && volume !== this.volume) {
        this.$emit('update:volume', volume)
      }
    },
    setMuted (muted, emit = true) {
      this.currentMuted = muted
      if (this.$refs.audio) {
        this.$refs.audio.muted = muted
      }
      if (emit && muted !== this.muted) {
        this.$emit('update:muted', muted)
      }
    },
    setPlaying (playing) {
      this.currentPlaying = playing
      if (playing !== this.playing) {
        this.$emit('update:playing', playing)
      }
    },
    closeVolume (focusToggle = false) {
      if (!this.volumeOpen) {
        return
      }
      this.volumeOpen = false
      if (focusToggle === true) {
        this.$refs.volumeToggle?.focus()
      }
    },
    loadWaveform () {
      if (!this.waveform || !this.currentSrc) {
        this.peaks = null
        return
      }
      const src = this.currentSrc
      this.peaks = null
      loadPeaks(this.track, this.waveformBars).then(peaks => {
        // still the same track: unreadable files fall back to the slider
        if (src === this.currentSrc) {
          this.peaks = peaks || false
        }
      })
    },
    onPlay () {
      // the browser still sends events it had queued when the player is removed
      if (!this.$refs.audio) {
        return
      }
      this.errorIndex = null
      this.setPlaying(true)
      if (this.exclusive) {
        this.getEmitter().emit('bc-media:play', { id: this.id })
      }
      this.updateMediaSession()
      this.$emit('play', { track: this.track, index: this.currentIndex })
    },
    onPause () {
      this.setPlaying(false)
      this.buffering = false
      this.$emit('pause', { track: this.track, index: this.currentIndex })
    },
    // another player started: this one stops
    onOtherPlay (payload) {
      if (this.exclusive && payload && payload.id !== this.id && this.currentPlaying) {
        this.pause()
      }
    },
    onEnded () {
      if (!this.$refs.audio) {
        return
      }
      this.$emit('ended', { track: this.track, index: this.currentIndex })
      if (this.currentIndex < this.tracks.length - 1) {
        this.goTo(this.currentIndex + 1, { play: true })
      } else if (this.currentLoop) {
        this.tracks.length > 1 ? this.goTo(0, { play: true }) : this.restart()
      } else {
        this.setPlaying(false)
      }
    },
    restart () {
      this.seek(0)
      this.play()
    },
    onTimeUpdate () {
      const audio = this.$refs.audio
      if (!audio) {
        return
      }
      this.currentTime = audio.currentTime
      this.$emit('time-update', { currentTime: this.currentTime, duration: this.duration })
    },
    onMetadata () {
      const duration = this.$refs.audio?.duration
      if (Number.isFinite(duration) && duration > 0) {
        this.duration = duration
        this.durations = { ...this.durations, [this.currentIndex]: duration }
      }
    },
    onError () {
      // no src (a track without one) isn't an error of the file
      if (!this.$refs.audio || !this.currentSrc) {
        return
      }
      const error = this.$refs.audio.error
      this.errorIndex = this.currentIndex
      if (!this.errors.includes(this.currentIndex)) {
        this.errors = [...this.errors, this.currentIndex]
      }
      this.buffering = false
      this.setPlaying(false)
      this.$emit('error', { track: this.track, index: this.currentIndex, error })
    },
    // the media session: the track's info and the transport, for the lock screen and media keys
    updateMediaSession () {
      if (!this.mediaSession || !this.currentPlaying) {
        return
      }
      this.ownsMediaSession = setMediaSession({
        title: this.trackTitle,
        artist: this.track.artist,
        album: this.track.album,
        artwork: this.track.art
      }, {
        play: () => this.play(),
        pause: () => this.pause(),
        previoustrack: this.hasPlaylist ? () => this.previous() : null,
        nexttrack: this.hasPlaylist ? () => this.next() : null,
        seekbackward: this.skipBack > 0 ? () => this.skip(-this.skipBack) : null,
        seekforward: this.skipForward > 0 ? () => this.skip(this.skipForward) : null,
        seekto: details => this.seek(details.seekTime)
      })
    },
    clearMediaSession () {
      if (this.ownsMediaSession) {
        clearMediaSession()
      }
    }
  }
}
</script>
<style>
/* a query container: narrow players (not narrow screens) rearrange their controls */
.bc-audio-player
{
  container-type: inline-size;
  padding: 1rem;
  background: var(--audio-player-background-light);
  border: 1px solid var(--audio-player-border-light);
  color: var(--audio-player-text-light);
  --bc-audio-player-accent: var(--bc-audio-player-accent-light);
  --bc-audio-player-muted: var(--audio-player-muted-light);
  --bc-audio-player-hover: var(--audio-player-hover-light);
}

.bc-app-theme-dark .bc-audio-player
{
  background: var(--audio-player-background-dark);
  border-color: var(--audio-player-border-dark);
  color: var(--audio-player-text-dark);
  --bc-audio-player-accent: var(--bc-audio-player-accent-dark);
  --bc-audio-player-muted: var(--audio-player-muted-dark);
  --bc-audio-player-hover: var(--audio-player-hover-dark);
}

.bc-audio-player.disabled
{
  opacity: 0.6;
}

.bc-audio-player .bc-audio-player-head
{
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}

/* fixed sizes: art and buttons never shrink for long titles */
.bc-audio-player .bc-audio-player-art,
.bc-audio-player .bc-audio-player-item-art,
.bc-audio-player .bc-audio-player-control,
.bc-audio-player .bc-audio-player-play
{
  flex-shrink: 0;
}

.bc-audio-player .bc-audio-player-art
{
  width: 4rem;
  height: 4rem;
  border-radius: 0.5rem;
  background: var(--bc-audio-player-hover);
  font-size: 1.75rem;
}

.bc-audio-player .bc-audio-player-art-image
{
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.bc-audio-player .bc-audio-player-subtitle,
.bc-audio-player .bc-audio-player-item-subtitle,
.bc-audio-player .bc-audio-player-times,
.bc-audio-player .bc-audio-player-item-time,
.bc-audio-player .bc-audio-player-item-index,
.bc-audio-player .bc-audio-player-list-heading
{
  color: var(--bc-audio-player-muted);
}

.bc-audio-player .bc-audio-player-chapter
{
  color: var(--bc-audio-player-accent);
  margin-top: 0.125rem;
}

/* the seeker: marks for the chapters */
.bc-audio-player .bc-audio-player-mark
{
  width: 2px;
  margin-left: -1px;
  border-radius: 1px;
  pointer-events: none;
  background: var(--audio-player-background-light);
}

.bc-app-theme-dark .bc-audio-player .bc-audio-player-mark
{
  background: var(--audio-player-background-dark);
}

.bc-audio-player .bc-audio-player-slider-mark
{
  top: calc(50% - 5px);
  height: 10px;
  z-index: 1;
}

.bc-audio-player .bc-audio-player-waveform-mark
{
  top: 0;
  bottom: 0;
  background: var(--bc-audio-player-muted);
  opacity: 0.6;
}

/* the waveform: a transparent range over the bars takes presses, drags and keys */
.bc-audio-player .bc-audio-player-waveform
{
  margin: 0.25rem 0;
  border-radius: 0.25rem;
}

.bc-audio-player .bc-audio-player-waveform-input
{
  inset: 0;
  z-index: 2;
  opacity: 0;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}

.bc-audio-player .bc-audio-player-waveform-input:disabled
{
  cursor: default;
}

.bc-audio-player .bc-audio-player-waveform-input:focus-visible + .bc-audio-player-waveform-bars
{
  border-radius: 0.25rem;
  box-shadow: 0 0 0 2px var(--bc-audio-player-accent);
}

.bc-audio-player .bc-audio-player-waveform-rest
{
  fill: var(--bc-audio-player-muted);
  opacity: 0.45;
}

.bc-audio-player .bc-audio-player-waveform-played
{
  fill: var(--bc-audio-player-accent);
}

.bc-audio-player .bc-audio-player-waveform-loading
{
  animation: bc-audio-player-pulse 1.2s ease-in-out infinite;
}

@keyframes bc-audio-player-pulse
{
  50%
  {
    opacity: 0.4;
  }
}

.bc-audio-player .bc-audio-player-time-toggle
{
  padding: 0.125rem 0.25rem;
  margin-right: -0.25rem;
  border: 0;
  border-radius: 0.25rem;
  background: transparent;
  color: inherit;
  font: inherit;
  font-variant-numeric: tabular-nums;
}

.bc-audio-player .bc-audio-player-time
{
  font-variant-numeric: tabular-nums;
}

/* the controls: start and end as wide as each other, so the transport stays in the middle */
.bc-audio-player .bc-audio-player-controls
{
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.bc-audio-player .bc-audio-player-controls-center
{
  gap: 0.25rem;
}

/* narrow: the transport gets a row of its own, repeat and volume go below it */
@container (max-width: 420px)
{
  .bc-audio-player .bc-audio-player-controls
  {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    grid-template-areas: "center center" "start end";
    row-gap: 0.25rem;
  }

  .bc-audio-player .bc-audio-player-controls-start
  {
    grid-area: start;
  }

  .bc-audio-player .bc-audio-player-controls-center
  {
    grid-area: center;
    gap: 0;
  }

  .bc-audio-player .bc-audio-player-controls-end
  {
    grid-area: end;
  }
}

.bc-audio-player .bc-audio-player-control
{
  width: 2.5rem;
  height: 2.5rem;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font-size: 1.375rem;
  transition: background-color 0.2s, color 0.2s;
}

.bc-audio-player .bc-audio-player-control:hover:not(:disabled),
.bc-audio-player .bc-audio-player-control-pressed
{
  background: var(--bc-audio-player-hover);
}

.bc-audio-player .bc-audio-player-control-pressed
{
  color: var(--bc-audio-player-accent);
}

.bc-audio-player .bc-audio-player-control:disabled
{
  opacity: 0.35;
  cursor: default;
}

.bc-audio-player .bc-audio-player-play
{
  width: 3.25rem;
  height: 3.25rem;
  margin: 0 0.25rem;
  padding: 0;
  border: 0;
  font-size: 1.75rem;
  transition: transform 0.2s, filter 0.2s;
}

.bc-audio-player .bc-audio-player-play:hover:not(:disabled)
{
  filter: brightness(1.1);
}

.bc-audio-player .bc-audio-player-play:active:not(:disabled)
{
  transform: scale(0.95);
}

.bc-audio-player .bc-audio-player-play:disabled
{
  opacity: 0.5;
  cursor: default;
}

/* focus rings as box-shadow (colors.css removes outlines) */
.bc-audio-player .bc-audio-player-control:focus-visible,
.bc-audio-player .bc-audio-player-play:focus-visible,
.bc-audio-player .bc-audio-player-time-toggle:focus-visible,
.bc-audio-player .bc-audio-player-item:focus-visible
{
  outline: none;
  box-shadow: 0 0 0 2px var(--audio-player-background-light), 0 0 0 4px var(--bc-audio-player-accent);
}

.bc-app-theme-dark .bc-audio-player .bc-audio-player-control:focus-visible,
.bc-app-theme-dark .bc-audio-player .bc-audio-player-play:focus-visible,
.bc-app-theme-dark .bc-audio-player .bc-audio-player-time-toggle:focus-visible,
.bc-app-theme-dark .bc-audio-player .bc-audio-player-item:focus-visible
{
  box-shadow: 0 0 0 2px var(--audio-player-background-dark), 0 0 0 4px var(--bc-audio-player-accent);
}

/* the volume panel, above its button */
.bc-audio-player .bc-audio-player-volume-panel
{
  right: 0;
  bottom: calc(100% + 0.5rem);
  z-index: 10;
  gap: 0.25rem;
  padding: 0.5rem 0.25rem 0.25rem;
  border-radius: 999px;
  background: var(--audio-player-background-light);
  border: 1px solid var(--audio-player-border-light);
}

.bc-app-theme-dark .bc-audio-player .bc-audio-player-volume-panel
{
  background: var(--audio-player-background-dark);
  border-color: var(--audio-player-border-dark);
}

/* the chapter list and the playlist */
.bc-audio-player .bc-audio-player-list-heading
{
  letter-spacing: 0.05em;
  margin-bottom: 0.25rem;
  padding: 0 0.5rem;
}

.bc-audio-player .bc-audio-player-list
{
  list-style: none;
  overflow-y: auto;
}

.bc-audio-player .bc-audio-player-item
{
  gap: 0.75rem;
  padding: 0.5rem;
  border: 0;
  border-radius: 0.5rem;
  background: transparent;
  color: inherit;
  font: inherit;
  transition: background-color 0.2s;
}

.bc-audio-player .bc-audio-player-item:hover:not(:disabled)
{
  background: var(--bc-audio-player-hover);
}

.bc-audio-player .bc-audio-player-item-current
{
  background: var(--bc-audio-player-hover);
}

.bc-audio-player .bc-audio-player-item-current .bc-audio-player-item-title
{
  color: var(--bc-audio-player-accent);
  font-weight: 600;
}

.bc-audio-player .bc-audio-player-item-index
{
  min-width: 1.25rem;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.bc-audio-player .bc-audio-player-item-time
{
  font-variant-numeric: tabular-nums;
}

.bc-audio-player .bc-audio-player-item-error
{
  color: var(--text-field-color-error);
}

.bc-audio-player .bc-audio-player-item-art
{
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.375rem;
  background: var(--bc-audio-player-hover);
  font-size: 1.125rem;
}

/* the current track's art: bars moving while it plays (still under reduced motion) */
.bc-audio-player .bc-audio-player-equalizer
{
  inset: 0;
  gap: 2px;
  padding-bottom: 0.625rem;
  background: rgba(0, 0, 0, 0.45);
}

.bc-audio-player .bc-audio-player-equalizer span
{
  width: 3px;
  height: 40%;
  border-radius: 1px;
  background: rgb(255, 255, 255);
  animation: bc-audio-player-equalizer 0.9s ease-in-out infinite alternate;
}

.bc-audio-player .bc-audio-player-equalizer span:nth-child(2)
{
  animation-delay: -0.3s;
}

.bc-audio-player .bc-audio-player-equalizer span:nth-child(3)
{
  animation-delay: -0.6s;
}

@keyframes bc-audio-player-equalizer
{
  0%
  {
    height: 20%;
  }

  100%
  {
    height: 60%;
  }
}

@media (prefers-reduced-motion: reduce)
{
  .bc-audio-player .bc-audio-player-equalizer span,
  .bc-audio-player .bc-audio-player-waveform-loading
  {
    animation: none;
  }
}

/* the winamp look: the same in both themes: a dark beveled body, black screens with green text, square gray buttons */
.bc-audio-player.bc-audio-player-winamp,
.bc-app-theme-dark .bc-audio-player.bc-audio-player-winamp
{
  padding: 0.5rem;
  background: var(--audio-player-winamp-body);
  border: 1px solid var(--audio-player-winamp-bevel-dark);
  box-shadow: inset 1px 1px 0 var(--audio-player-winamp-bevel-light), inset -1px -1px 0 var(--audio-player-winamp-bevel-dark);
  color: var(--audio-player-winamp-text);
  --bc-audio-player-muted: var(--audio-player-winamp-text-dim);
  --bc-audio-player-hover: rgba(255, 255, 255, 0.08);
}

/* the screen: the track, the big time and the spectrum */
.bc-audio-player.bc-audio-player-winamp .bc-audio-player-head
{
  margin-bottom: 0.5rem;
  padding: 0.5rem;
  background: var(--audio-player-winamp-screen);
  box-shadow: inset 1px 1px 0 var(--audio-player-winamp-bevel-dark), inset -1px -1px 0 var(--audio-player-winamp-bevel-light);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-title
{
  font-weight: normal;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-chapter
{
  color: var(--audio-player-winamp-text-dim);
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-art,
.bc-audio-player.bc-audio-player-winamp .bc-audio-player-item-art
{
  border-radius: 0;
  background: rgba(0, 226, 0, 0.1);
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-lcd
{
  flex-shrink: 0;
  gap: 0.25rem;
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-lcd-time
{
  font-size: 1.75rem;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  text-shadow: 0 0 6px rgba(0, 226, 0, 0.5);
}

/* the spectrum: green, yellow and red from the bottom, moving while it plays */
.bc-audio-player.bc-audio-player-winamp .bc-audio-player-spectrum
{
  gap: 1px;
  height: 1.5rem;
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-spectrum span
{
  width: 4px;
  height: 8%;
  background: linear-gradient(to top, var(--audio-player-winamp-text) 0, var(--audio-player-winamp-text) 0.75rem, var(--audio-player-winamp-peak-mid) 1.125rem, var(--audio-player-winamp-peak-high) 1.5rem) bottom / 100% 1.5rem no-repeat;
}

.bc-audio-player.bc-audio-player-winamp.bc-audio-player-playing .bc-audio-player-spectrum span
{
  animation: bc-audio-player-spectrum 0.8s ease-in-out infinite alternate;
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-spectrum span:nth-child(3n + 1)
{
  animation-duration: 0.55s;
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-spectrum span:nth-child(3n + 2)
{
  animation-duration: 0.7s;
  animation-delay: -0.3s;
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-spectrum span:nth-child(4n)
{
  animation-duration: 0.95s;
  animation-delay: -0.5s;
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-spectrum span:nth-child(5n)
{
  animation-delay: -0.15s;
}

@keyframes bc-audio-player-spectrum
{
  0%
  {
    height: 15%;
  }

  50%
  {
    height: 85%;
  }

  100%
  {
    height: 35%;
  }
}

/* the times and the seeker: green on the body */
.bc-audio-player.bc-audio-player-winamp .bc-audio-player-times
{
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

/* the buttons: square, gray and beveled, pressed in while pressed */
.bc-audio-player.bc-audio-player-winamp .bc-audio-player-control,
.bc-audio-player.bc-audio-player-winamp .bc-audio-player-play
{
  width: 2.25rem;
  height: 1.75rem;
  margin: 0;
  background: var(--audio-player-winamp-button);
  color: var(--audio-player-winamp-button-text);
  font-size: 1.125rem;
  box-shadow: inset 1px 1px 0 rgb(255, 255, 255), inset -1px -1px 0 rgb(90, 90, 104);
  transition: none;
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-play
{
  width: 2.75rem;
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-control:hover:not(:disabled),
.bc-audio-player.bc-audio-player-winamp .bc-audio-player-play:hover:not(:disabled)
{
  background: rgb(210, 211, 222);
  filter: none;
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-control:active:not(:disabled),
.bc-audio-player.bc-audio-player-winamp .bc-audio-player-play:active:not(:disabled),
.bc-audio-player.bc-audio-player-winamp .bc-audio-player-control-pressed
{
  background: rgb(160, 161, 174);
  color: var(--audio-player-winamp-button-text);
  box-shadow: inset 1px 1px 0 rgb(90, 90, 104), inset -1px -1px 0 rgb(255, 255, 255);
  transform: none;
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-controls-center
{
  gap: 2px;
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-control:focus-visible,
.bc-audio-player.bc-audio-player-winamp .bc-audio-player-play:focus-visible,
.bc-audio-player.bc-audio-player-winamp .bc-audio-player-time-toggle:focus-visible,
.bc-audio-player.bc-audio-player-winamp .bc-audio-player-item:focus-visible,
.bc-app-theme-dark .bc-audio-player.bc-audio-player-winamp .bc-audio-player-control:focus-visible,
.bc-app-theme-dark .bc-audio-player.bc-audio-player-winamp .bc-audio-player-play:focus-visible,
.bc-app-theme-dark .bc-audio-player.bc-audio-player-winamp .bc-audio-player-time-toggle:focus-visible,
.bc-app-theme-dark .bc-audio-player.bc-audio-player-winamp .bc-audio-player-item:focus-visible
{
  box-shadow: 0 0 0 2px var(--audio-player-winamp-body), 0 0 0 4px var(--audio-player-winamp-text);
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-volume-panel,
.bc-app-theme-dark .bc-audio-player.bc-audio-player-winamp .bc-audio-player-volume-panel
{
  border-radius: 2px;
  background: var(--audio-player-winamp-body);
  border-color: var(--audio-player-winamp-bevel-dark);
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-mark,
.bc-app-theme-dark .bc-audio-player.bc-audio-player-winamp .bc-audio-player-mark
{
  background: var(--audio-player-winamp-body);
}

/* the chapters and the playlist: a black screen, the current one white on blue */
.bc-audio-player.bc-audio-player-winamp .bc-audio-player-list-block
{
  margin-top: 0.5rem;
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-list
{
  padding: 2px;
  background: var(--audio-player-winamp-screen);
  box-shadow: inset 1px 1px 0 var(--audio-player-winamp-bevel-dark), inset -1px -1px 0 var(--audio-player-winamp-bevel-light);
  font-size: 0.8125rem;
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-item
{
  gap: 0.5rem;
  padding: 0.25rem 0.375rem;
  border-radius: 0;
  transition: none;
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-item-current,
.bc-audio-player.bc-audio-player-winamp .bc-audio-player-item-current:hover:not(:disabled)
{
  background: var(--audio-player-winamp-selected);
}

.bc-audio-player.bc-audio-player-winamp .bc-audio-player-item-current .bc-audio-player-item-title,
.bc-audio-player.bc-audio-player-winamp .bc-audio-player-item-current .bc-audio-player-item-subtitle,
.bc-audio-player.bc-audio-player-winamp .bc-audio-player-item-current .bc-audio-player-item-time
{
  color: var(--audio-player-winamp-current);
  font-weight: normal;
}

@media (prefers-reduced-motion: reduce)
{
  .bc-audio-player.bc-audio-player-winamp.bc-audio-player-playing .bc-audio-player-spectrum span
  {
    animation: none;
    height: 50%;
  }
}
</style>
