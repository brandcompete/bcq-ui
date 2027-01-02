<template>
  <div
    ref="root"
    :id="id"
    role="group"
    tabindex="0"
    :aria-label="title || currentLabels.player"
    :aria-keyshortcuts="keyboard ? 'k Space ArrowLeft ArrowRight ArrowUp ArrowDown m f c' : null"
    :inert="inert"
    :class="componentCssClasses"
    :style="componentStyle"
    @keydown="onKeyDown"
    @pointermove="onActivity"
    @pointerleave="onPointerLeave"
    @focusin="onActivity">
    <div :class="[`${baseCss}-stage`, 'relative', 'overflow-hidden']" :style="stageStyle">
      <video
        ref="video"
        :src="currentSrc"
        :poster="poster"
        :preload="preload"
        :loop="loop"
        :crossorigin="crossorigin"
        playsinline
        :class="[`${baseCss}-video`, 'block', 'w-full', 'h-full']"
        @play="onPlay"
        @pause="onPause"
        @ended="onEnded"
        @timeupdate="onTimeUpdate"
        @loadedmetadata="onMetadata"
        @durationchange="onMetadata"
        @progress="onProgress"
        @waiting="buffering = true"
        @playing="buffering = false"
        @canplay="buffering = false"
        @error="onError"
        @pointerdown="pointerType = $event.pointerType"
        @click="onVideoClick"
        @dblclick="fullscreenControl ? toggleFullscreen() : null">
        <track
          v-for="(track, index) in captions"
          :key="track.src"
          :kind="track.kind || 'captions'"
          :src="track.src"
          :srclang="track.srclang"
          :label="track.label || track.srclang || `${index + 1}`" />
      </video>
      <!-- the captions, drawn by the player (the tracks are hidden): above the controls, in the player's look -->
      <div v-if="cueText" :class="[`${baseCss}-captions`, controlsVisible ? `${baseCss}-captions-raised` : null, 'absolute', 'text-center', 'pointer-events-none']">
        <span :class="[`${baseCss}-cue`]">{{ cueText }}</span>
      </div>
      <!-- the title, while the controls show -->
      <div v-if="title || $slots.title" :class="[`${baseCss}-top`, controlsVisible ? null : `${baseCss}-hidden`, 'absolute', 'flex', 'align-items-center']">
        <slot name="title">
          <span :class="[`${baseCss}-title`, 'font-semibold', 'truncate']">{{ title }}</span>
        </slot>
      </div>
      <!-- extra layers over the video: a logo, a watermark, an end screen -->
      <slot />
      <!-- the big play button before the first play, and while paused -->
      <button
        v-if="showBigPlay"
        type="button"
        :aria-label="currentLabels.play"
        :disabled="disabled"
        :class="bigPlayCssClasses"
        @click="play()">
        <bc-icon name="play" :provider="iconProvider" />
      </button>
      <div v-if="buffering && currentPlaying" aria-hidden="true" :class="[`${baseCss}-spinner`, 'absolute', 'flex', 'align-items-center', 'justify-content-center', 'pointer-events-none']">
        <bc-icon name="loading" :provider="iconProvider" :class="['animate-spin']" />
      </div>
      <!-- the overlay: a note for the first seconds of playing (badge), or a screen to pass before playing (gate) -->
      <div v-if="badgeVisible" role="note" :class="[`${baseCss}-badge`, 'absolute']">
        <slot name="overlay" :mode="overlayMode">{{ overlay }}</slot>
      </div>
      <div v-if="gateVisible" :class="[`${baseCss}-gate`, 'absolute', 'flex', 'flex-column', 'align-items-center', 'justify-content-center', 'text-center']">
        <div :class="[`${baseCss}-gate-text`]">
          <slot name="overlay" :mode="overlayMode">{{ overlay }}</slot>
        </div>
        <button type="button" :disabled="disabled" :class="[`${baseCss}-gate-button`, makeUiColorVariant(color, variant), 'cursor-pointer', 'border-round-full', 'font-semibold']" @click="passGate">{{ currentLabels.continue }}</button>
      </div>
      <!-- a file that can't be played -->
      <div v-if="hasError" role="alert" :class="[`${baseCss}-error`, 'absolute', 'flex', 'flex-column', 'align-items-center', 'justify-content-center', 'text-center']">
        <bc-icon :name="errorIcon" :provider="iconProvider" :class="[`${baseCss}-error-icon`]" />
        <div :class="['mt-2']">
          <slot name="error" :error="mediaError">{{ currentLabels.error }}</slot>
        </div>
        <button type="button" :class="[`${baseCss}-gate-button`, `${baseCss}-retry`, 'cursor-pointer', 'border-round-full', 'font-semibold', 'mt-3']" @click="retry">{{ currentLabels.retry }}</button>
      </div>
      <!-- the controls -->
      <div :inert="gateVisible || hasError" :class="[`${baseCss}-bar`, controlsVisible ? null : `${baseCss}-hidden`, 'absolute']">
        <div :class="[`${baseCss}-seeker`, 'relative']">
          <bc-slider
            :value="currentTime"
            :max="duration || 0"
            :step="1"
            :color="accentColor"
            :height="trackHeight"
            :show-thumb="seekerThumb"
            :min-max-labels="false"
            :aria-label="currentLabels.seek"
            :value-template="seekValueText"
            :disabled="disabled || !duration"
            :class="[`${baseCss}-slider`]"
            @update:value="seek" />
          <span v-for="chapter in chapterMarks" :key="chapter.time" aria-hidden="true" :class="[`${baseCss}-mark`, 'absolute']" :style="markStyle(chapter.ratio)" />
        </div>
        <div :class="[`${baseCss}-controls`, 'flex', 'align-items-center']">
          <button type="button" :aria-label="currentPlaying ? currentLabels.pause : currentLabels.play" :title="currentPlaying ? currentLabels.pause : currentLabels.play" :disabled="disabled || !currentSrc" :class="controlCssClasses()" @click="toggle()">
            <bc-icon :name="currentPlaying ? 'pause' : 'play'" :provider="iconProvider" />
          </button>
          <button v-if="skipBack > 0" type="button" :aria-label="format(currentLabels.skipBack, { seconds: skipBack })" :title="format(currentLabels.skipBack, { seconds: skipBack })" :disabled="disabled || !duration" :class="controlCssClasses(false, 'skip')" @click="skip(-skipBack)">
            <bc-icon :name="skipIcon('rewind', skipBack)" :provider="iconProvider" />
          </button>
          <button v-if="skipForward > 0" type="button" :aria-label="format(currentLabels.skipForward, { seconds: skipForward })" :title="format(currentLabels.skipForward, { seconds: skipForward })" :disabled="disabled || !duration" :class="controlCssClasses(false, 'skip')" @click="skip(skipForward)">
            <bc-icon :name="skipIcon('fast-forward', skipForward)" :provider="iconProvider" />
          </button>
          <!-- the volume: a button opening a vertical slider with a mute button -->
          <!-- the youtube look: a mute button with a slider sliding out beside it on hover or focus -->
          <div v-if="volumeControl && isYoutube" :class="[`${baseCss}-volume-inline`, 'flex', 'align-items-center']">
            <button type="button" :aria-pressed="currentMuted ? 'true' : 'false'" :aria-label="currentLabels.mute" :title="currentLabels.mute" :disabled="disabled" :class="controlCssClasses()" @click="setMuted(!currentMuted)">
              <bc-icon :name="volumeIcon" :provider="iconProvider" />
            </button>
            <div :class="[`${baseCss}-volume-inline-slider`]">
              <bc-slider
                :value="currentMuted ? 0 : currentVolume"
                color="primary"
                :height="3"
                :min-max-labels="false"
                :tooltip="false"
                :aria-label="currentLabels.volume"
                :value-template="value => `${value}%`"
                @update:value="setVolume" />
            </div>
          </div>
          <div v-else-if="volumeControl" v-click-outside="{ handler: closeVolume, disabled: !volumeOpen }" :class="[`${baseCss}-popup-anchor`, 'relative']" @keydown.esc.stop="closeVolume(true)">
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
            <div v-show="volumeOpen" :id="`${id}-volume`" :class="[`${baseCss}-panel`, `${baseCss}-volume-panel`, 'absolute', 'flex', 'flex-column', 'align-items-center']">
              <bc-slider
                vertical
                :value="currentMuted ? 0 : currentVolume"
                :color="color"
                :height="6"
                :min-max-labels="false"
                :aria-label="currentLabels.volume"
                :value-template="value => `${value}%`"
                length="96px"
                @update:value="setVolume" />
              <button type="button" :aria-pressed="currentMuted ? 'true' : 'false'" :aria-label="currentLabels.mute" :title="currentLabels.mute" :class="controlCssClasses(currentMuted)" @click="setMuted(!currentMuted)">
                <bc-icon :name="currentMuted ? 'volume-off' : 'volume-mute'" :provider="iconProvider" />
              </button>
            </div>
          </div>
          <span :class="[`${baseCss}-time`, 'text-xs']">{{ formatTime(currentTime) }} / {{ formatTime(duration) }}</span>
          <span v-if="currentChapter" :class="[`${baseCss}-chapter`, 'text-xs', 'truncate']">{{ currentChapter.title }}</span>
          <span :class="['flex-grow-1']" />
          <slot name="controls" :playing="currentPlaying" :current-time="currentTime" :duration="duration" />
          <button v-if="captions.length" type="button" :aria-pressed="captionIndex >= 0 ? 'true' : 'false'" :aria-label="currentLabels.captions" :title="currentLabels.captions" :disabled="disabled" :class="controlCssClasses(captionIndex >= 0)" @click="toggleCaptions()">
            <bc-icon :name="captionIndex >= 0 ? 'closed-caption' : 'closed-caption-outline'" :provider="iconProvider" />
          </button>
          <!-- the settings: speed, captions, quality, chapters -->
          <div v-if="hasSettings" v-click-outside="{ handler: closeSettings, disabled: !settingsOpen }" :class="[`${baseCss}-popup-anchor`, 'relative']" @keydown.esc.stop="closeSettings(true)">
            <button
              ref="settingsToggle"
              type="button"
              :aria-expanded="settingsOpen ? 'true' : 'false'"
              :aria-controls="`${id}-settings`"
              :aria-label="currentLabels.settings"
              :title="currentLabels.settings"
              :disabled="disabled"
              :class="controlCssClasses(settingsOpen, 'settings')"
              @click="toggleSettings">
              <bc-icon name="cog-outline" :provider="iconProvider" />
            </button>
            <div v-show="settingsOpen" :id="`${id}-settings`" :class="[`${baseCss}-panel`, `${baseCss}-settings`, 'absolute', 'text-sm']" :style="settingsStyle">
              <fieldset v-if="playbackRates.length > 1" :class="[`${baseCss}-settings-group`]">
                <legend :class="[`${baseCss}-settings-legend`, 'text-xs', 'font-semibold', 'uppercase']">{{ currentLabels.speed }}</legend>
                <label v-for="rate in playbackRates" :key="rate" :class="optionCssClasses(rate === playbackRate)">
                  <input type="radio" :name="`${id}-speed`" :value="rate" :checked="rate === playbackRate" :class="['sr-only']" @change="setPlaybackRate(rate)" />
                  <span :class="[`${baseCss}-option-label`]">{{ rate === 1 ? currentLabels.normalSpeed : `${rate}×` }}</span>
                  <bc-icon v-if="rate === playbackRate" name="check" :provider="iconProvider" />
                </label>
              </fieldset>
              <fieldset v-if="captions.length" :class="[`${baseCss}-settings-group`]">
                <legend :class="[`${baseCss}-settings-legend`, 'text-xs', 'font-semibold', 'uppercase']">{{ currentLabels.captions }}</legend>
                <label v-for="option in captionOptions" :key="option.index" :class="optionCssClasses(option.index === captionIndex)">
                  <input type="radio" :name="`${id}-captions`" :value="option.index" :checked="option.index === captionIndex" :class="['sr-only']" @change="setCaptions(option.index)" />
                  <span :class="[`${baseCss}-option-label`]">{{ option.label }}</span>
                  <bc-icon v-if="option.index === captionIndex" name="check" :provider="iconProvider" />
                </label>
              </fieldset>
              <fieldset v-if="qualities.length > 1" :class="[`${baseCss}-settings-group`]">
                <legend :class="[`${baseCss}-settings-legend`, 'text-xs', 'font-semibold', 'uppercase']">{{ currentLabels.quality }}</legend>
                <label v-for="(source, index) in qualities" :key="source.src" :class="optionCssClasses(index === qualityIndex)">
                  <input type="radio" :name="`${id}-quality`" :value="index" :checked="index === qualityIndex" :class="['sr-only']" @change="setQuality(index)" />
                  <span :class="[`${baseCss}-option-label`]">{{ source.label || `${index + 1}` }}</span>
                  <bc-icon v-if="index === qualityIndex" name="check" :provider="iconProvider" />
                </label>
              </fieldset>
              <div v-if="sortedChapters.length" role="group" :aria-labelledby="`${id}-chapters`" :class="[`${baseCss}-settings-group`]">
                <div :id="`${id}-chapters`" :class="[`${baseCss}-settings-legend`, 'text-xs', 'font-semibold', 'uppercase']">{{ currentLabels.chapters }}</div>
                <button
                  v-for="chapter in sortedChapters"
                  :key="chapter.time"
                  type="button"
                  :aria-current="chapter === currentChapter ? 'true' : null"
                  :class="optionCssClasses(chapter === currentChapter)"
                  @click="playChapter(chapter)">
                  <span :class="[`${baseCss}-option-label`, 'truncate']">{{ chapter.title }}</span>
                  <span :class="[`${baseCss}-option-time`, 'text-xs']">{{ formatTime(chapter.time) }}</span>
                </button>
              </div>
            </div>
          </div>
          <button v-if="pictureInPictureControl && canPictureInPicture" type="button" :aria-pressed="pictureInPicture ? 'true' : 'false'" :aria-label="currentLabels.pictureInPicture" :title="currentLabels.pictureInPicture" :disabled="disabled || !currentSrc" :class="controlCssClasses(pictureInPicture, 'pip')" @click="togglePictureInPicture()">
            <bc-icon name="picture-in-picture-bottom-right" :provider="iconProvider" />
          </button>
          <button v-if="fullscreenControl" type="button" :aria-pressed="fullscreen ? 'true' : 'false'" :aria-label="currentLabels.fullscreen" :title="currentLabels.fullscreen" :disabled="disabled" :class="controlCssClasses()" @click="toggleFullscreen()">
            <bc-icon :name="fullscreen ? 'fullscreen-exit' : 'fullscreen'" :provider="iconProvider" />
          </button>
        </div>
      </div>
    </div>
    <!-- the overlay's note when it shows, for screen readers -->
    <span aria-live="polite" :class="['sr-only']">{{ announcement }}</span>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcIcon from '../icon/icon.vue'
import BcSlider from '../slider/slider.vue'
import ClickOutside from '../../directives/click-outside.js'
import { chapterAt, clearMediaSession, fillTemplate, formatTime, setMediaSession, skipIcon, sortChapters } from '../../utils/media.js'

const DEFAULT_LABELS = {
  captions: 'Captions',
  captionsOff: 'Off',
  chapters: 'Chapters',
  continue: 'Continue',
  error: 'The video could not be played.',
  fullscreen: 'Full screen',
  mute: 'Mute',
  normalSpeed: 'Normal',
  pause: 'Pause',
  pictureInPicture: 'Picture in picture',
  play: 'Play',
  player: 'Video player',
  quality: 'Quality',
  retry: 'Try again',
  seek: 'Seek',
  seekValue: '{time} of {duration}',
  settings: 'Settings',
  skipBack: 'Back {seconds} seconds',
  skipForward: 'Forward {seconds} seconds',
  speed: 'Speed',
  volume: 'Volume'
}

// the volume change of the up and down arrows
const VOLUME_STEP = 5

// the looks (skins): default, then the ones imitating other players, each with its own css under bc-video-player-<name>
const APPEARANCES = [
  'default',
  'youtube'
]

export default {
  name: 'BcVideoPlayer',
  components: {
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
      id: `bc-video-player-${this.uuid()}`,
      baseCss: this.componentBaseCss('video-player'),
      active: false,
      announcement: '',
      buffering: false,
      canPictureInPicture: false,
      captionIndex: -1,
      cueText: '',
      currentMuted: false,
      currentPlaying: false,
      currentTime: 0,
      currentVolume: 100,
      duration: 0,
      errorIcon: 'alert-circle-outline',
      fullscreen: false,
      gatePassed: false,
      hasError: false,
      mediaError: null,
      ownsMediaSession: false,
      // the overlay's badge: shown once, when playing first starts
      badgeVisible: false,
      pictureInPicture: false,
      playbackRate: 1,
      pointerType: 'mouse',
      qualityIndex: 0,
      // a time to go to once the (new) file's metadata is there: start-at, or the time before a quality switch
      resumeAt: null,
      settingsOpen: false,
      // the room above the control bar, measured when the settings open (a short player would clip a taller panel)
      settingsMaxHeight: null,
      started: false,
      volumeOpen: false
    }
  },
  emits: [
    'ended',
    'error',
    'fullscreen-change',
    'overlay-continue',
    'pause',
    'play',
    'time-update',
    'update:muted',
    'update:playing',
    'update:volume'
  ],
  watch: {
    captions () {
      this.$nextTick(() => this.initCaptions())
    },
    muted () {
      this.setMuted(this.muted)
    },
    playing () {
      if (this.playing !== this.currentPlaying) {
        this.playing ? this.play() : this.pause()
      }
    },
    src () {
      this.resetSource()
    },
    sources () {
      this.resetSource()
    },
    volume () {
      this.setVolume(this.volume)
    }
  },
  computed: {
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    // the files to choose from (the settings' quality), the ones this browser can play: sources, or src alone
    qualities () {
      const sources = this.sources.length ? this.sources : (this.src ? [{ src: this.src }] : [])
      const playable = sources.filter(source => !source.type || typeof document === 'undefined' || document.createElement('video').canPlayType(source.type) !== '')
      return playable.length ? playable : sources
    },
    currentSrc () {
      return this.qualities[this.qualityIndex]?.src || null
    },
    isYoutube () {
      return this.appearance === 'youtube'
    },
    // the youtube look has its own red (the danger color) and a thin seeker
    accentColor () {
      return this.isYoutube ? 'danger' : this.color
    },
    trackHeight () {
      return this.isYoutube ? 3 : this.seekerHeight
    },
    sortedChapters () {
      return sortChapters(this.chapters)
    },
    currentChapter () {
      return chapterAt(this.sortedChapters, this.currentTime)
    },
    chapterMarks () {
      return this.duration
        ? this.sortedChapters.filter(chapter => chapter.time > 0 && chapter.time < this.duration).map(chapter => ({ ...chapter, ratio: chapter.time / this.duration }))
        : []
    },
    captionOptions () {
      return [
        { index: -1, label: this.currentLabels.captionsOff },
        ...this.captions.map((track, index) => ({ index, label: track.label || track.srclang || `${index + 1}` }))
      ]
    },
    hasSettings () {
      return this.settings && (this.playbackRates.length > 1 || this.captions.length > 0 || this.qualities.length > 1 || this.sortedChapters.length > 0)
    },
    gateVisible () {
      return this.overlayMode === 'gate' && !this.gatePassed && !!(this.overlay || this.$slots.overlay)
    },
    showBigPlay () {
      return !this.currentPlaying && !this.gateVisible && !this.hasError && (!this.started || this.currentTime === 0)
    },
    // the controls hide while playing after a while without the pointer or keys; never while paused or a panel is open
    controlsVisible () {
      return !this.currentPlaying || this.active || this.settingsOpen || this.volumeOpen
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
        this.fullscreen ? `${baseCss}-fullscreen` : this.makeBorderRadius(this.roundness),
        this.fullscreen ? null : this.makeElevation(this.elevation),
        this.disabled && !this.inert ? 'disabled' : null,
        this.currentPlaying ? `${baseCss}-playing` : null,
        this.controlsVisible ? null : `${baseCss}-idle`,
        this.appearance === 'default' ? null : `${baseCss}-${this.appearance}`,
        'block',
        'relative',
        'overflow-hidden'
      ]
    },
    // the accent in both themes, from the color's solid variant
    componentStyle () {
      return {
        width: this.fullscreen ? null : this.width,
        '--bc-video-player-accent-light': `var(--bg-${this.accentColor}-solid)`,
        '--bc-video-player-accent-dark': `var(--bg-${this.accentColor}-solid-dark)`
      }
    },
    stageStyle () {
      return {
        aspectRatio: this.fullscreen ? null : this.aspectRatio
      }
    },
    settingsStyle () {
      return {
        maxHeight: this.settingsMaxHeight ? `${this.settingsMaxHeight}px` : null
      }
    },
    bigPlayCssClasses () {
      return [
        `${this.baseCss}-big-play`,
        // the youtube look: a dark rounded rectangle, red on hover (its own css)
        this.isYoutube ? null : this.makeUiColorVariant(this.color, this.variant),
        'absolute',
        'flex',
        'align-items-center',
        'justify-content-center',
        'cursor-pointer',
        'border-round-full'
      ]
    }
  },
  props: {
    // the look: default, or youtube (full-width controls on a dark gradient, a thin red seeker, a sliding volume)
    appearance: {
      type: String,
      default: 'default',
      validator: value => APPEARANCES.includes(value)
    },
    aspectRatio: {
      type: String,
      default: '16 / 9'
    },
    autoplay: {
      type: Boolean,
      default: false
    },
    // [{ src, srclang, label, kind, default }]
    captions: {
      type: Array,
      default () {
        return []
      }
    },
    // [{ time, title }]
    chapters: {
      type: Array,
      default () {
        return []
      }
    },
    color: {
      type: String,
      default: 'primary'
    },
    // anonymous or use-credentials: needed for captions (and the video) from another origin, which must send CORS headers
    crossorigin: {
      type: String
    },
    // ms without the pointer or keys before the controls hide while playing
    controlsTimeout: {
      type: Number,
      default: 2500
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: 'sm'
    },
    exclusive: {
      type: Boolean,
      default: true
    },
    fullscreenControl: {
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
    keyboard: {
      type: Boolean,
      default: true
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
    mediaSession: {
      type: Boolean,
      default: true
    },
    muted: {
      type: Boolean,
      default: false
    },
    overlay: {
      type: String
    },
    overlayDuration: {
      type: Number,
      default: 5
    },
    // badge: a note over the video for overlay-duration seconds once it plays; gate: a screen to pass before playing
    overlayMode: {
      type: String,
      default: 'badge'
    },
    pictureInPictureControl: {
      type: Boolean,
      default: true
    },
    playbackRates: {
      type: Array,
      default () {
        return [0.5, 0.75, 1, 1.25, 1.5, 2]
      }
    },
    playing: {
      type: Boolean,
      default: false
    },
    poster: {
      type: String
    },
    preload: {
      type: String,
      default: 'metadata'
    },
    roundness: {
      type: String,
      default: 'lg'
    },
    seekerHeight: {
      type: Number,
      default: 4
    },
    seekerThumb: {
      type: Boolean,
      default: true
    },
    settings: {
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
    // [{ src, type, label }]: the qualities (or formats) of the video, the first playable one first
    sources: {
      type: Array,
      default () {
        return []
      }
    },
    src: {
      type: String
    },
    startAt: {
      type: Number,
      default: 0
    },
    title: {
      type: String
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
    width: {
      type: String
    },
  },
  mounted () {
    this.init()
  },
  beforeUnmount () {
    clearTimeout(this.activityTimer)
    clearTimeout(this.badgeTimer)
    document.removeEventListener('fullscreenchange', this.onFullscreenChange)
    document.removeEventListener('webkitfullscreenchange', this.onFullscreenChange)
    this.getEmitter().off('bc-media:play', this.onOtherPlay)
    this.detachCaptions()
    if (this.ownsMediaSession) {
      clearMediaSession()
    }
  },
  methods: {
    init () {
      const video = this.$refs.video
      this.resumeAt = this.startAt > 0 ? this.startAt : null
      this.setVolume(this.volume, false)
      this.setMuted(this.muted, false)
      this.canPictureInPicture = !!(document.pictureInPictureEnabled && video.requestPictureInPicture)
      video.addEventListener('enterpictureinpicture', () => { this.pictureInPicture = true })
      video.addEventListener('leavepictureinpicture', () => { this.pictureInPicture = false })
      document.addEventListener('fullscreenchange', this.onFullscreenChange)
      document.addEventListener('webkitfullscreenchange', this.onFullscreenChange)
      this.getEmitter().on('bc-media:play', this.onOtherPlay)
      this.initCaptions()
      if (this.autoplay || this.playing) {
        this.play()
      }
    },
    format (text, values) {
      return fillTemplate(text, values)
    },
    formatTime (value) {
      return formatTime(value)
    },
    skipIcon (name, seconds) {
      return skipIcon(name, seconds)
    },
    seekValueText (value = this.currentTime) {
      return this.format(this.currentLabels.seekValue, { time: this.formatTime(value), duration: this.formatTime(this.duration) })
    },
    controlCssClasses (pressed = false, kind = null) {
      return [
        `${this.baseCss}-control`,
        kind ? `${this.baseCss}-control-${kind}` : null,
        pressed ? `${this.baseCss}-control-pressed` : null,
        'flex',
        'align-items-center',
        'justify-content-center',
        'cursor-pointer',
        'border-round-full'
      ]
    },
    optionCssClasses (selected) {
      return [
        `${this.baseCss}-option`,
        selected ? `${this.baseCss}-option-selected` : null,
        'flex',
        'align-items-center',
        'w-full',
        'cursor-pointer'
      ]
    },
    // a mark over the slider's track, which runs from half a thumb inside one end to half a thumb inside the other
    markStyle (ratio) {
      const thumb = this.trackHeight * 2
      return {
        left: `calc(0.25rem + ${thumb / 2}px + (100% - 0.5rem - ${thumb}px) * ${ratio})`
      }
    },
    // public: resolves once it plays or the browser refused (no user gesture yet)
    play () {
      const video = this.$refs.video
      if (!video || !this.currentSrc || this.gateVisible) {
        return Promise.resolve()
      }
      return Promise.resolve(video.play()).catch(() => {
        this.setPlaying(false)
      })
    },
    // public
    pause () {
      this.$refs.video?.pause()
    },
    // public
    toggle () {
      return this.currentPlaying ? this.pause() : this.play()
    },
    // public: jumps to a time, in seconds
    seek (seconds) {
      const video = this.$refs.video
      if (!video || !this.duration) {
        return
      }
      const time = Math.min(Math.max(Number(seconds) || 0, 0), this.duration)
      video.currentTime = time
      this.currentTime = time
    },
    // public: moves by seconds (negative: back)
    skip (seconds) {
      this.seek(this.currentTime + seconds)
    },
    playChapter (chapter) {
      this.seek(chapter.time)
      this.closeSettings()
      this.play()
    },
    passGate () {
      this.gatePassed = true
      this.$emit('overlay-continue')
      this.$nextTick(() => {
        this.play()
        this.$refs.root.focus()
      })
    },
    retry () {
      this.hasError = false
      this.mediaError = null
      this.resumeAt = this.currentTime || this.resumeAt
      this.$refs.video.load()
    },
    // the source changed: back to the first quality, from the start
    resetSource () {
      this.qualityIndex = 0
      this.hasError = false
      this.started = false
      this.currentTime = 0
      this.duration = 0
      this.resumeAt = this.startAt > 0 ? this.startAt : null
    },
    // public: another quality (an index in sources), at the same time, playing if it was
    setQuality (index) {
      if (index === this.qualityIndex) {
        return
      }
      const wasPlaying = this.currentPlaying
      this.resumeAt = this.currentTime
      this.qualityIndex = index
      this.$nextTick(() => {
        if (wasPlaying) {
          this.play()
        }
      })
    },
    // public
    setPlaybackRate (rate) {
      this.playbackRate = rate
      this.$refs.video.playbackRate = rate
    },
    setVolume (value, emit = true) {
      const volume = Math.min(Math.max(Math.round(Number(value) || 0), 0), 100)
      this.currentVolume = volume
      if (this.$refs.video) {
        this.$refs.video.volume = volume / 100
      }
      if (emit && volume > 0 && this.currentMuted) {
        this.setMuted(false)
      }
      if (emit && volume !== this.volume) {
        this.$emit('update:volume', volume)
      }
    },
    setMuted (muted, emit = true) {
      this.currentMuted = muted
      if (this.$refs.video) {
        this.$refs.video.muted = muted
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
    toggleSettings () {
      if (!this.settingsOpen) {
        const stage = this.$refs.root.querySelector(`.${this.baseCss}-stage`)
        const bar = this.$refs.root.querySelector(`.${this.baseCss}-bar`)
        this.settingsMaxHeight = Math.max(stage.clientHeight - (stage.getBoundingClientRect().bottom - bar.getBoundingClientRect().top) - 24, 96)
      }
      this.settingsOpen = !this.settingsOpen
    },
    closeSettings (focusToggle = false) {
      if (!this.settingsOpen) {
        return
      }
      this.settingsOpen = false
      if (focusToggle === true) {
        this.$refs.settingsToggle?.focus()
      }
    },
    // the captions: the tracks stay hidden (the browser keeps their cues current), the player draws the active cue
    initCaptions () {
      this.detachCaptions()
      const tracks = Array.from(this.$refs.video?.textTracks || [])
      tracks.forEach(track => {
        track.mode = 'hidden'
        track.addEventListener('cuechange', this.onCueChange)
      })
      this.attachedTracks = tracks
      const preferred = this.captions.findIndex(track => track.default)
      this.setCaptions(preferred)
    },
    detachCaptions () {
      (this.attachedTracks || []).forEach(track => track.removeEventListener('cuechange', this.onCueChange))
      this.attachedTracks = []
    },
    // public: a caption track by index, -1 for none
    setCaptions (index) {
      this.captionIndex = index
      if (index >= 0) {
        this.lastCaptionIndex = index
      }
      this.onCueChange()
    },
    // public: captions on (the last chosen track, else the first) or off
    toggleCaptions () {
      this.setCaptions(this.captionIndex >= 0 ? -1 : (this.lastCaptionIndex ?? 0))
    },
    onCueChange () {
      const track = (this.attachedTracks || [])[this.captionIndex]
      const time = this.$refs.video ? this.$refs.video.currentTime : 0
      // the active cues, checked against the time: right after a seek the browser's list can still hold the previous one
      const cues = track && track.activeCues ? Array.from(track.activeCues).filter(cue => cue.startTime <= time && cue.endTime > time) : []
      // the cue's text without its markup (voices, styling), line breaks kept
      const text = cues.map(cue => {
        const fragment = typeof cue.getCueAsHTML === 'function' ? cue.getCueAsHTML() : null
        return fragment ? fragment.textContent : String(cue.text || '').replace(/<[^>]+>/g, '')
      }).join('\n')
      if (text !== this.cueText) {
        this.cueText = text
      }
    },
    // public
    toggleFullscreen () {
      const root = this.$refs.root
      const video = this.$refs.video
      const element = document.fullscreenElement || document.webkitFullscreenElement
      if (element) {
        (document.exitFullscreen || document.webkitExitFullscreen).call(document)
      } else if (root.requestFullscreen || root.webkitRequestFullscreen) {
        Promise.resolve((root.requestFullscreen || root.webkitRequestFullscreen).call(root)).catch(() => {})
      } else if (video.webkitEnterFullscreen) {
        // iPhone: only the video element itself, with the system's controls
        video.webkitEnterFullscreen()
      }
    },
    // public
    togglePictureInPicture () {
      const video = this.$refs.video
      if (document.pictureInPictureElement) {
        document.exitPictureInPicture().catch(() => {})
      } else if (video.requestPictureInPicture) {
        video.requestPictureInPicture().catch(() => {})
      }
    },
    onFullscreenChange () {
      const fullscreen = (document.fullscreenElement || document.webkitFullscreenElement) === this.$refs.root
      if (fullscreen !== this.fullscreen) {
        this.fullscreen = fullscreen
        this.$emit('fullscreen-change', fullscreen)
      }
    },
    // the pointer moved or the focus came in: the controls show, and hide again after a while without either
    onActivity () {
      this.active = true
      clearTimeout(this.activityTimer)
      this.activityTimer = setTimeout(() => {
        // not while the keyboard focus is on a control (it would vanish under the user)
        const focused = document.activeElement
        if (focused && focused !== this.$refs.root && this.$refs.root.contains(focused) && focused.matches(':focus-visible')) {
          this.onActivity()
          return
        }
        this.active = false
      }, this.controlsTimeout)
    },
    onPointerLeave () {
      if (this.currentPlaying) {
        clearTimeout(this.activityTimer)
        this.active = false
      }
    },
    // a click on the video plays or pauses; a tap first shows the controls
    onVideoClick () {
      if (this.pointerType === 'touch' && !this.controlsVisible) {
        this.onActivity()
        return
      }
      this.toggle()
      this.onActivity()
    },
    // the shortcuts: each a test (false leaves the key to the focused element) and an action
    onKeyDown ($event) {
      if (!this.keyboard || $event.ctrlKey || $event.metaKey || $event.altKey || this.gateVisible) {
        return
      }
      this.onActivity()
      const target = $event.target
      // fields keep their keys (the sliders' arrows, the radios'), buttons their space
      if (target.matches('input, select, textarea')) {
        return
      }
      const onButton = target.matches('button, label')
      const shortcuts = {
        ' ': [!onButton, () => this.toggle()],
        k: [true, () => this.toggle()],
        arrowleft: [true, () => this.skip(-(this.skipBack || 5))],
        arrowright: [true, () => this.skip(this.skipForward || 5)],
        arrowup: [true, () => this.setVolume((this.currentMuted ? 0 : this.currentVolume) + VOLUME_STEP)],
        arrowdown: [true, () => this.setVolume(this.currentVolume - VOLUME_STEP)],
        m: [true, () => this.setMuted(!this.currentMuted)],
        f: [this.fullscreenControl, () => this.toggleFullscreen()],
        c: [this.captions.length > 0, () => this.toggleCaptions()]
      }
      const shortcut = shortcuts[$event.key.toLowerCase()]
      if (shortcut && shortcut[0]) {
        $event.preventDefault()
        shortcut[1]()
      }
    },
    onPlay () {
      // the browser still sends events it had queued when the player is removed
      if (!this.$refs.video) {
        return
      }
      this.started = true
      this.hasError = false
      this.setPlaying(true)
      this.onActivity()
      if (this.exclusive) {
        this.getEmitter().emit('bc-media:play', { id: this.id })
      }
      this.showBadge()
      this.updateMediaSession()
      this.$emit('play')
    },
    onPause () {
      this.setPlaying(false)
      this.buffering = false
      this.$emit('pause')
    },
    onOtherPlay (payload) {
      if (this.exclusive && payload && payload.id !== this.id && this.currentPlaying) {
        this.pause()
      }
    },
    onEnded () {
      this.setPlaying(false)
      this.$emit('ended')
    },
    onTimeUpdate () {
      if (!this.$refs.video) {
        return
      }
      this.currentTime = this.$refs.video.currentTime
      if (this.captionIndex >= 0) {
        this.onCueChange()
      }
      this.$emit('time-update', { currentTime: this.currentTime, duration: this.duration })
    },
    onMetadata () {
      const video = this.$refs.video
      if (!video) {
        return
      }
      if (Number.isFinite(video.duration) && video.duration > 0) {
        this.duration = video.duration
      }
      if (this.resumeAt !== null && this.duration) {
        this.seek(this.resumeAt)
        this.resumeAt = null
      }
      video.playbackRate = this.playbackRate
    },
    onProgress () {
      // a stalled spinner goes once data arrives while paused
      if (!this.currentPlaying) {
        this.buffering = false
      }
    },
    onError () {
      if (!this.$refs.video || !this.currentSrc) {
        return
      }
      this.mediaError = this.$refs.video.error
      this.hasError = true
      this.buffering = false
      this.setPlaying(false)
      this.$emit('error', { error: this.mediaError, src: this.currentSrc })
    },
    // the badge shows once, the first time the video plays
    showBadge () {
      if (this.overlayMode !== 'badge' || this.badgeShown || !(this.overlay || this.$slots.overlay)) {
        return
      }
      this.badgeShown = true
      this.badgeVisible = true
      this.announcement = this.overlay || ''
      this.badgeTimer = setTimeout(() => {
        this.badgeVisible = false
      }, this.overlayDuration * 1000)
    },
    updateMediaSession () {
      if (!this.mediaSession || !this.currentPlaying) {
        return
      }
      this.ownsMediaSession = setMediaSession({
        title: this.title,
        artwork: this.poster
      }, {
        play: () => this.play(),
        pause: () => this.pause(),
        seekbackward: this.skipBack > 0 ? () => this.skip(-this.skipBack) : null,
        seekforward: this.skipForward > 0 ? () => this.skip(this.skipForward) : null,
        seekto: details => this.seek(details.seekTime)
      })
    }
  }
}
</script>
<style>
.bc-video-player
{
  background: var(--video-player-stage-background);
  color: var(--video-player-text-light);
  isolation: isolate;
  outline: none;
  --bc-video-player-accent: var(--bc-video-player-accent-light);
  --bc-video-player-bar: var(--video-player-bar-light);
  --bc-video-player-muted: var(--video-player-muted-light);
  --bc-video-player-hover: var(--video-player-hover-light);
  --bc-video-player-panel: var(--video-player-panel-light);
}

.bc-app-theme-dark .bc-video-player
{
  color: var(--video-player-text-dark);
  --bc-video-player-accent: var(--bc-video-player-accent-dark);
  --bc-video-player-bar: var(--video-player-bar-dark);
  --bc-video-player-muted: var(--video-player-muted-dark);
  --bc-video-player-hover: var(--video-player-hover-dark);
  --bc-video-player-panel: var(--video-player-panel-dark);
}

/* the player itself focused (for the shortcuts): a ring inside, the corners clip an outer one */
.bc-video-player:focus-visible
{
  box-shadow: inset 0 0 0 3px var(--bc-video-player-accent);
}

.bc-video-player.disabled
{
  opacity: 0.6;
}

.bc-video-player.bc-video-player-fullscreen
{
  width: 100%;
  height: 100%;
}

.bc-video-player.bc-video-player-fullscreen .bc-video-player-stage
{
  height: 100%;
}

/* a query container: narrow players (not narrow screens) leave out some controls */
.bc-video-player .bc-video-player-stage
{
  container-type: inline-size;
}

.bc-video-player .bc-video-player-video
{
  object-fit: contain;
  background: var(--video-player-stage-background);
}

.bc-video-player.bc-video-player-idle .bc-video-player-stage
{
  cursor: none;
}

/* the controls: a floating bar at the bottom, in the theme's colors, hidden while idle */
.bc-video-player .bc-video-player-bar
{
  left: 0.5rem;
  right: 0.5rem;
  bottom: 0.5rem;
  z-index: 3;
  padding: 0 0.5rem 0.25rem;
  border-radius: 0.75rem;
  background: var(--bc-video-player-bar);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  transition: opacity 0.25s, transform 0.25s;
}

.bc-video-player .bc-video-player-top
{
  top: 0;
  left: 0;
  right: 0;
  z-index: 2;
  padding: 0.75rem 1rem 2rem;
  color: rgb(255, 255, 255);
  background: linear-gradient(rgba(0, 0, 0, 0.6), transparent);
  pointer-events: none;
  transition: opacity 0.25s;
}

.bc-video-player .bc-video-player-hidden
{
  opacity: 0;
  pointer-events: none;
}

.bc-video-player .bc-video-player-bar.bc-video-player-hidden
{
  transform: translateY(0.5rem);
}

.bc-video-player .bc-video-player-mark
{
  top: calc(50% - 4px);
  width: 2px;
  height: 8px;
  margin-left: -1px;
  z-index: 1;
  border-radius: 1px;
  pointer-events: none;
  background: var(--bc-video-player-bar);
}

.bc-video-player .bc-video-player-controls
{
  gap: 0.125rem;
  min-width: 0;
}

.bc-video-player .bc-video-player-control
{
  flex-shrink: 0;
  width: 2.25rem;
  height: 2.25rem;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font-size: 1.25rem;
  transition: background-color 0.2s, color 0.2s;
}

.bc-video-player .bc-video-player-control:hover:not(:disabled),
.bc-video-player .bc-video-player-control-pressed
{
  background: var(--bc-video-player-hover);
}

.bc-video-player .bc-video-player-control-pressed
{
  color: var(--bc-video-player-accent);
}

.bc-video-player .bc-video-player-control:disabled
{
  opacity: 0.4;
  cursor: default;
}

.bc-video-player .bc-video-player-time
{
  flex-shrink: 0;
  margin: 0 0.5rem;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.bc-video-player .bc-video-player-chapter
{
  min-width: 0;
  color: var(--bc-video-player-muted);
}

/* the big play button in the middle */
.bc-video-player .bc-video-player-big-play
{
  top: 50%;
  left: 50%;
  z-index: 2;
  width: 4.5rem;
  height: 4.5rem;
  padding: 0;
  border: 0;
  font-size: 2.5rem;
  transform: translate(-50%, -50%);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
  transition: transform 0.2s, filter 0.2s;
}

.bc-video-player .bc-video-player-big-play:hover:not(:disabled)
{
  filter: brightness(1.1);
  transform: translate(-50%, -50%) scale(1.06);
}

.bc-video-player .bc-video-player-spinner
{
  inset: 0;
  z-index: 1;
  color: rgb(255, 255, 255);
  font-size: 3rem;
}

/* captions: white on a dark box in both themes (legible on any picture), above the controls while they show */
.bc-video-player .bc-video-player-captions
{
  left: 5%;
  right: 5%;
  bottom: 1.25rem;
  z-index: 2;
  transition: bottom 0.25s;
}

.bc-video-player .bc-video-player-captions-raised
{
  bottom: 5.5rem;
}

.bc-video-player .bc-video-player-cue
{
  display: inline;
  padding: 0.15em 0.5em;
  border-radius: 0.25rem;
  background: var(--video-player-caption-background);
  color: var(--video-player-caption-text);
  font-size: clamp(0.875rem, 3.2cqw, 1.75rem);
  line-height: 1.5;
  white-space: pre-line;
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}

/* the overlay: a badge in the top left corner, or a gate over everything */
.bc-video-player .bc-video-player-badge
{
  top: 1rem;
  left: 1rem;
  z-index: 2;
  max-width: calc(100% - 2rem);
  padding: 0.5rem 0.75rem;
  border-left: 3px solid var(--bc-video-player-accent);
  border-radius: 0.25rem;
  background: rgba(0, 0, 0, 0.7);
  color: rgb(255, 255, 255);
  font-size: 0.875rem;
}

.bc-video-player .bc-video-player-gate,
.bc-video-player .bc-video-player-error
{
  inset: 0;
  z-index: 4;
  padding: 1.5rem;
  background: rgba(0, 0, 0, 0.78);
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
  color: rgb(255, 255, 255);
}

.bc-video-player .bc-video-player-gate-text
{
  max-width: 32rem;
  font-size: 1.125rem;
}

.bc-video-player .bc-video-player-gate-button
{
  margin-top: 1.25rem;
  padding: 0.625rem 1.5rem;
  border: 0;
}

.bc-video-player .bc-video-player-retry
{
  background: rgb(255, 255, 255);
  color: rgb(0, 0, 0);
}

.bc-video-player .bc-video-player-error-icon
{
  font-size: 2.5rem;
  color: rgb(248, 113, 113);
}

/* the volume and settings panels, above their buttons */
.bc-video-player .bc-video-player-panel
{
  bottom: calc(100% + 0.75rem);
  z-index: 5;
  background: var(--bc-video-player-panel);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
}

.bc-video-player .bc-video-player-volume-panel
{
  left: 0;
  gap: 0.25rem;
  padding: 0.5rem 0.125rem 0.125rem;
  border-radius: 999px;
}

.bc-video-player .bc-video-player-settings
{
  right: 0;
  width: 15rem;
  max-height: 16rem;
  overflow-y: auto;
  padding: 0.375rem;
  border-radius: 0.75rem;
}

.bc-video-player .bc-video-player-settings-group
{
  margin: 0;
  padding: 0;
  border: 0;
  min-width: 0;
}

.bc-video-player .bc-video-player-settings-group + .bc-video-player-settings-group
{
  margin-top: 0.375rem;
  padding-top: 0.375rem;
  border-top: 1px solid var(--bc-video-player-hover);
}

.bc-video-player .bc-video-player-settings-legend
{
  padding: 0.25rem 0.5rem;
  letter-spacing: 0.05em;
  color: var(--bc-video-player-muted);
}

.bc-video-player .bc-video-player-option
{
  position: relative;
  gap: 0.5rem;
  min-height: 2rem;
  padding: 0.25rem 0.5rem;
  border: 0;
  border-radius: 0.5rem;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
}

.bc-video-player .bc-video-player-option:hover
{
  background: var(--bc-video-player-hover);
}

.bc-video-player .bc-video-player-option-selected
{
  color: var(--bc-video-player-accent);
  font-weight: 600;
}

.bc-video-player .bc-video-player-option-label
{
  flex: 1 1 auto;
  min-width: 0;
}

.bc-video-player .bc-video-player-option-time
{
  color: var(--bc-video-player-muted);
  font-variant-numeric: tabular-nums;
}

/* focus rings as box-shadow (colors.css removes outlines); a radio's on its visible label */
.bc-video-player .bc-video-player-control:focus-visible,
.bc-video-player .bc-video-player-big-play:focus-visible,
.bc-video-player .bc-video-player-gate-button:focus-visible,
.bc-video-player button.bc-video-player-option:focus-visible,
.bc-video-player .bc-video-player-option:has(input:focus-visible)
{
  outline: none;
  box-shadow: 0 0 0 2px var(--bc-video-player-accent);
}

/* narrow players: no skip or picture in picture buttons, a shorter bar */
@container (max-width: 480px)
{
  .bc-video-player .bc-video-player-control-skip,
  .bc-video-player .bc-video-player-control-pip,
  .bc-video-player .bc-video-player-chapter
  {
    display: none;
  }

  .bc-video-player .bc-video-player-big-play
  {
    width: 3.5rem;
    height: 3.5rem;
    font-size: 2rem;
  }

  .bc-video-player .bc-video-player-captions-raised
  {
    bottom: 4.75rem;
  }
}

/* the youtube look: dark and white in both themes, full-width controls on a gradient, the red of the danger color */
.bc-video-player.bc-video-player-youtube
{
  color: rgb(255, 255, 255);
  --bc-video-player-bar: transparent;
  --bc-video-player-panel: rgba(28, 28, 28, 0.9);
  --bc-video-player-hover: rgba(255, 255, 255, 0.1);
  --bc-video-player-muted: rgb(170, 170, 170);
}

.bc-video-player.bc-video-player-youtube .bc-video-player-bar
{
  left: 0;
  right: 0;
  bottom: 0;
  padding: 2rem 0.75rem 0.125rem;
  border-radius: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.75));
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}

.bc-video-player.bc-video-player-youtube .bc-video-player-bar.bc-video-player-hidden
{
  transform: none;
}

.bc-video-player.bc-video-player-youtube .bc-video-player-control
{
  width: 2.5rem;
  height: 2.5rem;
  font-size: 1.5rem;
  opacity: 0.9;
}

.bc-video-player.bc-video-player-youtube .bc-video-player-control:hover:not(:disabled),
.bc-video-player.bc-video-player-youtube .bc-video-player-control-pressed
{
  background: transparent;
  opacity: 1;
}

.bc-video-player.bc-video-player-youtube .bc-video-player-control-pressed
{
  color: inherit;
}

/* captions on: a red bar under the CC button */
.bc-video-player.bc-video-player-youtube .bc-video-player-control-pressed[aria-pressed="true"]::after
{
  content: '';
  position: absolute;
  left: 25%;
  right: 25%;
  bottom: 0.375rem;
  height: 3px;
  border-radius: 2px;
  background: var(--bc-video-player-accent);
}

.bc-video-player.bc-video-player-youtube .bc-video-player-control
{
  position: relative;
}

.bc-video-player.bc-video-player-youtube .bc-video-player-time
{
  font-size: 0.8125rem;
}

.bc-video-player.bc-video-player-youtube .bc-video-player-chapter
{
  color: rgb(221, 221, 221);
  font-size: 0.8125rem;
}

.bc-video-player.bc-video-player-youtube .bc-video-player-chapter::before
{
  content: '• ';
}

/* the seeker: grey track, the thumb only while hovered or focused */
.bc-video-player.bc-video-player-youtube .bc-video-player-seeker input[type="range"]::-webkit-slider-runnable-track
{
  background: rgba(255, 255, 255, 0.3);
}

.bc-video-player.bc-video-player-youtube .bc-video-player-seeker input[type="range"]::-moz-range-track
{
  background: rgba(255, 255, 255, 0.3);
}

.bc-video-player.bc-video-player-youtube .bc-video-player-seeker:not(:hover):not(:focus-within) input[type="range"]::-webkit-slider-thumb
{
  opacity: 0;
}

.bc-video-player.bc-video-player-youtube .bc-video-player-seeker:not(:hover):not(:focus-within) input[type="range"]::-moz-range-thumb
{
  opacity: 0;
}

.bc-video-player.bc-video-player-youtube .bc-video-player-mark
{
  background: rgba(0, 0, 0, 0.6);
}

/* the volume slides out beside its button on hover or focus, white on grey */
.bc-video-player.bc-video-player-youtube .bc-video-player-volume-inline-slider
{
  width: 0;
  overflow: hidden;
  transition: width 0.2s;
}

.bc-video-player.bc-video-player-youtube .bc-video-player-volume-inline:hover .bc-video-player-volume-inline-slider,
.bc-video-player.bc-video-player-youtube .bc-video-player-volume-inline:focus-within .bc-video-player-volume-inline-slider
{
  width: 5rem;
}

.bc-video-player.bc-video-player-youtube .bc-video-player-volume-inline .bc-slider input[type="range"]::-webkit-slider-thumb
{
  background: rgb(255, 255, 255);
}

.bc-video-player.bc-video-player-youtube .bc-video-player-volume-inline .bc-slider input[type="range"]::-moz-range-thumb
{
  background: rgb(255, 255, 255);
}

.bc-video-player.bc-video-player-youtube .bc-video-player-volume-inline .bc-slider input[type="range"]::-webkit-slider-runnable-track
{
  background: rgba(255, 255, 255, 0.3);
}

.bc-video-player.bc-video-player-youtube .bc-video-player-volume-inline .bc-slider input[type="range"]::-moz-range-track
{
  background: rgba(255, 255, 255, 0.3);
}

.bc-video-player.bc-video-player-youtube .bc-video-player-volume-inline .bc-slider-rail > div
{
  background: rgb(255, 255, 255);
}

/* the big play button: a dark rounded rectangle, red on hover */
.bc-video-player.bc-video-player-youtube .bc-video-player-big-play
{
  width: 4.25rem;
  height: 3rem;
  border-radius: 0.875rem;
  background: rgba(33, 33, 33, 0.8);
  color: rgb(255, 255, 255);
  font-size: 2.25rem;
  box-shadow: none;
}

.bc-video-player.bc-video-player-youtube .bc-video-player-big-play:hover:not(:disabled)
{
  background: var(--bc-video-player-accent);
  filter: none;
  transform: translate(-50%, -50%);
}

/* the menus: dark, white text */
.bc-video-player.bc-video-player-youtube .bc-video-player-panel
{
  color: rgb(238, 238, 238);
}

.bc-video-player.bc-video-player-youtube .bc-video-player-option-selected
{
  color: rgb(255, 255, 255);
}

.bc-video-player.bc-video-player-youtube .bc-video-player-top
{
  font-size: 1.125rem;
}

.bc-video-player.bc-video-player-youtube .bc-video-player-cue
{
  border-radius: 0;
  background: rgba(8, 8, 8, 0.75);
}

.bc-video-player.bc-video-player-youtube .bc-video-player-captions-raised
{
  bottom: 4rem;
}

.bc-video-player.bc-video-player-youtube .bc-video-player-badge
{
  border-left-color: rgb(255, 255, 255);
}

@media (prefers-reduced-motion: reduce)
{
  .bc-video-player .bc-video-player-bar,
  .bc-video-player .bc-video-player-big-play
  {
    transition: none;
  }
}
</style>
