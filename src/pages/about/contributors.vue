<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <!-- one contributor per row -->
        <ul v-if="activeContributors.length" :class="['list-none', 'p-0', 'm-0']">
          <li v-for="(contributor, index) in activeContributors" :key="contributor.name">
            <bc-divider v-if="index" />
            <div :class="['flex', 'align-items-center', 'p-2']">
              <bc-avatar :src="contributor.avatar || null" :color="avatarColor(contributor.name)" variant="soft" aria-hidden="true" :class="['contributors-avatar', 'font-semibold', 'mr-3']">{{ contributor.avatar ? '' : initials(contributor.name) }}</bc-avatar>
              <span :class="['block', 'min-w-0']">
                <a v-if="contributor.profile" :href="contributor.profile" target="_blank" rel="noopener" :class="['contributors-name', 'block', 'font-semibold', 'truncate']">{{ contributor.name }}</a>
                <span v-else :class="['block', 'font-semibold', 'truncate']">{{ contributor.name }}</span>
                <span :class="['block', 'text-sm', 'opacity-70']">{{ getLang.contributorsPage.commits(contributor.commits) }}<template v-if="contributor.first"> · {{ getLang.contributorsPage.period(formatMonth(contributor.first), formatMonth(contributor.last)) }}</template></span>
              </span>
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

// the avatars' colors, picked by the name, so a person keeps theirs
const AVATAR_COLORS = [
  'primary',
  'discovery',
  'success',
  'info',
  'caution',
  'secondary'
]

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
      // written by bcq:about from the git history: names, commit counts, dates, github logins
      contributors: [],
      // the current data from github (avatars, profiles, counts) was merged in
      fromGitHub: false
    }
  },
  computed: {
    // accounts without commits (github can list them with 0) are not shown
    activeContributors () {
      return this.contributors.filter(item => item.commits > 0)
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
      }).catch(() => {}).then(() => {
        this.loadFromGitHub()
      })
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
