<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant (of the actions)" :items="mapToDropdownArray(getUiColorVariants)" :visible-items="mapToDropdownArray(getUiColorVariants).length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.elevation" v-model:value="config.elevation" label="elevation" :items="mapToDropdownArray(getShadows)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col v-for="(label, name) in toggles" :key="name" :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config[name]" :label="label" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-swipeable-list
          :divider="config.divider"
          :hoverable="config.hoverable"
          :elevation="config.elevation[0]"
          :full-swipe="config.fullSwipe"
          :mouse-drag="config.mouseDrag"
          :trackpad-swipe="config.trackpadSwipe"
          :close-on-action="config.closeOnAction"
          :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
          :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
          :swipe-right="swipeRight"
          :swipe-left="swipeLeft"
          @swipe-left="log('@swipe-left', 'bc-swipeable-list', $event)"
          @swipe-right="log('@swipe-right', 'bc-swipeable-list', $event)"
          @action="onAction">
          <bc-swipeable-list-item v-for="message in messages" :key="message.id" :value="message.id" :disabled="message.disabled" :inert="message.inert">
            <bc-list-item-icon>
              <bc-icon :name="message.read ? 'email-open-outline' : message.icon" />
            </bc-list-item-icon>
            <bc-list-item-content>
              <bc-list-item-content-title>{{ message.from }}</bc-list-item-content-title>
              <bc-list-item-content-sub-title>{{ message.subject }}</bc-list-item-content-sub-title>
            </bc-list-item-content>
            <bc-list-item-icon>
              <span :class="['text-xs', 'opacity-70', 'page-bc-swipeable-list-time']">{{ message.time }}</span>
            </bc-list-item-icon>
          </bc-swipeable-list-item>
        </bc-swipeable-list>
        <bc-container :class="['px-2', 'pt-4', 'pb-3']">
          <bc-btn block size="sm" variant="soft" icon-left="restore" :disabled="messages.length === config.messages.length" @click="restore">Restore the messages</bc-btn>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12">
      <flat-card>
        <bc-container :class="['text-center', 'small-caps', 'font-semibold', 'lowercase', 'opacity-50', 'pb-1', 'px-1']">Links, each with its own actions</bc-container>
        <bc-swipeable-list divider @action="onAction">
          <bc-swipeable-list-item value="list" tag="router-link" to="/ui/list" :swipe-left="{ label: 'Favorite', icon: 'star-outline', color: 'discovery' }">
            <bc-list-item-icon>
              <bc-icon name="format-list-text" />
            </bc-list-item-icon>
            <bc-list-item-content>
              <bc-list-item-content-title>List</bc-list-item-content-title>
              <bc-list-item-content-sub-title>Swipe left; a click opens the page</bc-list-item-content-sub-title>
            </bc-list-item-content>
            <bc-list-item-icon>
              <bc-icon name="chevron-right" />
            </bc-list-item-icon>
          </bc-swipeable-list-item>
          <bc-swipeable-list-item value="layout" tag="router-link" to="/content/layout" :swipe-right="[{ icon: 'share-variant-outline', title: 'Share', color: 'info', variant: 'soft' }, { icon: 'link-variant', title: 'Copy the link', color: 'secondary', variant: 'soft' }]">
            <bc-list-item-icon>
              <bc-icon name="page-layout-sidebar-left" />
            </bc-list-item-icon>
            <bc-list-item-content>
              <bc-list-item-content-title>Layout</bc-list-item-content-title>
              <bc-list-item-content-sub-title>Swipe right: icons only; the sidebars stay where they are</bc-list-item-content-sub-title>
            </bc-list-item-content>
            <bc-list-item-icon>
              <bc-icon name="chevron-right" />
            </bc-list-item-icon>
          </bc-swipeable-list-item>
          <bc-list-item>
            <bc-list-item-icon>
              <bc-icon name="gesture-tap" />
            </bc-list-item-icon>
            <bc-list-item-content>
              <bc-list-item-content-title>A plain list item</bc-list-item-content-title>
              <bc-list-item-content-sub-title>Without actions</bc-list-item-content-sub-title>
            </bc-list-item-content>
          </bc-list-item>
        </bc-swipeable-list>
      </flat-card>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

export default {
  name: 'PageBcSwipeableList',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      messages: [],
      toggles: {
        fullSwipe: 'full-swipe',
        mouseDrag: 'mouse-drag',
        trackpadSwipe: 'trackpad-swipe',
        closeOnAction: 'close-on-action',
        divider: 'divider',
        hoverable: 'hoverable'
      }
    }
  },
  computed: {
    swipeLeft () {
      const variant = this.config.variant[0]
      return [
        { name: 'delete', label: 'Delete', icon: 'delete-outline', color: 'danger', variant },
        { name: 'snooze', label: 'Snooze', icon: 'clock-outline', color: 'info', variant }
      ]
    },
    swipeRight () {
      return { name: 'read', label: 'Read', icon: 'email-open-outline', color: 'success', variant: this.config.variant[0] }
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
        this.restore()
      })
    },
    restore () {
      this.messages = this.config.messages.map(message => ({ ...message }))
    },
    onAction ($event) {
      this.log('@action', 'bc-swipeable-list', $event)
      const { value, action } = $event
      const message = this.messages.find(item => item.id === value)
      if (action.name === 'delete') {
        this.messages = this.messages.filter(item => item.id !== value)
      } else if (action.name === 'read') {
        message.read = true
      } else if (action.name === 'snooze') {
        message.time = 'Tomorrow'
      }
    }
  }
}
</script>
<style>
.page-bc-swipeable-list-time
{
  white-space: nowrap;
}
</style>
