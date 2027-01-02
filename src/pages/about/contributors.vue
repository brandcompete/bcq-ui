<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <!-- one range for everybody's heatmap -->
        <div v-if="firstDay" :class="['p-2']">
          <bc-date-picker
            v-model:value="range"
            range
            :label="getLang.contributorsPage.dateRange"
            :min="firstDay"
            :max="today"
            v-model:month="month"
            :months="months"
            :presets="presets"
            format="d MMM yyyy"
            locale="en"
            @update:visible="onCalendar" />
        </div>
        <!-- one contributor per row -->
        <ul v-if="activeContributors.length" :class="['list-none', 'p-0', 'm-0']">
          <li v-for="(contributor, index) in activeContributors" :key="contributor.name">
            <bc-divider v-if="index" />
            <div :class="['contributors-row', 'flex', 'align-items-center', 'p-2']">
              <bc-avatar :src="contributor.avatar || null" :color="avatarColor(contributor.name)" variant="soft" aria-hidden="true" :class="['contributors-avatar', 'font-semibold', 'mr-3']">{{ contributor.avatar ? '' : initials(contributor.name) }}</bc-avatar>
              <span :class="['contributors-person', 'block', 'min-w-0']">
                <a v-if="contributor.profile" :href="contributor.profile" target="_blank" rel="noopener" :class="['contributors-name', 'block', 'font-semibold', 'truncate']">{{ contributor.name }}</a>
                <span v-else :class="['block', 'font-semibold', 'truncate']">{{ contributor.name }}</span>
                <span :class="['block', 'text-sm', 'opacity-70']">{{ getLang.contributorsPage.commits(contributor.commits) }}<template v-if="contributor.first"> · {{ getLang.contributorsPage.period(formatMonth(contributor.first), formatMonth(contributor.last)) }}</template></span>
              </span>
              <!-- not for people only github knows yet: the days come from the build's git history -->
              <bc-activity-heatmap
                v-if="contributor.days"
                :values="contributor.days"
                :start="period[0]"
                :end="period[1]"
                :cell-size="cellSize"
                :first-day-of-week="1"
                :format-value="(value, date, formattedDate) => getLang.contributorsPage.dayCommits(value, formattedDate)"
                :labels="{ grid: getLang.contributorsPage.activity(contributor.name) }"
                locale="en"
                :show-legend="false"
                :class="['contributors-heatmap']">
                <template v-slot:summary="{ total, days }">{{ getLang.contributorsPage.summary(total, days) }}</template>
              </bc-activity-heatmap>
              <div v-if="contributor.days" :class="['contributors-chart']">
                <bc-chart
                  :items="chartItems(contributor.days)"
                  :colors="['success']"
                  :format="value => Number.isInteger(value) ? value.toLocaleString('en') : ''"
                  :labels="{ chart: `${contributor.name}: ${chartTitle}` }"
                  locale="en"
                  height="150px" />
                <span aria-hidden="true" :class="['block', 'text-xs', 'opacity-70', 'text-center']">{{ chartTitle }}</span>
              </div>
            </div>
          </li>
        </ul>
        <bc-divider />
        <p :class="['text-xs', 'opacity-50', 'mt-2', 'mb-0', 'px-2']">
          {{ fromGitHub ? getLang.contributorsPage.noteGitHub : getLang.contributorsPage.note }}
          <a :href="graphUrl" target="_blank" rel="noopener" :class="['underline']">{{ getLang.contributorsPage.graph }}</a>
        </p>
      </flat-card>
    </bc-grid-col>
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'
import { addDays, addMonths, daysBetween, toIso } from '../../bcq-ui/utils/dates.js'

// the avatars' colors, picked by the name, so a person keeps theirs
const AVATAR_COLORS = [
  'primary',
  'discovery',
  'success',
  'info',
  'caution',
  'secondary'
]

// shown at first
const DEFAULT_DAYS = 90

// the days up to today, as the date picker's range
const lastDays = count => {
  const today = toIso(new Date())
  return [addDays(today, 1 - count), today]
}

export default {
  name: 'PageBcContributors',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      // written by bcq:about from the git history: names, commit counts (also per day), dates, github logins
      contributors: [],
      // set once the first commit's day is known
      range: null,
      // the calendar's first month, and how many it shows
      month: undefined,
      months: 3,
      today: toIso(new Date()),
      // the current data from github (avatars, profiles, counts) was merged in
      fromGitHub: false
    }
  },
  computed: {
    // accounts without commits (github can list them with 0) are not shown
    activeContributors () {
      return this.contributors.filter(item => item.commits > 0)
    },
    firstDay () {
      return this.contributors.map(item => item.first).filter(Boolean).sort()[0]
    },
    // an emptied field shows the default again
    period () {
      return this.range || this.lastDaysFrom(DEFAULT_DAYS)
    },
    // up to about three months there is room for larger days
    cellSize () {
      return daysBetween(...this.period) < 100 ? 20 : 12
    },
    // the bars: weeks (from monday, the heatmap's columns), or months when there would be too many
    byMonth () {
      return daysBetween(...this.period) > 182
    },
    chartTitle () {
      const { perMonth, perWeek } = this.getLang.contributorsPage
      return this.byMonth ? perMonth : perWeek
    },
    presets () {
      const { allTime, lastDays: label } = this.getLang.contributorsPage
      return [
        ...[7, 30, DEFAULT_DAYS].map(count => ({ label: label(count), value: () => this.lastDaysFrom(count) })),
        { label: allTime, value: () => [this.firstDay, this.today] }
      ]
    },
    // owner/name of the github repository
    repository () {
      const match = this.getConfig.repository.url.match(/github\.com[/:]([^/]+\/[^/.]+)/)
      return match ? match[1] : null
    },
    graphUrl () {
      return `${this.getConfig.repository.url.replace(/\.git$/, '')}/graphs/contributors`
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
      this.$http({ url: `/data/contributors.json?${this.rnd()}` }).then(response => {
        this.contributors = Array.isArray(response.data) ? response.data : []
        this.range = this.firstDay ? this.lastDaysFrom(DEFAULT_DAYS) : null
      }).catch(() => {}).then(() => {
        this.loadFromGitHub()
      })
    },
    // the first day of the bar a day belongs to
    barOf (date) {
      return this.byMonth ? `${date.slice(0, 7)}-01` : addDays(date, -((new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7))
    },
    chartItems (days) {
      const [start, end] = this.period
      const bars = {}
      for (let bar = this.barOf(start); bar <= end; bar = this.byMonth ? addMonths(bar, 1) : addDays(bar, 7)) {
        bars[bar] = 0
      }
      Object.keys(days).filter(date => date >= start && date <= end).forEach(date => {
        bars[this.barOf(date)] += days[date]
      })
      const options = this.byMonth ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' }
      return Object.keys(bars).map(bar => ({
        label: new Date(`${bar}T12:00:00Z`).toLocaleDateString('en', options),
        value: bars[bar]
      }))
    },
    // opens on the range's first months, the current one last at the latest; three calendars don't fit on small screens
    onCalendar (visible) {
      if (!visible) {
        return
      }
      this.months = window.matchMedia('(min-width: 900px)').matches ? 3 : 1
      const latest = addMonths(`${this.today.slice(0, 7)}-01`, 1 - this.months).slice(0, 7)
      const first = this.period[0].slice(0, 7)
      this.month = first < latest ? first : latest
    },
    // a range can't begin before the first commit
    lastDaysFrom (count) {
      const [start, end] = lastDays(count)
      return [this.firstDay > start ? this.firstDay : start, end]
    },
    // the build's list first (real names, dates; shown at once and when github doesn't answer), then github's current
    // data merged in by login: avatars, profile links, counts (a person's accounts
    // added up, the avatar and profile of the one with the most commits), and people who contributed since the last build
    loadFromGitHub () {
      if (!this.repository) {
        return
      }
      this.$http({ url: `https://api.github.com/repos/${this.repository}/contributors?per_page=100` }).then(response => {
        const people = Array.isArray(response.data) ? response.data.filter(item => item.type === 'User') : []
        if (!people.length) {
          return
        }
        const known = this.contributors.map(item => ({ ...item }))
        const merged = []
        people.forEach(item => {
          const login = item.login.toLowerCase()
          const contributor = known.find(person => (person.logins || []).some(name => name.toLowerCase() === login))
          const data = { avatar: item.avatar_url, profile: item.html_url, commits: item.contributions }
          if (merged.includes(contributor)) {
            // github lists the accounts by commits: the first one's avatar and profile stay
            contributor.commits += item.contributions
          } else if (contributor) {
            Object.assign(contributor, data)
            merged.push(contributor)
          } else {
            known.push({ name: item.login, logins: [item.login], ...data })
          }
        })
        this.contributors = known.sort((a, b) => b.commits - a.commits || a.name.localeCompare(b.name))
        this.fromGitHub = true
      }).catch(() => {})
    },
    // "Dominique Kraus-Ahma" -> DK, "martin-ivanov-bc" -> MI (a login: its first two parts)
    initials (name) {
      const parts = name.includes(' ') ? name.split(' ') : name.split('-')
      return parts.filter(Boolean).slice(0, 2).map(part => part[0].toUpperCase()).join('')
    },
    avatarColor (name) {
      const sum = name.split('').reduce((total, char) => total + char.charCodeAt(0), 0)
      return AVATAR_COLORS[sum % AVATAR_COLORS.length]
    },
    formatMonth (date) {
      return new Date(`${date}T12:00:00Z`).toLocaleDateString('en', { month: 'short', year: 'numeric' })
    }
  }
}
</script>
<style>
/* the names in a column, so the heatmaps and charts line up; on smaller screens a line of their own above them, and the
   chart goes below the heatmap where both don't fit. A long range scrolls inside the heatmap */
.contributors-row
{
  flex-wrap: wrap;
  gap: .75rem 0;
}

.contributors-person
{
  flex: 0 0 15rem;
}

.contributors-row .contributors-heatmap
{
  flex: 1 1 22rem;
  min-width: 0;
}

.contributors-chart
{
  flex: 1 1 13rem;
  min-width: 0;
}

@media (max-width: 1150px)
{
  .contributors-person
  {
    flex: 1 1 calc(100% - 5rem);
  }
}

.contributors-avatar
{
  flex-shrink: 0;
}

.contributors-name
{
  color: inherit;
  text-decoration: none;
}

.contributors-name:hover
{
  text-decoration: underline;
}
</style>
