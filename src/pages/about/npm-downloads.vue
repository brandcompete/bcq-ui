<template>
  <bc-grid v-if="config" :class="['page-bc-npm-downloads']">
    <bc-grid-col :xl="12" :lg="12" :md="12" :sm="12" :xs="12">
      <flat-card :margin="['mb-4']">
        <toolbar :title="false" :divider="false" :margin="[]">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12">
              <bc-date-picker v-model:value="range" range :label="getLang.npmDownloads.range" :min="earliest" :max="yesterday" :presets="presets" :months="2" v-model:month="calendarMonth" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.groupBy" v-model:value="grouping" :label="getLang.npmDownloads.groupBy" :items="groupingItems" :visible-items="groupingItems.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.chartLine" v-model:value="chartType" :label="getLang.npmDownloads.chartType" :items="mapToDropdownArray(config.chartTypes)" :visible-items="config.chartTypes.length" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col v-if="failed" :xl="12" :lg="12" :md="12" :sm="12" :xs="12">
      <bc-alert color="danger" :class="['mb-4']">{{ getLang.npmDownloads.failed }}</bc-alert>
    </bc-grid-col>
    <bc-grid-col v-else :xl="12" :lg="12" :md="12" :sm="12" :xs="12" :class="['relative']">
      <bc-loading-overlay :visible="loading" contained :message="getLang.npmDownloads.loading" />
      <!-- all packages: totals, one chart with a series per package, their shares -->
      <section v-if="stats" :aria-labelledby="`${baseCss}-overview`">
        <h2 :id="`${baseCss}-overview`" :class="['text-2xl', 'font-semibold', 'mb-2']">{{ getLang.npmDownloads.overview }}</h2>
        <bc-auto-grid :max-columns="3" :class="['mb-3']">
          <bc-kpi v-for="item in stats" :key="item.key" :label="item.title" :label-icon="$icons.npm" :value="item.missing ? '–' : item.total" :decimals="0" :trend="item.trend" :comparison-label="comparisonLabel" :color="item.color" variant="soft" roundness="lg" elevation="none" />
        </bc-auto-grid>
        <bc-grid :gutter="2" :class="[`${baseCss}-charts`, 'mb-5']">
          <bc-grid-col :xl="8" :lg="8" :md="12" :sm="12" :xs="12">
            <flat-card :title="getLang.npmDownloads.overviewChart" :margin="[]">
              <bc-chart :type="chartType[0]" :items="overviewItems" :series="overviewSeries" :category-title="groupingLabel" :show-points="buckets.length <= 45" :labels="{ chart: getLang.npmDownloads.overviewChart }" height="300px" toggle-legend />
            </flat-card>
          </bc-grid-col>
          <bc-grid-col :xl="4" :lg="4" :md="12" :sm="12" :xs="12">
            <flat-card :title="getLang.npmDownloads.share" :margin="[]">
              <bc-chart type="pie" :items="shareItems" :inner-radius="0.55" :labels="{ chart: getLang.npmDownloads.share }" height="300px" show-values />
            </flat-card>
          </bc-grid-col>
        </bc-grid>
        <!-- one section per package -->
        <section v-for="item in stats" :key="item.key" :aria-labelledby="`${baseCss}-${item.key}`" :class="['mb-5']">
          <bc-table-layout y-align="middle" :class="['mb-2']">
            <bc-table-layout-row>
              <bc-table-layout-cell :class="['w-full']">
                <h2 :id="`${baseCss}-${item.key}`" :class="['text-2xl', 'font-semibold', 'mb-0']">{{ item.title }}</h2>
                <p :class="['text-sm', 'opacity-70', 'mb-0']"><code>{{ item.name }}</code> · {{ item.description }}</p>
              </bc-table-layout-cell>
              <bc-table-layout-cell>
                <bc-btn tag="a" :href="`https://www.npmjs.com/package/${item.name}`" target="_blank" rel="noopener" variant="outline" size="sm" :icon-left="$icons.npm">{{ getLang.npmDownloads.openOnNpm }}</bc-btn>
              </bc-table-layout-cell>
            </bc-table-layout-row>
          </bc-table-layout>
          <p v-if="item.npx" :class="['text-sm', 'opacity-70', 'mb-2']"><bc-icon :name="$icons.info" :size="1.2" :class="['mr-1']" />{{ getLang.npmDownloads.npxNote }}</p>
          <bc-alert v-if="item.missing" color="info" :class="['mb-0']">{{ getLang.npmDownloads.noData }}</bc-alert>
          <template v-else>
            <bc-auto-grid :max-columns="3" :class="['mb-3']">
              <bc-kpi :label="getLang.npmDownloads.total" :value="item.total" :decimals="0" :trend="item.trend" :comparison-label="comparisonLabel" :color="item.color" variant="soft" roundness="lg" elevation="none" />
              <bc-kpi :label="getLang.npmDownloads.average" :value="item.average" :decimals="1" :color="item.color" variant="soft" roundness="lg" elevation="none" />
              <bc-kpi :label="item.best ? getLang.npmDownloads.best(formatDay(item.best.day)) : getLang.npmDownloads.bestNone" :value="item.best ? item.best.downloads : 0" :decimals="0" :color="item.color" variant="soft" roundness="lg" elevation="none" />
            </bc-auto-grid>
            <bc-grid :gutter="2" :class="[`${baseCss}-charts`]">
              <bc-grid-col :xl="8" :lg="8" :md="12" :sm="12" :xs="12">
                <flat-card :title="item.title" :margin="[]">
                  <bc-chart :type="chartType[0]" :items="item.items" :colors="[item.color]" :category-title="groupingLabel" :show-points="buckets.length <= 45" :labels="{ chart: item.title }" height="260px" />
                </flat-card>
              </bc-grid-col>
              <bc-grid-col :xl="4" :lg="4" :md="12" :sm="12" :xs="12">
                <flat-card :title="getLang.npmDownloads.weekdays" :margin="[]">
                  <bc-chart type="bar" :items="item.weekdays" :colors="[item.color]" :labels="{ chart: `${item.title}: ${getLang.npmDownloads.weekdays}` }" :format="formatAverage" height="260px" />
                </flat-card>
              </bc-grid-col>
            </bc-grid>
          </template>
        </section>
        <p :class="['text-sm', 'opacity-70', 'mb-4']">{{ getLang.npmDownloads.source }}</p>
      </section>
    </bc-grid-col>
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

const API = 'https://api.npmjs.org/downloads/range'
// npm serves at most 18 months per request; longer ranges are loaded in parts of a year
const CHUNK_DAYS = 365
const DAY = 24 * 60 * 60 * 1000

// npm counts by UTC day, so all dates here are UTC ISO days ('2026-12-24')
const toIso = date => date.toISOString().slice(0, 10)
const addDays = (iso, days) => toIso(new Date(Date.parse(`${iso}T00:00:00Z`) + days * DAY))
const daysBetween = (from, to) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY) + 1

export default {
  name: 'PageBcNpmDownloads',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    const yesterday = addDays(toIso(new Date()), -1)
    return {
      config: null,
      baseCss: 'page-bc-npm-downloads',
      yesterday,
      range: [],
      // the first of the two months in the calendar: the one before yesterday's month, so the latest days are on the right
      calendarMonth: addDays(`${yesterday.slice(0, 7)}-01`, -1).slice(0, 7),
      grouping: ['auto'],
      chartType: ['area'],
      // per package name: { days: [{ day, downloads }] } of the range and the period before it, or { missing: true }
      downloads: {},
      loading: false,
      failed: false,
      // a newer request wins over one still loading
      request: 0,
      // the site's robots tag, set to noindex while this page is shown
      robots: null,
      robotsContent: null
    }
  },
  watch: {
    range () {
      this.load()
    }
  },
  computed: {
    earliest () {
      return this.config.packages.map(item => item.since).sort()[0]
    },
    start () {
      return this.range[0]
    },
    end () {
      return this.range[1] || this.range[0]
    },
    length () {
      return this.start ? daysBetween(this.start, this.end) : 0
    },
    previousStart () {
      return addDays(this.start, -this.length)
    },
    presets () {
      const labels = this.getLang.npmDownloads.presets
      const yesterday = this.yesterday
      // ranges reaching back before the first package start with it (the picker disables presets before its min)
      const from = start => start < this.earliest ? this.earliest : start
      const last = days => [from(addDays(yesterday, 1 - days)), yesterday]
      return [
        { label: labels.week, value: last(7) },
        { label: labels.month, value: last(30) },
        { label: labels.quarter, value: last(90) },
        { label: labels.year, value: last(365) },
        { label: labels.thisYear, value: [from(`${yesterday.slice(0, 4)}-01-01`), yesterday] },
        { label: labels.all, value: [this.earliest, yesterday] }
      ]
    },
    groupingItems () {
      return this.config.groupings.map(value => ({ value, label: this.getLang.npmDownloads.groupings[value] }))
    },
    // automatic: days up to six weeks, weeks up to nine months, months beyond, so a chart never gets too many points
    currentGrouping () {
      const grouping = this.grouping[0]
      if (grouping !== 'auto') {
        return grouping
      }
      return this.length <= 45 ? 'day' : this.length <= 270 ? 'week' : 'month'
    },
    groupingLabel () {
      return this.getLang.npmDownloads.groupings[this.currentGrouping]
    },
    // the days of the range, each with the key and label of its group (the day, the week's monday or the month)
    buckets () {
      if (!this.start) {
        return []
      }
      const grouping = this.currentGrouping
      const buckets = []
      Array.from({ length: this.length }, (value, index) => addDays(this.start, index)).forEach(day => {
        const date = new Date(`${day}T00:00:00Z`)
        const key = grouping === 'month' ? day.slice(0, 7) : grouping === 'week' ? addDays(day, -((date.getUTCDay() + 6) % 7)) : day
        const last = buckets[buckets.length - 1]
        if (last && last.key === key) {
          last.days.push(day)
        } else {
          buckets.push({ key, days: [day], label: grouping === 'month' ? this.formatMonth(day) : this.formatDay(key) })
        }
      })
      return buckets
    },
    comparisonLabel () {
      return this.getLang.npmDownloads.comparison(this.length)
    },
    stats () {
      if (!this.start || !Object.keys(this.downloads).length) {
        return null
      }
      return this.config.packages.map(item => {
        const data = this.downloads[item.name] || { missing: true }
        if (data.missing) {
          return { ...item, missing: true, total: 0, items: [], weekdays: [] }
        }
        const counts = {}
        data.days.forEach(entry => {
          counts[entry.day] = entry.downloads
        })
        const inRange = this.buckets.flatMap(bucket => bucket.days)
        const total = inRange.reduce((sum, day) => sum + (counts[day] || 0), 0)
        const previous = Array.from({ length: this.length }, (value, index) => addDays(this.previousStart, index)).reduce((sum, day) => sum + (counts[day] || 0), 0)
        const best = inRange.reduce((top, day) => (counts[day] || 0) > (top ? top.downloads : 0) ? { day, downloads: counts[day] } : top, null)
        // monday first; the average over the weekdays the range holds
        const weekdays = this.getLang.npmDownloads.weekdayNames.map(label => ({ label, sum: 0, count: 0 }))
        inRange.forEach(day => {
          const weekday = weekdays[(new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7]
          weekday.sum += counts[day] || 0
          weekday.count++
        })
        return {
          ...item,
          counts,
          total,
          average: total / this.length,
          best,
          // a change only against a period the package already existed in
          trend: previous > 0 && this.previousStart >= item.since ? Math.round((total - previous) / previous * 1000) / 10 : undefined,
          items: this.buckets.map(bucket => ({ label: bucket.label, value: bucket.days.reduce((sum, day) => sum + (counts[day] || 0), 0) })),
          weekdays: weekdays.map(weekday => ({ label: weekday.label, value: weekday.count ? Math.round(weekday.sum / weekday.count * 10) / 10 : null }))
        }
      })
    },
    overviewSeries () {
      return this.stats.filter(item => !item.missing).map(item => ({ key: item.key, label: item.title, color: item.color }))
    },
    overviewItems () {
      return this.buckets.map((bucket, index) => {
        const item = { label: bucket.label }
        this.stats.filter(stat => !stat.missing).forEach(stat => {
          item[stat.key] = stat.items[index].value
        })
        return item
      })
    },
    shareItems () {
      return this.stats.filter(item => item.total > 0).map(item => ({ label: item.title, value: item.total, color: item.color }))
    }
  },
  mounted () {
    this.init()
  },
  beforeUnmount () {
    if (this.robots) {
      this.robots.content = this.robotsContent
    }
  },
  methods: {
    init () {
      // private page: kept out of search engines (it isn't linked or in the sitemap either)
      this.robots = document.querySelector('meta[name="robots"]')
      if (this.robots) {
        this.robotsContent = this.robots.content
        this.robots.content = 'noindex, nofollow'
      }
      this.getPageMeta().then(data => {
        this.config = data.config
        this.range = [addDays(this.yesterday, 1 - (data.config.defaultDays || 30)), this.yesterday]
      })
    },
    // the range and the period of the same length before it, per package, in parts npm accepts
    load () {
      if (!this.start) {
        return
      }
      const request = ++this.request
      const from = this.previousStart
      const to = this.end
      const chunks = []
      for (let chunkStart = from; chunkStart <= to; chunkStart = addDays(chunkStart, CHUNK_DAYS)) {
        const chunkEnd = addDays(chunkStart, CHUNK_DAYS - 1)
        chunks.push([chunkStart, chunkEnd < to ? chunkEnd : to])
      }
      this.loading = true
      this.failed = false
      Promise.all(this.config.packages.map(item => this.loadPackage(item.name, chunks))).then(results => {
        if (request !== this.request) {
          return
        }
        const downloads = {}
        this.config.packages.forEach((item, index) => {
          downloads[item.name] = results[index]
        })
        this.downloads = downloads
      }).catch(() => {
        if (request === this.request) {
          this.failed = true
        }
      }).then(() => {
        if (request === this.request) {
          this.loading = false
        }
      })
    },
    // npm answers 404 ("package ... not found") for a package without counts yet, e.g. in its first days
    loadPackage (name, chunks) {
      return Promise.all(chunks.map(([from, to]) => this.$http(`${API}/${from}:${to}/${name}`).then(response => response.data.downloads || []).catch(error => {
        if (error.response && error.response.status === 404) {
          return null
        }
        throw error
      }))).then(parts => parts.every(part => part === null) ? { missing: true } : { days: parts.flatMap(part => part || []) })
    },
    formatDay (iso) {
      return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
    },
    formatMonth (iso) {
      return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
    },
    formatAverage (value) {
      return value === null || value === undefined ? '' : value.toLocaleString('en-US', { maximumFractionDigits: 1 })
    }
  }
}
</script>
<style>
/* the key figures of a row equally tall (the grid stretches the cards), their colored part too, with or without a trend line */
.page-bc-npm-downloads .bc-kpi > .bc-card-text,
.page-bc-npm-downloads .bc-kpi > .bc-card-text > .bc-container
{
  height: 100%;
}

/* the chart cards of a row equally tall too (a pie's legend is longer than a line chart's) */
.page-bc-npm-downloads .page-bc-npm-downloads-charts .flat-card
{
  height: 100%;
}
</style>
