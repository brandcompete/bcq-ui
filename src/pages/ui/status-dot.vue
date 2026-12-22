<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :items="colorItems" :visible-items="colorItems.length" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(config.sizes)" :visible-items="config.sizes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.pulse" label="pulse" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.ring" label="ring" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showLabel" label="show-label" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-4', 'flex', 'flex-wrap', 'justify-content-center', 'status-dot-demo-row']">
          <bc-status-dot
            v-for="status in config.statuses"
            :key="status"
            :status="status"
            :color="config.color[0] === 'status' ? null : config.color[0]"
            :size="config.size[0]"
            :pulse="config.pulse"
            :ring="config.ring"
            :show-label="config.showLabel" />
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.statusDotInContext }}</bc-heading>
        <bc-grid :class="['py-3', 'px-1']">
          <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['mb-3', 'px-2']">
            <p :class="['text-sm', 'mb-2', 'opacity-70']">bc-avatar with status</p>
            <div v-for="person in config.people" :key="person.name" :class="['flex', 'align-items-center', 'mb-2', 'status-dot-demo-person']">
              <bc-avatar size="40px" :src="person.src" :status="person.status" :status-props="{ pulse: person.status === 'online' }" :class="['mr-2']">{{ person.src ? null : person.name[0] }}</bc-avatar>
              <div :class="['flex-1']">
                <div :class="['font-semibold', 'text-sm']">{{ person.name }}</div>
                <bc-status-dot :status="person.status" show-label size="xs" font-size="xs" :class="['opacity-80']" />
              </div>
            </div>
          </bc-grid-col>
          <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['mb-3', 'px-2']">
            <p :class="['text-sm', 'mb-2', 'opacity-70']">statuses of your own: a color and a label</p>
            <div v-for="service in config.services" :key="service.name" :class="['flex', 'align-items-center', 'justify-content-between', 'py-1', 'status-dot-demo-service']">
              <span :class="['text-sm']">{{ service.name }}</span>
              <bc-status-dot :status="service.status" :color="service.color" :label="service.label" :pulse="service.status !== 'operational'" show-label />
            </div>
          </bc-grid-col>
        </bc-grid>
        <!-- the same people in an avatar group, in a row of its own -->
        <bc-container :class="['text-center', 'px-3', 'pb-4']">
          <p :class="['text-sm', 'mb-2', 'opacity-70']">bc-avatar-group</p>
          <bc-avatar-group :limit="4" limit-size="40px">
            <bc-avatar v-for="person in config.people" :key="person.name" size="40px" :src="person.src" :status="person.status">{{ person.src ? null : person.name[0] }}</bc-avatar>
          </bc-avatar-group>
        </bc-container>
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
  name: 'PageBcStatusDot',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null
    }
  },
  computed: {
    // the statuses' own colors, or one UI color for all
    colorItems () {
      return this.mapToDropdownArray(['status', ...this.getUiColors])
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    }
  }
}
</script>
<style>
/* stripes behind the dots: the ring is a gap in the card's color, seen only over something */
.status-dot-demo-row
{
  gap: 32px;
  min-height: 96px;
  align-items: center;
  background: repeating-linear-gradient(45deg, rgba(127, 127, 127, 0.22) 0 6px, transparent 6px 12px);
}

.status-dot-demo-service + .status-dot-demo-service
{
  border-top: 1px solid rgba(127, 127, 127, 0.2);
}
</style>
