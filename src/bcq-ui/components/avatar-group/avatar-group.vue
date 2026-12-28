<template>
  <bc-container :class="componentCssClasses" :data-avatar-group-id="id">
    <slot /><bc-avatar :tile="limitTile" :size="limitSize" :elevation="limitElevation" :color="limitColor" :variant="limitVariant" :font-size="limitFontSize" :font-weight="limitFontWeight" :class="[`${baseCss}-limit`, hiddenAvatars > 0 ? null : 'hidden']">{{ limitLabel(hiddenAvatars) }}</bc-avatar>
    <bc-reactive-style>
    .{{ baseCss }}[data-avatar-group-id="{{ id }}"] .bc-avatar
    {
      margin-left: {{ gap }}px;
    }
    </bc-reactive-style>
    <!-- the avatars past the limit (the "+" avatar comes after them) -->
    <bc-reactive-style v-if="limit > 0">
    .{{ baseCss }}[data-avatar-group-id="{{ id }}"] > .bc-avatar:not(.{{ baseCss }}-limit):nth-child(n + {{ limit + 1 }})
    {
      display: none;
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
      id: `bc-avatar-group-${this.uuid()}`,
      // the avatars in the slot, counted after every render (the slot isn't reactive)
      avatarCount: 0,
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
    // the avatars past the limit (limit 0: none) are hidden by a style rule, not by classes on the avatars, which their
    // own re-renders would remove
    hiddenAvatars () {
      return this.limit > 0 ? Math.max(this.avatarCount - this.limit, 0) : 0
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
    this.countAvatars()
  },
  // a changed slot (avatars added or removed) re-renders the group
  updated () {
    this.countAvatars()
  },
  methods: {
    countAvatars () {
      this.avatarCount = this.$el.querySelectorAll(`:scope > .bc-avatar:not(.${this.baseCss}-limit)`).length
    }
  }
}
</script>
