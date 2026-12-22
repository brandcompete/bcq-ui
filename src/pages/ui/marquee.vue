<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
              <bc-slider v-model:value="config.speed" :label="makeSliderLabel('speed', 'speed')" :min="0" :max="200" :step="5" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.gap" label="gap" :items="mapToDropdownArray(config.gaps)" :visible-items="config.gaps.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.fadeSize" label="fade-size" :items="mapToDropdownArray(config.fadeSizes)" :visible-items="config.fadeSizes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.reverse" label="reverse" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.paused" label="paused" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.pauseOnHover" label="pause-on-hover" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.fade" label="fade" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['py-4']">
          <bc-marquee
            :fade="config.fade"
            :fade-size="config.fadeSize[0]"
            :gap="config.gap[0]"
            :pause-on-hover="config.pauseOnHover"
            :paused="config.paused"
            :reverse="config.reverse"
            :speed="config.speed">
            <bc-chip v-for="item in config.technologies" :key="item" :dismissible="false" variant="soft" color="secondary">{{ item }}</bc-chip>
          </bc-marquee>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.marqueeRows }}</bc-heading>
        <bc-grid :class="['py-3', 'px-1']">
          <bc-grid-col :xl="8" :lg="8" :md="12" :sm="12" :xs="12" :class="['mb-3', 'px-2']">
            <!-- links stay reachable: Tab stops the row and lets it scroll -->
            <nav aria-label="Components" :class="['marquee-demo-rows']">
              <bc-marquee :speed="30">
                <router-link v-for="item in links" :key="item.path" :to="item.path" :class="['marquee-demo-link', 'inline-flex', 'align-items-center', 'text-sm', 'border-round-full']">
                  <bc-icon :name="item.icon" />
                  <span>{{ item.title }}</span>
                </router-link>
              </bc-marquee>
              <bc-marquee :speed="30" reverse>
                <router-link v-for="item in reversedLinks" :key="item.path" :to="item.path" :class="['marquee-demo-link', 'inline-flex', 'align-items-center', 'text-sm', 'border-round-full']">
                  <bc-icon :name="item.icon" />
                  <span>{{ item.title }}</span>
                </router-link>
              </bc-marquee>
            </nav>
          </bc-grid-col>
          <bc-grid-col :xl="4" :lg="4" :md="12" :sm="12" :xs="12" :class="['mb-3', 'px-2']">
            <bc-marquee vertical :speed="20" gap="0.5rem" :class="['marquee-demo-vertical']">
              <bc-card v-for="item in config.quotes" :key="item.name" elevation="none" :border-width="1">
                <bc-card-text :padding="['p-3']">
                  <p :class="['text-sm', 'mb-1']">“{{ item.text }}”</p>
                  <p :class="['text-xs', 'opacity-70']">{{ item.name }}</p>
                </bc-card-text>
              </bc-card>
            </bc-marquee>
          </bc-grid-col>
        </bc-grid>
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
  name: 'PageBcMarquee',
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
    // the ui pages, from the route metadata only
    links () {
      return this.$router.options.routes
        .filter(route => route.render && route.category === 'ui' && route.meta)
        .slice(0, 16)
        .map(route => ({
          path: `${route.path}/`,
          icon: route.icon,
          title: this.removeForVue(route.meta.pageTitle)
        }))
    },
    reversedLinks () {
      return this.links.slice().reverse()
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
.marquee-demo-rows
{
  display: grid;
  gap: 12px;
}

.marquee-demo-link
{
  gap: 0.5rem;
  padding: 0.4rem 0.9rem;
  border: 1px solid rgba(127, 127, 127, 0.25);
  color: inherit;
  text-decoration: none;
  white-space: nowrap;
}

.marquee-demo-link:focus-visible
{
  box-shadow: 0 0 0 2px currentColor;
}

.marquee-demo-vertical
{
  height: 240px;
}
</style>
