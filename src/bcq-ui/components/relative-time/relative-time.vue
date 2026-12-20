<template>
  <time :datetime="datetime" :title="tooltip && date ? absoluteText : null" :class="componentCssClasses">
    <slot :text="text" :date="date" :absolute="absoluteText">{{ text }}</slot>
  </time>
</template>
<script>
import methods from '../../mixins/methods'
import { formatRelative, isDateOnly, refreshDelay, selectUnit, subscribe, toDateValue, unsubscribe } from './relative.js'

const DATE_KEYS = ['dateStyle', 'weekday', 'era', 'year', 'month', 'day']

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcRelativeTime',
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('relative-time'),
      // the current time, moved on by the shared timer (not with a now prop)
      currentNow: Date.now()
    }
  },
  watch: {
    // a new value or unit may need a faster refresh
    unit () {
      this.schedule()
    },
    shouldRefresh (value) {
      if (value) {
        this.currentNow = Date.now()
        this.schedule()
        subscribe(this.subscriber)
      } else {
        unsubscribe(this.subscriber)
      }
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss
      ]
    },
    date () {
      return toDateValue(this.value)
    },
    nowDate () {
      return this.now !== undefined && this.now !== null ? toDateValue(this.now) : new Date(this.currentNow)
    },
    shouldRefresh () {
      return this.refresh && (this.now === undefined || this.now === null)
    },
    dateOnly () {
      return isDateOnly(this.value)
    },
    // the absolute text and the tooltip; a date without a time drops the format's time parts
    absoluteText () {
      if (!this.date) {
        return ''
      }
      let options = { ...this.dateFormat }
      if (this.dateOnly) {
        options = Object.fromEntries(Object.entries(options).filter(([key]) => DATE_KEYS.includes(key)))
        if (!Object.keys(options).length) {
          options = { dateStyle: 'medium' }
        }
      }
      return new Intl.DateTimeFormat(this.locale, options).format(this.date)
    },
    isAbsolute () {
      return this.date && this.absoluteAfterDays !== undefined && this.absoluteAfterDays !== null &&
        Math.abs(this.date - this.nowDate) >= this.absoluteAfterDays * 86400000
    },
    // a value without a time counts in days at least ("today", not "5 hours ago")
    currentMinUnit () {
      if (!this.dateOnly) {
        return this.minUnit
      }
      const units = ['second', 'minute', 'hour', 'day', 'week', 'month', 'year']
      return units.indexOf(this.minUnit) > units.indexOf('day') ? this.minUnit : 'day'
    },
    unitOptions () {
      return {
        minUnit: this.currentMinUnit,
        maxUnit: this.maxUnit,
        justNow: this.justNow
      }
    },
    unit () {
      return this.date ? selectUnit(this.date, this.nowDate, this.unitOptions).unit : null
    },
    text () {
      if (!this.date) {
        return ''
      }
      if (this.isAbsolute) {
        return this.absoluteText
      }
      return formatRelative(this.date, this.nowDate, {
        locale: this.locale,
        numeric: this.numeric,
        formatStyle: this.formatStyle,
        ...this.unitOptions
      })
    },
    datetime () {
      if (!this.date) {
        return null
      }
      return this.dateOnly ? this.value : this.date.toISOString()
    }
  },
  props: {
    // from this many days away on, the date itself (date-format) instead of the relative text
    absoluteAfterDays: {
      type: Number
    },
    // Intl.DateTimeFormat options of the tooltip and the absolute text
    dateFormat: {
      type: Object,
      default () {
        return { dateStyle: 'medium', timeStyle: 'short' }
      }
    },
    // long ("3 minutes ago"), short ("3 min. ago") or narrow ("3m ago")
    formatStyle: {
      type: String,
      default: 'long'
    },
    // seconds shown as "now"
    justNow: {
      type: Number,
      default: 45
    },
    locale: {
      type: String
    },
    maxUnit: {
      type: String,
      default: 'year'
    },
    minUnit: {
      type: String,
      default: 'second'
    },
    // the time to count from; none: the current time, kept up to date
    now: {
      type: [String, Number, Date]
    },
    // auto ("yesterday", "next week") or always ("1 day ago", "in 1 week")
    numeric: {
      type: String,
      default: 'auto'
    },
    refresh: {
      type: Boolean,
      default: true
    },
    tooltip: {
      type: Boolean,
      default: true
    },
    value: {
      type: [String, Number, Date],
      required: true
    }
  },
  created () {
    // not reactive: the shared timer's handle on this instance
    this.subscriber = {
      due: 0,
      update: () => {
        this.currentNow = Date.now()
        this.schedule()
      }
    }
  },
  mounted () {
    if (this.shouldRefresh) {
      this.currentNow = Date.now()
      this.schedule()
      subscribe(this.subscriber)
    }
  },
  beforeUnmount () {
    unsubscribe(this.subscriber)
  },
  methods: {
    schedule () {
      this.subscriber.due = Date.now() + refreshDelay(this.unit)
    }
  }
}
</script>
