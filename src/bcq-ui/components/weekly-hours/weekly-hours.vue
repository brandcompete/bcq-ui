<template>
  <div
    role="group"
    :aria-labelledby="label ? `${id}-label` : null"
    :aria-describedby="shownHint ? `${id}-hint` : null"
    :class="componentCssClasses"
    :inert="inert"
    @focusout="onFocusOut">
    <bc-text-field-label v-if="label" :id="`${id}-label`" :text="label" :class="[`${baseCss}-title`, 'mb-1', 'text-left']" />
    <p v-if="showStatus && state" :class="[`${baseCss}-status`, 'flex', 'align-items-center', 'gap-2', 'mt-0', 'mb-2']">
      <slot name="status" :state="state" :text="statusText">
        <bc-status-dot :color="state.open ? 'success' : 'danger'" aria-hidden="true" />
        <span>{{ statusText }}</span>
      </slot>
    </p>
    <dl v-if="readonly" :class="[`${baseCss}-list`, 'm-0']">
      <div v-for="group in groups" :key="group.days[0]" :aria-current="group.days.includes(today) ? 'date' : null" :class="[`${baseCss}-list-row`, group.days.includes(today) ? 'font-semibold' : null]">
        <dt>{{ groupName(group.days) }}</dt>
        <dd :class="['m-0', group.slots.length ? null : 'opacity-70']">
          <span v-for="(text, index) in slotTexts(group.slots)" :key="index" :class="[`${baseCss}-list-time`]">{{ text }}</span>
        </dd>
      </div>
    </dl>
    <template v-else>
      <div v-for="day in weekDays" :key="day" role="group" :aria-label="dayNames[day]" :aria-describedby="problems[day] ? `${id}-${day}` : null" :data-day="day" :class="[`${baseCss}-day`]">
        <div :class="[`${baseCss}-name`]">
          <bc-switcher :label="dayNames[day]" :checked="hours[day].length > 0" :disabled="disabled" :block="false" @update:checked="open => setOpen(day, open)" />
        </div>
        <div :class="[`${baseCss}-slots`]">
          <span v-if="!hours[day].length" :class="[`${baseCss}-closed`, 'opacity-70']">{{ currentLabels.closed }}</span>
          <div v-for="(slot, index) in hours[day]" :key="index" :class="[`${baseCss}-slot`]">
            <template v-for="part in ['from', 'to']" :key="part">
              <span v-if="part === 'to'" aria-hidden="true">–</span>
              <div :data-name="fieldName(day, index, part)" :class="[`${baseCss}-time`]">
                <bc-time-picker
                  :value="slot[part]"
                  :disabled="disabled"
                  :error="isSlotInvalid(day, index)"
                  :hour12="hour12"
                  :icon-provider="iconProvider"
                  :locale="locale"
                  :minute-step="minuteStep"
                  :size="size"
                  :view="view"
                  @update:value="time => setTime(day, index, part, time)" />
              </div>
            </template>
            <bc-btn
              :icon="iconRemove"
              :icon-provider="iconProvider"
              :disabled="disabled"
              :size="size"
              :title="currentLabels.remove"
              :aria-label="`${currentLabels.remove}: ${slotName(day, index)}`"
              color="secondary"
              variant="ghost"
              elevation="none"
              :class="[`${baseCss}-remove`]"
              @click="removeSlot(day, index)" />
          </div>
          <div :id="`${id}-${day}`" aria-live="polite" :class="[`${baseCss}-problem`, 'text-xs']">{{ problems[day] ? currentLabels[problems[day].type] : '' }}</div>
        </div>
        <div v-if="hours[day].length" :class="[`${baseCss}-actions`]">
          <bc-btn
            :icon="iconAdd"
            :icon-provider="iconProvider"
            :disabled="disabled || !canAdd(day)"
            :size="size"
            :title="currentLabels.add"
            :aria-label="`${currentLabels.add}: ${dayNames[day]}`"
            color="secondary"
            variant="ghost"
            elevation="none"
            @click="addSlot(day)" />
          <bc-popover v-if="copyable" :visible="copyFrom === day" :disabled="disabled" placement="bottom-end" :aria-label="copyTitle(day)" :class="['p-3', makeFontSize(size)]" @update:visible="visible => setCopyFrom(visible ? day : null)">
            <template v-slot:activator="{ attrs }">
              <bc-btn
                v-bind="attrs"
                :icon="iconCopy"
                :icon-provider="iconProvider"
                :disabled="disabled"
                :size="size"
                :title="currentLabels.copy"
                :aria-label="copyTitle(day)"
                color="secondary"
                variant="ghost"
                elevation="none" />
            </template>
            <p :class="['mt-0', 'mb-2', 'font-semibold']">{{ copyTitle(day) }}</p>
            <bc-checkbox :label="currentLabels.allDays" :checked="copyTo.length === 6" :size="size" @update:checked="all => copyTo = all ? otherDays(day) : []" />
            <bc-checkbox v-for="other in otherDays(day)" :key="other" :label="dayNames[other]" :checked="copyTo.includes(other)" :size="size" @update:checked="toggleCopyTo(other)" />
            <bc-btn :disabled="!copyTo.length" :size="size" block :class="['mt-2']" @click="copySlots(day)">{{ currentLabels.apply }}</bc-btn>
          </bc-popover>
        </div>
      </div>
    </template>
    <!-- the value in a native form submit -->
    <input v-if="name" type="hidden" :name="name" :value="JSON.stringify(hours)" :disabled="disabled">
    <bc-text-field-label v-if="shownHint" :id="`${id}-hint`" :text="shownHint" :class="[`${baseCss}-hint`, 'mt-1', 'text-left']" />
    <span role="status" :class="['sr-only']">{{ announcement }}</span>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import BcBtn from '../btn/btn.vue'
import BcCheckbox from '../checkbox/checkbox.vue'
import BcPopover from '../popover/popover.vue'
import BcStatusDot from '../status-dot/status-dot.vue'
import BcSwitcher from '../switcher/switcher.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'
import BcTimePicker from '../time-picker/time-picker.vue'
import { formatTime, localeTime } from '../time-picker/times.js'
import { DAYS, dayProblem, groupDays, isAllDay, nextSlot, normalizeHours, openState, weekTime } from './hours.js'

const DEFAULT_LABELS = {
  add: 'Add hours',
  allDays: 'All days',
  apply: 'Copy',
  closed: 'Closed',
  closesAt: 'closes at {time}',
  closesOn: 'closes {day} at {time}',
  copied: 'Copied',
  copy: 'Copy to other days',
  copyDay: 'Copy {day} to',
  from: 'from',
  incomplete: 'Enter both times',
  invalid: 'Some hours need to be corrected',
  openAllDay: 'Open 24 hours',
  openNow: 'Open now',
  opensAt: 'opens at {time}',
  opensOn: 'opens {day} at {time}',
  order: 'The end is before the start',
  overlap: 'These hours overlap',
  remove: 'Remove hours',
  closedNow: 'Closed now',
  to: 'to'
}

// ms between two looks at the clock: open or closed changes within seconds of the minute
const TICK = 10000

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcWeeklyHours',
  components: {
    BcBtn,
    BcCheckbox,
    BcPopover,
    BcStatusDot,
    BcSwitcher,
    BcTextFieldLabel,
    BcTimePicker
  },
  mixins: [
    methods,
    validation
  ],
  // the validation mixin checks every change (a complete choice), not only on leaving the field
  validatesOnChange: true,
  data () {
    return {
      id: `bc-weekly-hours-${this.uuid()}`,
      baseCss: this.componentBaseCss('weekly-hours'),
      // mirrors v-model:value, with all seven days
      hours: normalizeHours(this.value),
      // { day, minutes } in the time zone; null until mounted: a server's clock isn't the visitor's
      now: null,
      // the day whose hours are being copied, and the days chosen for them
      copyFrom: null,
      copyTo: [],
      announcement: ''
    }
  },
  emits: [
    'update:value'
  ],
  watch: {
    // it decides what is valid
    overnight () {
      if (this.ruleError !== null) {
        this.validateRules()
      }
    },
    timeZone () {
      this.tick()
    },
    value: {
      handler (value) {
        const hours = normalizeHours(value)
        if (JSON.stringify(hours) !== JSON.stringify(this.hours)) {
          this.hours = hours
        }
      },
      deep: true
    }
  },
  computed: {
    // what the rules of the validation mixin check; null with every day closed, so that required works
    validationValue () {
      return DAYS.some(day => this.hours[day].length) ? this.hours : null
    },
    validationRules () {
      return [
        ...this.rules,
        () => !Object.keys(this.problems).length || this.currentLabels.invalid
      ]
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.isInvalid ? `${this.baseCss}-invalid` : null,
        this.makeFontSize(this.size),
        'text-left'
      ]
    },
    currentLabels () {
      return { ...DEFAULT_LABELS, ...this.appDefault('labels'), ...this.labels }
    },
    // from first-day-of-week on (0: sunday)
    weekDays () {
      return DAYS.map((day, index) => DAYS[(index + this.firstDayOfWeek + 6) % 7])
    },
    dayNames () {
      const format = new Intl.DateTimeFormat(this.locale || undefined, { weekday: 'long', timeZone: 'UTC' })
      // 2024-01-01 was a monday
      return Object.fromEntries(DAYS.map((day, index) => [day, format.format(new Date(Date.UTC(2024, 0, 1 + index)))]))
    },
    timeFormat () {
      const info = localeTime(this.locale)
      return { ...info, hour12: this.hour12 === null ? info.hour12 : this.hour12 }
    },
    // by day, only the days with one
    problems () {
      return Object.fromEntries(DAYS.map(day => [day, dayProblem(this.hours, day, this.overnight)]).filter(([, problem]) => problem))
    },
    groups () {
      return this.grouped ? groupDays(this.hours, this.weekDays) : this.weekDays.map(day => ({ days: [day], slots: this.hours[day] }))
    },
    today () {
      return this.now ? DAYS[this.now.day] : null
    },
    state () {
      return this.now ? openState(this.hours, this.now) : null
    },
    statusText () {
      const { always, day, open, soon, time } = this.state
      const { closedNow, closesAt, closesOn, openAllDay, openNow, opensAt, opensOn } = this.currentLabels
      if (always) {
        return openAllDay
      }
      const first = open ? openNow : closedNow
      if (!time) {
        return first
      }
      const change = open ? (soon ? closesAt : closesOn) : (soon ? opensAt : opensOn)
      return `${first}, ${change.replace('{day}', this.dayNames[day]).replace('{time}', formatTime(time, this.timeFormat))}`
    }
  },
  props: {
    copyable: {
      type: Boolean,
      default: true
    },
    // what a day gets when it is opened
    defaultSlots: {
      type: Array,
      default () {
        return [{ from: '09:00', to: '17:00' }]
      }
    },
    disabled: {
      type: Boolean,
      default: false
    },
    // 0 (sunday) to 6, as in bc-calendar
    firstDayOfWeek: {
      type: Number,
      default: 1,
      validator: value => value >= 0 && value <= 6
    },
    // readonly: days in a row with the same hours in one line
    grouped: {
      type: Boolean,
      default: false
    },
    hint: {
      type: String
    },
    hour12: {
      type: Boolean,
      default: null
    },
    iconAdd: {
      type: String,
      default: 'plus'
    },
    iconCopy: {
      type: String,
      default: 'content-copy'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    iconRemove: {
      type: String,
      default: 'close'
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: String
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    locale: {
      type: String
    },
    maxSlots: {
      type: Number,
      default: 4
    },
    minuteStep: {
      type: Number,
      default: 5
    },
    name: {
      type: String
    },
    // an end before the start is on the next day, e.g. 18:00 to 02:00
    overnight: {
      type: Boolean,
      default: false
    },
    readonly: {
      type: Boolean,
      default: false
    },
    showStatus: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: 'sm'
    },
    // IANA name, e.g. 'Europe/Berlin': where the hours apply, for the status and today
    timeZone: {
      type: String
    },
    // { monday: [{ from: '09:00', to: '17:00' }], ... }
    value: {
      type: Object
    },
    view: {
      type: String,
      default: 'clock',
      validator: value => ['columns', 'clock'].includes(value)
    }
  },
  created () {
    // not reactive: the hours of closed days, back when the day is opened again
    this.closedHours = {}
  },
  mounted () {
    this.tick()
    this.timer = setInterval(this.tick, TICK)
    this.nameFields()
  },
  updated () {
    this.nameFields()
  },
  beforeUnmount () {
    clearInterval(this.timer)
  },
  methods: {
    tick () {
      const now = weekTime(new Date(), this.timeZone)
      if (!this.now || now.minutes !== this.now.minutes || now.day !== this.now.day) {
        this.now = now
      }
    },
    // the time picker's input takes no attributes, and a label of its own would be visible
    nameFields () {
      this.$el.querySelectorAll('[data-name]').forEach(element => {
        const input = element.querySelector('input')
        if (input) {
          input.setAttribute('aria-label', element.dataset.name)
        }
      })
    },
    slotName (day, index) {
      return [this.dayNames[day], this.hours[day].length > 1 ? index + 1 : null].filter(Boolean).join(' ')
    },
    fieldName (day, index, part) {
      return `${this.slotName(day, index)}, ${this.currentLabels[part]}`
    },
    copyTitle (day) {
      return this.currentLabels.copyDay.replace('{day}', this.dayNames[day])
    },
    groupName (days) {
      const names = [days[0], days[days.length - 1]].map(day => this.dayNames[day])
      return days.length === 1 ? names[0] : names.join(days.length === 2 ? ', ' : ' – ')
    },
    slotTexts (slots) {
      const { closed, openAllDay } = this.currentLabels
      const text = time => time ? formatTime(time, this.timeFormat) : '?'
      return slots.length ? slots.map(slot => isAllDay(slot) ? openAllDay : `${text(slot.from)} – ${text(slot.to)}`) : [closed]
    },
    isSlotInvalid (day, index) {
      return Boolean(this.problems[day]) && this.problems[day].slots.includes(index)
    },
    setDays (changes) {
      this.hours = normalizeHours({ ...this.hours, ...changes })
      // a copy: the app may change its value
      this.$emit('update:value', normalizeHours(this.hours))
    },
    setOpen (day, open) {
      if (!open) {
        this.closedHours[day] = this.hours[day]
      }
      this.setDays({ [day]: open ? this.closedHours[day] || this.defaultSlots : [] })
    },
    setTime (day, index, part, time) {
      this.setDays({ [day]: this.hours[day].map((slot, position) => position === index ? { ...slot, [part]: time } : slot) })
    },
    canAdd (day) {
      return this.hours[day].length < this.maxSlots && nextSlot(this.hours[day]) !== null
    },
    addSlot (day) {
      const index = this.hours[day].length
      this.setDays({ [day]: [...this.hours[day], nextSlot(this.hours[day])] })
      this.focusIn(day, () => this.dayElement(day).querySelectorAll('[data-name] input')[index * 2])
    },
    // the focus stays in the day: on its switch when the last hours are gone
    removeSlot (day, index) {
      const slots = this.hours[day].filter((slot, position) => position !== index)
      this.setDays({ [day]: slots })
      this.focusIn(day, () => slots.length
        ? this.dayElement(day).querySelectorAll(`.${this.baseCss}-remove`)[Math.min(index, slots.length - 1)]
        : this.dayElement(day).querySelector('input'))
    },
    dayElement (day) {
      return this.$el.querySelector(`[data-day="${day}"]`)
    },
    focusIn (day, find) {
      this.$nextTick(() => {
        const element = find()
        if (element) {
          element.focus()
        }
      })
    },
    otherDays (day) {
      return this.weekDays.filter(other => other !== day)
    },
    setCopyFrom (day) {
      this.copyFrom = day
      this.copyTo = []
      this.announcement = ''
    },
    toggleCopyTo (day) {
      this.copyTo = this.copyTo.includes(day) ? this.copyTo.filter(other => other !== day) : [...this.copyTo, day]
    },
    copySlots (day) {
      this.setDays(Object.fromEntries(this.copyTo.map(other => [other, this.hours[day]])))
      this.setCopyFrom(null)
      this.announcement = this.currentLabels.copied
    },
    // the focus left the component (not only moved between its controls)
    onFocusOut ($event) {
      if ($event.relatedTarget && this.$el.contains($event.relatedTarget)) {
        return
      }
      this.onValidationBlur()
    },
    // checks the rules and shows the message of the first failed one; resolves to whether the value is valid
    validate () {
      return this.validateRules()
    }
  }
}
</script>
<style>
.bc-weekly-hours
{
  min-width: 0;
}

.bc-weekly-hours .bc-weekly-hours-day
{
  display: grid;
  grid-template-columns: minmax(8.5rem, auto) minmax(0, 1fr) auto;
  gap: 0.25rem 0.75rem;
  padding: 0.5rem 0;
}

.bc-weekly-hours .bc-weekly-hours-day + .bc-weekly-hours-day
{
  border-top: 1px solid var(--border-color-light);
}

.bc-app-theme-dark .bc-weekly-hours .bc-weekly-hours-day + .bc-weekly-hours-day
{
  border-top-color: var(--border-color-dark);
}

/* as high as a time field, so that everything in the first row lines up */
.bc-weekly-hours .bc-weekly-hours-name,
.bc-weekly-hours .bc-weekly-hours-closed,
.bc-weekly-hours .bc-weekly-hours-actions,
.bc-weekly-hours .bc-weekly-hours-slot
{
  display: flex;
  align-items: center;
  min-height: 2.25rem;
}

.bc-weekly-hours .bc-weekly-hours-name,
.bc-weekly-hours .bc-weekly-hours-actions
{
  align-self: start;
}

.bc-weekly-hours .bc-weekly-hours-actions
{
  gap: 0.25rem;
}

.bc-weekly-hours .bc-weekly-hours-slots
{
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 0;
}

.bc-weekly-hours .bc-weekly-hours-slot
{
  gap: 0.5rem;
}

.bc-weekly-hours .bc-weekly-hours-time
{
  flex: 0 1 9rem;
  min-width: 0;
}

.bc-weekly-hours .bc-weekly-hours-remove
{
  flex-shrink: 0;
}

.bc-weekly-hours .bc-weekly-hours-problem:empty
{
  margin-top: -0.5rem;
}

.bc-weekly-hours .bc-weekly-hours-problem,
.bc-weekly-hours.bc-weekly-hours-invalid .bc-weekly-hours-hint
{
  color: var(--text-field-color-error);
}

.bc-weekly-hours .bc-weekly-hours-list-row
{
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0 1.5rem;
  padding: 0.25rem 0;
}

.bc-weekly-hours .bc-weekly-hours-list-time
{
  display: block;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

/* narrow: the hours go under the day's name, its buttons stay beside it */
.bc-weekly-hours
{
  container-type: inline-size;
}

@container (max-width: 34rem)
{
  .bc-weekly-hours .bc-weekly-hours-day
  {
    grid-template-columns: minmax(0, 1fr) auto;
  }

  .bc-weekly-hours .bc-weekly-hours-slots
  {
    grid-column: 1 / -1;
    grid-row: 2;
  }

  .bc-weekly-hours .bc-weekly-hours-time
  {
    flex: 1 1 0;
  }

  .bc-weekly-hours .bc-weekly-hours-closed
  {
    min-height: 0;
  }
}
</style>
