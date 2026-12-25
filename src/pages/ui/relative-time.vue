<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.language" v-model:value="config.locale" label="locale" :items="mapToDropdownArray(config.locales)" :visible-items="config.locales.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.formatStyle" label="format-style" :items="mapToDropdownArray(config.formatStyles)" :visible-items="config.formatStyles.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.numeric" label="numeric" :items="mapToDropdownArray(config.numerics)" :visible-items="config.numerics.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.history" v-model:value="config.minUnit" label="min-unit" :items="mapToDropdownArray(config.units)" :visible-items="config.units.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.history" v-model:value="config.maxUnit" label="max-unit" :items="mapToDropdownArray(config.units)" :visible-items="config.units.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['align-content-end', 'text-left']">
              <bc-checkbox v-model:checked="config.absolute" label="absolute-after-days: 30" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.justNowOff" label="just-now: 0" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['relative-time-demo-list', 'p-3']">
          <template v-for="item in samples" :key="item.label">
            <span :class="['text-sm', 'opacity-70', 'text-right']">{{ item.label }}</span>
            <bc-relative-time
              :value="item.value"
              :locale="currentLocale"
              :format-style="config.formatStyle[0]"
              :numeric="config.numeric[0]"
              :min-unit="config.minUnit[0]"
              :max-unit="config.maxUnit[0]"
              :just-now="config.justNowOff ? 0 : 45"
              :absolute-after-days="config.absolute ? 30 : undefined"
              :class="['font-medium']" />
          </template>
        </bc-container>
        <p :class="['text-center', 'text-xs', 'opacity-60', 'pb-2']">{{ getLang.relativeTimeHint }}</p>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.relativeTimeFeed }}</bc-heading>
        <bc-container :class="['p-3']">
          <div :class="['flex', 'align-items-end', 'mb-3']">
            <bc-text-field v-model:value="message" label="Message" :class="['flex-grow-1']" @keydown.enter="post" />
            <bc-btn :class="['ml-2', 'mb-1']" @click="post">Post</bc-btn>
          </div>
          <ul :class="['relative-time-demo-feed']">
            <li v-for="item in feed" :key="item.id" :class="['flex', 'align-items-center', 'py-2']">
              <bc-avatar size="32px" font-size="sm" variant="soft" :class="['mr-2', 'flex-shrink-0']">{{ item.author[0] }}</bc-avatar>
              <span :class="['flex-grow-1']"><strong>{{ item.author }}</strong> {{ item.text }}</span>
              <bc-relative-time :value="item.time" :class="['text-sm', 'opacity-70', 'ml-2', 'white-space-nowrap']" />
            </li>
          </ul>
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

const MINUTE = 60000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

export default {
  name: 'PageBcRelativeTime',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    const start = Date.now()
    return {
      config: null,
      // the samples count from the page's loading, so they age while you look
      start,
      message: '',
      feedCount: 3,
      feed: [
        { id: 3, author: 'Ada', text: 'merged the pull request', time: start - 4 * MINUTE },
        { id: 2, author: 'Linus', text: 'commented on the issue', time: start - 3 * HOUR },
        { id: 1, author: 'Grace', text: 'opened the issue', time: start - 2 * DAY }
      ]
    }
  },
  computed: {
    currentLocale () {
      const locale = this.config.locale[0]
      return locale === 'browser' ? undefined : locale
    },
    samples () {
      const start = this.start
      const today = new Date(start)
      const iso = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
      return [
        { label: 'Loading this page', value: start },
        { label: '5 minutes earlier', value: start - 5 * MINUTE },
        { label: '3 hours earlier', value: start - 3 * HOUR },
        { label: 'Yesterday, same time', value: start - DAY },
        { label: '4 days earlier', value: start - 4 * DAY },
        { label: '17 days earlier', value: start - 17 * DAY },
        { label: '100 days earlier', value: start - 100 * DAY },
        { label: '2 years earlier', value: start - 730 * DAY },
        { label: 'In 2 hours', value: start + 2 * HOUR },
        { label: 'In 9 days', value: start + 9 * DAY },
        { label: 'A date: today', value: iso(today) },
        { label: 'A date: tomorrow', value: iso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)) }
      ]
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
    },
    post () {
      const text = this.message.trim() || 'said hello'
      this.feedCount++
      this.feed.unshift({ id: this.feedCount, author: 'You', text, time: Date.now() })
      this.message = ''
    }
  }
}
</script>
<style>
.relative-time-demo-list
{
  display: grid;
  /* two halves meeting in the middle: the labels right-aligned, the values left-aligned */
  grid-template-columns: 1fr 1fr;
  gap: 10px 24px;
  align-items: baseline;
  max-width: 560px;
  margin: 0 auto;
}

.relative-time-demo-feed
{
  list-style: none;
  margin: 0;
  padding: 0;
}

.relative-time-demo-feed li + li
{
  border-top: 1px solid rgba(127, 127, 127, 0.2);
}
</style>
