<template>
  <bc-container :class="componentCssClasses" :data-avatar-group-id="id">
    <slot /><bc-avatar :tile="limitTile" :size="limitSize" :elevation="limitElevation" :color="limitColor" :variant="limitVariant" :font-size="limitFontSize" :font-weight="limitFontWeight" :class="[`${baseCss}-limit`, hiddenAvatars > 0 ? null : 'hidden']">{{ limitLabel(hiddenAvatars) }}</bc-avatar>
    <bc-reactive-style>
    .{{ baseCss }}[data-avatar-group-id="{{ id }}"] .bc-avatar
    {
      margin-left: {{ gap }}px;
    }
    </bc-reactive-style>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcAvatar from '../avatar/avatar.vue'
import BcContainer from '../container/container.vue'
import BcReactiveStyle from '../reactive-style/reactive-style.vue'

export default {
  name: 'BcAvatarGroup',
  components: {
    BcAvatar,
    BcContainer,
    BcReactiveStyle
  },
  mixins: [
    methods
  ],
  data () {
    return {
      id: this.uuid(),
      hiddenAvatars: 0,
      baseCss: this.componentBaseCss('avatar-group')
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        'select-none'
      ]
    },
    avatarsLength () {
      return this.$el.querySelectorAll('.bc-avatar:not(.bc-avatar-group-limit)').length
    }
  },
  watch: {
    limit () {
      this.setLimit()
    }
  },
  props: {
    gap: {
      type: Number,
      default: -12
    },
    limit: {
      type: Number,
      default: 0
    },
    limitColor: {
      type: String,
      default: 'secondary'
    },
    limitElevation: {
      type: String,
      default: 'md'
    },
    limitFontWeight: {
      type: String,
      default: 'normal'
    },
    limitFontSize: {
      type: String,
      default: 'sm'
    },
    limitLabel: {
      type: Function,
      default (value) {
        return `+${value}`
      }
    },
    limitSize: {
      type: String,
      default: '48px'
    },
    limitTile: {
      type: Boolean,
      default: false
    },
    limitVariant: {
      type: String,
      default: 'outline'
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.setLimit()
    },
    getAvatars () {
      return this.$el.querySelectorAll('.bc-avatar:not(.bc-avatar-group-limit)')
    },
    getLimitAvatar () {
      return this.$el.querySelector('.bc-avatar-group-limit')
    },
    // limit 0: every avatar, no "+" avatar; otherwise the first limit avatars, plus the "+" avatar for the rest
    setLimit () {
      const avatars = this.getAvatars()
      const limitAvatar = this.getLimitAvatar()
      const limit = this.limit > 0 ? this.limit : avatars.length
      const hidden = 'hidden'
      this.hiddenAvatars = Math.max(avatars.length - limit, 0)
      avatars.forEach((avatar, index) => {
        avatar.classList[index < limit ? 'remove' : 'add'](hidden)
      })
      limitAvatar.classList[this.hiddenAvatars > 0 ? 'remove' : 'add'](hidden)
    }
  }
}
</script>
