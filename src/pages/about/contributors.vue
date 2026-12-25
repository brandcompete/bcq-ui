<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <!-- one contributor per row -->
        <ul v-if="contributors.length" :class="['list-none', 'p-0', 'm-0']">
          <li v-for="(contributor, index) in contributors" :key="contributor.name">
            <bc-divider v-if="index" />
            <div :class="['flex', 'align-items-center', 'p-2']">
              <bc-avatar :color="avatarColor(contributor.name)" variant="soft" aria-hidden="true" :class="['contributors-avatar', 'font-semibold', 'mr-3']">{{ initials(contributor.name) }}</bc-avatar>
              <span :class="['block', 'min-w-0']">
                <span :class="['block', 'font-semibold', 'truncate']">{{ contributor.name }}</span>
                <span :class="['block', 'text-sm', 'opacity-70']">{{ getLang.contributorsPage.commits(contributor.commits) }} · {{ getLang.contributorsPage.period(formatMonth(contributor.first), formatMonth(contributor.last)) }}</span>
              </span>
            </div>
          </li>
        </ul>
        <bc-divider />
        <p :class="['text-xs', 'opacity-50', 'mt-2', 'mb-0', 'px-2']">
          {{ getLang.contributorsPage.note }}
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
      // written by bcq:about from the git history (names and commit counts only)
      contributors: []
    }
  },
  computed: {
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
</style>
