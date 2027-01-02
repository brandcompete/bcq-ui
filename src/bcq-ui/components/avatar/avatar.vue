<template>
  <bc-container :display="block ? 'block' : 'inline-block'" v-aspect-ratio="1/1" :style="style" :class="componentCssClasses">
    <bc-lazy-image v-if="src" :src="src" :width="size" :height="size" />
    <bc-icon v-if="icon" :provider="iconProvider" :name="icon" :style="iconStyle" />
    <slot v-else />
    <!-- with a status: the dot in the corner (the root then doesn't clip, its image does) -->
    <bc-status-dot v-if="status" ring :status="status" :size="statusSize" v-bind="statusProps" :class="[`${baseCss}-status`]" />
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'
import BcLazyImage from '../lazy-image/lazy-image.vue'
import BcStatusDot from '../status-dot/status-dot.vue'
import AspectRatio from '../../directives/aspect-ratio.js'

export default {
  name: 'BcAvatar',
  components: {
    BcContainer,
    BcIcon,
    BcLazyImage,
    BcStatusDot
  },
  directives: {
    aspectRatio: AspectRatio
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('avatar')
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.makeUiColorVariant(this.color, this.variant),
        this.makeFontSize(this.fontSize),
        this.makeFontWeight(this.fontWeight),
        this.makeElevation(this.elevation),
        this.tile ? null : 'border-round-full',
        this.block ? null : ['align-middle'],
        this.status ? [`${this.baseCss}-with-status`, 'relative'] : 'overflow-hidden',
        'select-none',
        'text-center'
      ]
    },
    style () {
      const size = this.size
      const borderWidth = this.borderWidth
      const src = this.src
      return {
        width: size,
        lineHeight: size,
        outlineOffset: `-${borderWidth}px`,
        // background: src ? `url("${src}") no-repeat center/cover` : null,
        outlineWidth: `${borderWidth}px`,
        '--bc-avatar-size': size
      }
    },
    // a quarter of the avatar, at least 8px
    statusSize () {
      return `max(8px, calc(${this.size} * 0.25))`
    },
    iconStyle () {
      const lineHeight = this.size
      return {
        lineHeight,
        fontSize: 'inherit',
        verticalAlign: 'unset',
        height: lineHeight
      }
    }
  },
  props: {
    block: {
      type: Boolean,
      default: false
    },
    borderWidth: {
      type: Number,
      default: 2
    },
    color: {
      type: String,
      default: 'secondary'
    },
    elevation: {
      type: String,
      default: 'md'
    },
    fontSize: {
      type: String,
      default: 'md'
    },
    fontWeight: {
      type: String,
      default: 'semibold'
    },
    icon: {
      type: String
    },
    iconProvider: {
      type: String
    },
    size: {
      type: String,
      default: '48px'
    },
    src: {
      type: String
    },
    // a status dot in the corner: online, away, busy, offline or a name of your own (see bc-status-dot)
    status: {
      type: String
    },
    // more props for the status dot, e.g. { pulse: true, label: 'Available' }
    statusProps: {
      type: Object,
      default () {
        return {}
      }
    },
    tile: {
      type: Boolean,
      default: false
    },
    variant: {
      type: String,
      default: 'outline'
    }
  }
}
</script>
<style>
/* the image's loading and error icons fit into small avatars */
.bc-avatar > .bc-lazy-image .bc-icon
{
  font-size: min(1.875rem, calc(var(--bc-avatar-size) * .6)) !important;
  line-height: 1;
}

/* with a status the root doesn't clip (the dot sits on its edge): the image is rounded itself */
.bc-avatar-with-status > .bc-lazy-image
{
  border-radius: inherit;
  overflow: hidden;
}

/* the dot's center on the circle, at the bottom right (cos 45° from the center: 14.6% in) */
.bc-avatar .bc-avatar-status
{
  position: absolute;
  right: 14.6%;
  bottom: 14.6%;
  transform: translate(50%, 50%);
}

/* in a group the next avatar overlaps this one: the dot stays above it */
.bc-avatar-group .bc-avatar-status
{
  z-index: 1;
}

/* a square avatar: the dot on its corner */
.bc-avatar:not(.border-round-full) .bc-avatar-status
{
  right: 2px;
  bottom: 2px;
}
</style>
