<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar :margin="[]" :divider="false">
          <bc-grid>
            <bc-grid-col :span="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.locale" label="locale" v-model:value="locale" :items="mapToDropdownArray(getLocales)" :visible-items="mapToDropdownArray(getLocales).length" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid :class="['p-2']">
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-text-field v-model:value="dateText" :label="`A date, as ${format}`" :hint="`parseDate(text, '${format}')`" />
            <bc-text-field v-model:value="timeText" label="A time, e.g. 9.30 pm or 2130" hint="parseTime(text)" :class="['mt-3']" />
          </bc-grid-col>
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <table :class="['date-and-time-helpers-results', 'w-full', 'text-sm']">
              <tbody>
                <tr v-for="row in rows" :key="row.call">
                  <th scope="row" :class="['text-left', 'font-normal', 'opacity-70', 'py-1', 'pr-2']"><code>{{ row.call }}</code></th>
                  <td :class="['py-1', 'font-semibold']"><code>{{ JSON.stringify(row.value) }}</code></td>
                </tr>
              </tbody>
            </table>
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
import { addDays, daysBetween, formatDate, formatTime, isoWeek, localeFormat, parseDate, parseTime, toIso } from '../../bcq-ui/utils/dates.js'

export default {
  name: 'PageBcDateAndTimeHelpers',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      locale: ['en-US'],
      dateText: '',
      timeText: '9.30 pm',
      today: toIso(new Date())
    }
  },
  watch: {
    // the typed date follows the locale's format
    format (value) {
      this.dateText = formatDate(this.parsedDate || this.today, value)
    }
  },
  computed: {
    currentLocale () {
      return this.locale[0]
    },
    format () {
      return localeFormat(this.currentLocale)
    },
    parsedDate () {
      return parseDate(this.dateText, this.format)
    },
    parsedTime () {
      return parseTime(this.timeText, { locale: this.currentLocale })
    },
    rows () {
      const date = this.parsedDate
      const time = this.parsedTime
      return [
        { call: `localeFormat('${this.currentLocale}')`, value: this.format },
        { call: 'parseDate(text, format)', value: date },
        { call: 'formatDate(date, \'d.M.yy\')', value: date && formatDate(date, 'd.M.yy') },
        { call: `formatDate(date, 'd MMMM yyyy', '${this.currentLocale}')`, value: date && formatDate(date, 'd MMMM yyyy', this.currentLocale) },
        { call: 'addDays(date, 30)', value: date && addDays(date, 30) },
        { call: 'daysBetween(today, date)', value: date && daysBetween(this.today, date) },
        { call: 'isoWeek(date)', value: date && isoWeek(date) },
        { call: 'parseTime(text)', value: time },
        { call: `formatTime(time, { locale: '${this.currentLocale}' })`, value: time && formatTime(time, { locale: this.currentLocale }) },
        { call: 'formatTime(time, { hour12: false })', value: time && formatTime(time, { hour12: false }) }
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
        this.dateText = formatDate(this.today, this.format)
      })
    }
  }
}
</script>
<style>
.date-and-time-helpers-results
{
  border-collapse: collapse;
}

.date-and-time-helpers-results tr + tr
{
  border-top: 1px solid var(--bc-divider-color, rgba(127, 127, 127, 0.2));
}
</style>
