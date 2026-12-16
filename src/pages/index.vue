<template>
  <!-- the home page has a layout of its own: full width, no sidebars (App.vue, isHome), sections instead of demo cards -->
  <bc-container :class="[baseCss]" :style="spotlightStyle" @pointermove="onPointerMove" @pointerleave="spotlight.visible = false">
    <!-- hero -->
    <section :class="[`${baseCss}-hero`, 'relative', 'overflow-hidden']">
      <span aria-hidden="true" :class="[`${baseCss}-hero-grid`, 'absolute']" />
      <span aria-hidden="true" :class="[`${baseCss}-hero-glow`, 'absolute']" />
      <bc-container :class="[`${baseCss}-wrap`, `${baseCss}-hero-content`, 'relative', 'text-center']">
        <!-- internal links: pageLink() gives to, the crawlable href (trailing slash) and v-link -->
        <router-link v-bind="pageLink('/getting-started/release-notes')" :class="[`${baseCss}-pill`, 'inline-flex', 'align-items-center', 'text-sm', 'font-semibold', 'mb-4']">
          <bc-icon :name="$icons.newRelease" />
          <span :class="['px-1']">{{ getLang.homePage.whatsNew }} in {{ getConfig.version }}</span>
          <bc-icon :name="$icons.arrowRight" />
        </router-link>
        <img src="/images/icons/logo.svg" alt="" :class="[`${baseCss}-logo`, 'block', 'm-auto', 'mb-3']" />
        <h1 id="page-heading" tabindex="-1" :class="[`${baseCss}-title`, 'font-bold', 'm-0']">{{ getConfig.appName.replace(' for Vue3', '') }}</h1>
        <p :class="[`${baseCss}-tagline`, 'font-semibold', 'mt-2', 'mb-3']">{{ getLang.homePage.tagline }}</p>
        <p :class="[`${baseCss}-intro`, 'm-auto', 'mb-5', 'opacity-80']">{{ getLang.homePage.intro(componentCount, directiveCount) }}</p>
        <bc-container :class="[`${baseCss}-actions`, 'mb-5']">
          <bc-btn tag="router-link" v-bind="pageLink('/getting-started/quick-start')" size="sm" roundness="full" elevation="md" :icon-right="$icons.arrowRight">{{ getLang.homePage.getStarted }}</bc-btn>
          <bc-btn tag="router-link" v-bind="pageLink('/ui')" size="sm" roundness="full" variant="outline" :icon-left="$icons.ui">{{ getLang.homePage.browseComponents }}</bc-btn>
          <bc-btn tag="a" :href="repositoryUrl" target="_blank" size="sm" roundness="full" variant="outline" :icon-left="$icons.github">GitHub</bc-btn>
        </bc-container>
        <bc-terminal :title="getLang.homePage.createProject" :lines="terminalLines" typing :class="[`${baseCss}-terminal`, 'm-auto', 'text-left']" />
        <dl :class="[`${baseCss}-stats`, 'm-auto', 'mt-5', 'mb-0']">
          <bc-container v-for="stat in stats" :key="stat.label" :class="[`${baseCss}-stat`]">
            <dt :class="['text-sm', 'uppercase', 'opacity-70']">{{ stat.label }}</dt>
            <dd :class="[`${baseCss}-stat-value`, 'font-bold', 'm-0']">{{ stat.value }}</dd>
          </bc-container>
        </dl>
      </bc-container>
    </section>

    <!-- live showcase -->
    <section :class="[`${baseCss}-section`]" aria-labelledby="home-showcase">
      <bc-container :class="[`${baseCss}-wrap`]">
        <h2 id="home-showcase" :class="[`${baseCss}-section-title`, 'text-center', 'font-bold', 'm-0']">{{ getLang.homePage.showcaseTitle }}</h2>
        <p :class="[`${baseCss}-section-text`, 'text-center', 'opacity-80', 'm-auto', 'mt-2', 'mb-4']">{{ getLang.homePage.showcaseText }}</p>
        <bc-container :class="['flex', 'flex-wrap', 'justify-content-center', 'align-items-start', `${baseCss}-showcase-controls`, 'mb-4']">
          <!-- native radios (sr-only) carry the semantics and the arrow keys; the dots are their visible part -->
          <bc-container role="radiogroup" :aria-label="getLang.homePage.accent" :class="[`${baseCss}-swatches`, 'flex', 'flex-wrap', 'justify-content-center']">
            <label v-for="color in accentItems" :key="color" :class="[`${baseCss}-swatch`, 'relative', 'flex', 'flex-column', 'align-items-center', 'cursor-pointer']">
              <input v-model="accent" type="radio" name="home-accent" :value="color" :class="['sr-only']" />
              <span :class="[`${baseCss}-swatch-dot`, `bg-${color}-solid`, 'inline-flex', 'align-items-center', 'justify-content-center']">
                <bc-icon v-if="accent === color" :name="$icons.done" />
              </span>
              <span :class="[`${baseCss}-swatch-caption`, 'text-xs', 'mt-1', accent === color ? 'font-semibold' : 'opacity-70']">{{ color }}</span>
            </label>
          </bc-container>
          <!-- built like a color dot, so it lines up with them; the caption is its name -->
          <button type="button" :class="[`${baseCss}-swatch`, `${baseCss}-theme-switch`, 'flex', 'flex-column', 'align-items-center', 'cursor-pointer']" @click="$emitter.emit('theme:toggle')">
            <span :class="[`${baseCss}-swatch-dot`, `bg-${accent}-soft`, 'inline-flex', 'align-items-center', 'justify-content-center']">
              <bc-icon :name="$icons.theme" />
            </span>
            <span :class="[`${baseCss}-swatch-caption`, 'text-xs', 'mt-1', 'opacity-70']">{{ getLang.homePage.theme }}</span>
          </button>
        </bc-container>
        <bc-container :class="[`${baseCss}-bento`]">
          <!-- a sign-up form -->
          <bc-card :class="[`${baseCss}-tile`, 'p-3']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.signUp }}</h3>
            <bc-text-field v-model:value="form.email" :label="getLang.homePage.email" type="email" :icon-left="'email-outline'" autocomplete="off" :rules="['email']" :class="['mb-2']" />
            <bc-text-field v-model:value="form.password" :label="getLang.homePage.password" type="password" reveal strength-meter caps-lock-warning autocomplete="new-password" :class="['mb-2']" />
            <bc-switcher v-model:checked="form.newsletter" :label="getLang.homePage.newsletter" :class="['mb-3']" />
            <bc-btn block :color="accent" :loading="form.sending" :icon-left="form.sent ? $icons.done : null" @click="createAccount">{{ form.sent ? getLang.homePage.accountCreated : getLang.homePage.createAccount }}</bc-btn>
          </bc-card>
          <!-- linked controls: the knob, the ring and the sliders share their values -->
          <bc-card :class="[`${baseCss}-tile`, 'p-3']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.volume }}</h3>
            <!-- the same diameter and a caption below each, so they line up -->
            <bc-container :class="[`${baseCss}-dials`, 'flex', 'align-items-start', 'justify-content-around', 'mb-2']">
              <bc-knob v-model:value="mixer.volume" :labels="{ knob: getLang.homePage.volume }" :hint="getLang.homePage.volume" :color="accent" show-ticks size="md" :value-template="value => `${value}%`" />
              <bc-circular-progress :value="mixer.volume" :label="getLang.homePage.output" :progress-color="accent" diameter="7.5rem" show-value />
            </bc-container>
            <bc-slider v-model:value="mixer.bass" :label="getLang.homePage.bass" :color="accent" :min="-12" :max="12" :class="['mb-2']" />
            <bc-slider v-model:value="mixer.treble" :label="getLang.homePage.treble" :color="accent" :min="-12" :max="12" />
          </bc-card>
          <!-- a range calendar -->
          <bc-card :class="[`${baseCss}-tile`, 'p-3']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.schedule }}</h3>
            <bc-calendar v-model:value="trip" range block :color="accent" />
          </bc-card>
          <!-- numbers -->
          <bc-card :class="[`${baseCss}-tile`, `${baseCss}-tile-wide`, 'p-3']" elevation="none">
            <bc-container :class="['flex', 'justify-content-between', 'align-items-start', 'flex-wrap']">
              <bc-container>
                <h3 :class="[`${baseCss}-tile-title`, 'mb-0']">{{ getLang.homePage.traffic }}</h3>
                <bc-container :class="[`${baseCss}-tile-number`, 'font-bold']">{{ visitors.toLocaleString('en-US') }} <span :class="['text-sm', 'font-normal', 'opacity-70']">{{ getLang.homePage.visitors }}</span></bc-container>
              </bc-container>
              <bc-container :class="['flex', 'align-items-center']">
                <bc-avatar-group :gap="-10" :limit="4" :limit-color="accent" limit-size="36px">
                  <bc-avatar v-for="person in people" :key="person" :color="accent" variant="soft" size="36px" font-size="lg" :border-width="2" :icon="person" />
                </bc-avatar-group>
              </bc-container>
            </bc-container>
            <bc-sparklines :series="series" :color="sparklineColor" :stroke-width="3" height="120px" :class="['mt-2', 'cursor-pointer']" @click="shuffleSeries" />
            <bc-container :class="['flex', 'align-items-center', 'justify-content-between', 'flex-wrap', 'mt-2']">
              <bc-rating v-model:value="rating" half-increments :icons-size="1.5" :label="getLang.homePage.rating" />
              <bc-container :class="['flex', 'flex-wrap', `${baseCss}-chips`]">
                <bc-chip v-for="chip in chips" :key="chip" :color="accent" variant="soft" roundness="full" font-size="xs" :dismissible="false">{{ chip }}</bc-chip>
              </bc-container>
            </bc-container>
          </bc-card>
          <!-- tabs with tasks and a progress bar -->
          <bc-card :class="[`${baseCss}-tile`, 'p-3']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.tasks }}</h3>
            <bc-tabs v-model:default-tab="taskTab" :color="accent" compact size="sm" :uppercase="false">
              <bc-tabs-panel v-for="(label, tab) in getLang.homePage.taskTabs" :key="label" :label="label" :class="['pt-2']">
                <bc-checkbox v-for="(task, index) in getLang.homePage.taskItems[tab]" :key="task" v-model:checked="tasks[tab][index]" :label="task" />
              </bc-tabs-panel>
            </bc-tabs>
            <bc-progressbar :value="tasksDone" :comparator="taskCount" :progress-color="accent" :class="['mt-3']" />
          </bc-card>
        </bc-container>
      </bc-container>
    </section>

    <!-- features -->
    <section :class="[`${baseCss}-section`, `${baseCss}-section-tinted`]" aria-labelledby="home-features">
      <bc-container :class="[`${baseCss}-wrap`]">
        <h2 id="home-features" :class="[`${baseCss}-section-title`, 'text-center', 'font-bold', 'm-0', 'mb-5']">{{ getLang.homePage.featuresTitle }}</h2>
        <bc-container :class="[`${baseCss}-features`]">
          <component
            v-for="feature in getLang.homePage.features"
            :key="feature.title"
            :is="feature.to ? 'router-link' : 'div'"
            v-bind="feature.to ? pageLink(feature.to) : null"
            :class="[`${baseCss}-feature`, feature.to ? `${baseCss}-feature-link` : null, 'block', 'p-3']">
            <span :class="[`${baseCss}-feature-icon`, 'inline-flex', 'align-items-center', 'justify-content-center', 'mb-2']">
              <bc-icon :name="$icons[feature.icon]" />
            </span>
            <h3 :class="[`${baseCss}-feature-title`, 'font-semibold', 'm-0', 'mb-1']">{{ feature.title }}</h3>
            <p :class="['text-sm', 'opacity-80', 'm-0']">{{ feature.text }}</p>
          </component>
        </bc-container>
      </bc-container>
    </section>

    <!-- categories and release notes -->
    <section :class="[`${baseCss}-section`]" aria-labelledby="home-explore">
      <bc-container :class="[`${baseCss}-wrap`, `${baseCss}-explore`]">
        <bc-container>
          <h2 id="home-explore" :class="[`${baseCss}-section-title`, 'font-bold', 'm-0', 'mb-4']">{{ getLang.homePage.exploreTitle }}</h2>
          <bc-container :class="[`${baseCss}-categories`]">
            <router-link v-for="category in categories" :key="category.slug" v-bind="pageLink(`/${category.slug}`)" :class="[`${baseCss}-category`, 'flex', 'align-items-start', 'p-3']">
              <span :class="[`${baseCss}-feature-icon`, 'inline-flex', 'align-items-center', 'justify-content-center', 'mr-3']">
                <bc-icon :name="$icons[category.slug]" />
              </span>
              <span :class="['block']">
                <span :class="['block', 'font-semibold']">{{ getLang[category.slug] }}</span>
                <span :class="['block', 'text-sm', 'opacity-80']">{{ getLang.homePage.categoryTexts[category.slug] }}</span>
                <span :class="['block', 'text-xs', 'uppercase', 'font-semibold', 'mt-1', `${baseCss}-category-count`]">{{ getLang.homePage.pages(category.count) }}</span>
              </span>
            </router-link>
          </bc-container>
        </bc-container>
        <bc-container v-if="release">
          <h2 :class="[`${baseCss}-section-title`, 'font-bold', 'm-0', 'mb-4']">{{ getLang.homePage.whatsNew }}</h2>
          <bc-card :class="[`${baseCss}-release`, 'p-3']" elevation="none">
            <bc-container :class="['flex', 'align-items-center', 'justify-content-between', 'mb-2']">
              <span :class="[`${baseCss}-release-version`, 'font-bold']">{{ release.version }}</span>
              <span :class="['text-sm', 'opacity-70']">{{ release.date }}</span>
            </bc-container>
            <bc-container :class="[`${baseCss}-release-notes`, 'text-sm']" v-html="release.html" />
            <router-link v-bind="pageLink('/getting-started/release-notes')" :class="[`${baseCss}-more`, 'inline-flex', 'align-items-center', 'font-semibold', 'mt-2']">
              {{ getLang.homePage.allReleaseNotes }} <bc-icon :name="$icons.arrowRight" :class="['ml-1']" />
            </router-link>
          </bc-card>
        </bc-container>
      </bc-container>
    </section>

    <!-- call to action -->
    <section :class="[`${baseCss}-cta`, 'text-center']" aria-labelledby="home-cta">
      <bc-container :class="[`${baseCss}-wrap`]">
        <h2 id="home-cta" :class="[`${baseCss}-section-title`, 'font-bold', 'm-0']">{{ getLang.homePage.ctaTitle }}</h2>
        <p :class="['opacity-90', 'mt-2', 'mb-4']">{{ getLang.homePage.ctaText }}</p>
        <bc-container :class="[`${baseCss}-command`, 'inline-flex', 'align-items-center', 'mb-4']">
          <code :class="['px-3']">{{ createCommand }}</code>
          <bc-copy-btn :text="createCommand" variant="ghost" color="secondary" :labels="{ copy: getLang.homePage.copyCommand }" />
        </bc-container>
        <bc-container>
          <bc-btn tag="router-link" v-bind="pageLink('/getting-started/quick-start')" size="lg" roundness="full" color="secondary" elevation="md" :icon-right="$icons.arrowRight">{{ getLang.homePage.getStarted }}</bc-btn>
        </bc-container>
      </bc-container>
    </section>
    <!-- a glow in the library's colors following a mouse pointer, under the sections' content -->
    <span aria-hidden="true" :class="[`${baseCss}-spotlight`, spotlight.visible ? `${baseCss}-spotlight-visible` : null, 'absolute', 'overflow-hidden']">
      <!-- moved by a transform (eased, see the CSS); jump: placed at once when it appears, not glided in from its last place -->
      <span :class="[`${baseCss}-spotlight-glow`, spotlight.jump ? `${baseCss}-spotlight-jump` : null, 'absolute']" />
    </span>
  </bc-container>
</template>
<script>
import { marked } from 'marked'
import methods from '../mixins/methods.js'
import computed from '../mixins/computed.js'
import props from '../mixins/props.js'
import * as components from '../bcq-ui/components/index.js'
import * as directives from '../bcq-ui/directives/index.js'
import { linkComponentNames } from '../helpers/changelog-links.js'
import { toTerminalLines } from '../helpers/terminal-lines.js'

// the sparkline's color per UI color (it takes CSS colors, not UI color names); primary (black or white) gets the logo's green
const SPARKLINE_COLORS = {
  primary: '#42d392',
  secondary: '#8a8a8a',
  danger: '#e02e2a',
  info: '#4c85ff',
  discovery: '#9250f7',
  success: '#00a240',
  caution: '#ba8e00'
}

const SERIES_LENGTH = 40

// a local ISO date, days from today
const isoDate = days => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

// a random walk, so the line looks like traffic
const makeSeries = () => {
  let value = 40 + Math.random() * 20
  return Array.from({ length: SERIES_LENGTH }, () => {
    value = Math.max(5, Math.min(100, value + (Math.random() - 0.45) * 24))
    return Math.round(value * 100) / 100
  })
}

export default {
  name: 'PageIndex',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      baseCss: 'home',
      config: null,
      terminalLines: [],
      release: null,
      accent: 'primary',
      // the cursor glow: px from the page's top left
      spotlight: {
        visible: false,
        jump: false,
        x: 0,
        y: 0
      },
      form: {
        email: '',
        password: '',
        newsletter: true,
        sending: false,
        sent: false
      },
      mixer: {
        volume: 64,
        bass: 3,
        treble: -2
      },
      trip: [isoDate(3), isoDate(8)],
      series: makeSeries(),
      rating: 4.5,
      people: ['account', 'account-tie', 'account-cowboy-hat', 'account-music', 'account-school', 'account-heart'],
      chips: ['Vue 3', 'Vite', 'TypeScript', 'MIT'],
      taskTab: 1,
      tasks: [
        [true, true],
        [true, false],
        [false, false]
      ]
    }
  },
  computed: {
    componentCount () {
      return Object.keys(components).length
    },
    directiveCount () {
      return Object.keys(directives).length
    },
    stats () {
      const lang = this.getLang.homePage.stats
      return [
        { label: lang.components, value: this.componentCount },
        { label: lang.directives, value: this.directiveCount },
        { label: lang.themes, value: 2 },
        { label: lang.license, value: this.getConfig.license || 'MIT' }
      ]
    },
    repositoryUrl () {
      return this.getConfig.repository.url.replace('.git', '')
    },
    createCommand () {
      return 'npm create becquerel@latest'
    },
    spotlightStyle () {
      return {
        '--home-spotlight-x': `${this.spotlight.x}px`,
        '--home-spotlight-y': `${this.spotlight.y}px`
      }
    },
    // every UI color of the library
    accentItems () {
      return this.getUiColors
    },
    sparklineColor () {
      return SPARKLINE_COLORS[this.accent]
    },
    visitors () {
      return Math.round(this.series.reduce((sum, value) => sum + value, 0) * 13)
    },
    taskCount () {
      return this.tasks.flat().length
    },
    tasksDone () {
      return this.tasks.flat().filter(Boolean).length
    },
    // the pages per category, from route metadata only
    categories () {
      return this.getConfig.pageCategories.map(slug => ({
        slug,
        count: this.getRoutes.filter(route => route.category === slug && route.render).length
      }))
    }
  },
  mounted () {
    this.init()
  },
  beforeUnmount () {
    cancelAnimationFrame(this.spotlightFrame)
  },
  methods: {
    init () {
      this.getPageMeta('/index').then(data => {
        this.config = data.config
      })
      this.$http(`/code/install-bcq-ui-cli.md?${this.rnd()}`).then(response => {
        this.terminalLines = toTerminalLines(response.data)
      })
      this.loadRelease()
    },
    // the newest section of the release notes, its component names linked to their pages
    loadRelease () {
      this.$http(`/data/components-md/CHANGELOG.md?${this.rnd()}`).then(response => {
        const section = response.data.split(/^## /m)[1]
        if (!section) {
          return
        }
        const [heading, ...body] = section.split('\n')
        const match = heading.match(/\[([^\]]+)\]\s*-\s*(.+)/)
        const paths = this.getRoutes.filter(route => route.render !== false).map(route => route.path)
        this.release = {
          version: match ? match[1] : heading,
          date: match ? match[2].trim() : '',
          // the links get the trailing slash of every page url
          html: linkComponentNames(marked(body.join('\n')), paths).replace(/href="(\/[^"]*[^/"])" v-link/g, 'href="$1/" v-link')
        }
      })
    },
    // mouse only (a touch has no hover), once per animation frame
    onPointerMove ($event) {
      if ($event.pointerType !== 'mouse') {
        return
      }
      const { clientX, clientY } = $event
      cancelAnimationFrame(this.spotlightFrame)
      this.spotlightFrame = requestAnimationFrame(() => {
        const rect = this.$el.getBoundingClientRect()
        this.spotlight.jump = !this.spotlight.visible
        this.spotlight.x = Math.round(clientX - rect.left)
        this.spotlight.y = Math.round(clientY - rect.top)
        this.spotlight.visible = true
      })
    },
    // an internal link: the route for vue-router, the page url (with the trailing slash nginx serves) for crawlers and
    // new tabs, and v-link for the site's link handling
    pageLink (path) {
      return {
        to: path,
        href: `${path}${this.getConfig.addTrailingSlashToUrl ? '/' : ''}`,
        'v-link': ''
      }
    },
    createAccount () {
      this.form.sending = true
      this.form.sent = false
      setTimeout(() => {
        this.form.sending = false
        this.form.sent = true
      }, 1200)
    },
    shuffleSeries () {
      this.series = makeSeries()
    }
  }
}
</script>
<style>
.home
{
  --home-green: #42d392;
  --home-blue: #5f8bef;
  --home-gradient: linear-gradient(120deg, var(--home-green), var(--home-blue));
  --home-surface: rgba(0, 0, 0, 0.03);
  --home-border: rgba(0, 0, 0, 0.08);
  /* full width: the layout's main area pads its content (py-4 px-2) */
  margin: -1.5rem -0.5rem 0;
  isolation: isolate;
  position: relative;
}

/* above the sections' backgrounds, below their content */
.home .home-wrap
{
  position: relative;
  z-index: 1;
}

.home .home-spotlight
{
  inset: 0;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.4s;
  z-index: 0;
}

/* a layer centered on the pointer, its gradients drawn once: following the pointer is only a transform, eased */
.home .home-spotlight-glow
{
  background:
    radial-gradient(520px circle at 50% 50%, rgba(66, 211, 146, 0.16), transparent 60%),
    radial-gradient(760px circle at calc(50% + 180px) calc(50% + 120px), rgba(95, 139, 239, 0.14), transparent 60%);
  height: 1600px;
  left: -800px;
  top: -800px;
  transform: translate3d(var(--home-spotlight-x), var(--home-spotlight-y), 0);
  transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
  width: 1600px;
  will-change: transform;
}

.home .home-spotlight-jump
{
  transition: none;
}

.home .home-spotlight-visible
{
  opacity: 1;
}

.bc-app-theme-dark .home
{
  --home-surface: rgba(255, 255, 255, 0.04);
  --home-border: rgba(255, 255, 255, 0.1);
}

.home .home-wrap
{
  margin: 0 auto;
  max-width: 1180px;
  padding: 0 1.5rem;
}

/* hero */
.home .home-hero
{
  padding: 4.5rem 0 2.5rem;
}

.home .home-hero-grid
{
  background-image: linear-gradient(var(--home-border) 1px, transparent 1px), linear-gradient(90deg, var(--home-border) 1px, transparent 1px);
  background-size: 48px 48px;
  inset: 0;
  mask-image: radial-gradient(ellipse at 50% 30%, #000 0%, transparent 70%);
}

.home .home-hero-glow
{
  background: radial-gradient(closest-side, rgba(66, 211, 146, 0.35), transparent), radial-gradient(closest-side, rgba(95, 139, 239, 0.35), transparent);
  background-position: 30% 40%, 70% 30%;
  background-repeat: no-repeat;
  background-size: 50% 70%, 55% 75%;
  filter: blur(40px);
  inset: -10% -10% 30%;
  animation: home-glow 14s ease-in-out infinite alternate;
}

@keyframes home-glow
{
  from
  {
    transform: translate3d(-3%, 0, 0) scale(1);
  }

  to
  {
    transform: translate3d(3%, 2%, 0) scale(1.08);
  }
}

.home .home-logo
{
  filter: drop-shadow(0 12px 32px rgba(66, 211, 146, 0.45));
  height: 112px;
  width: 112px;
  animation: home-float 6s ease-in-out infinite;
}

@keyframes home-float
{
  50%
  {
    transform: translateY(-8px);
  }
}

.home .home-pill
{
  background: var(--home-surface);
  border: 1px solid var(--home-border);
  border-radius: 999px;
  color: inherit;
  padding: 0.3rem 0.8rem;
  text-decoration: none;
  backdrop-filter: blur(8px);
  transition: border-color 0.2s;
}

.home .home-pill:hover
{
  border-color: var(--home-green);
}

.home .home-title
{
  background: var(--home-gradient);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-size: clamp(2.6rem, 7vw, 4.75rem);
  letter-spacing: -0.03em;
  line-height: 1.05;
}

.home .home-tagline
{
  font-size: clamp(1.2rem, 2.6vw, 1.6rem);
}

.home .home-intro
{
  font-size: 1.05rem;
  line-height: 1.6;
  max-width: 680px;
}

/* three buttons of one size, as wide together as the terminal and the stats; one under the other on narrow screens */
.home .home-actions
{
  display: grid;
  gap: 0.75rem;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-left: auto;
  margin-right: auto;
  max-width: 620px;
}

/* a small font (three labels in a third of the terminal's width each), the height of a large button */
.home .home-actions .bc-btn
{
  justify-content: center;
  padding-bottom: 0.4rem;
  padding-top: 0.4rem;
  text-align: center;
  width: 100%;
}

@media (max-width: 800px)
{
  .home .home-actions
  {
    grid-template-columns: minmax(0, 1fr);
  }
}

.home .home-terminal
{
  max-width: 620px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.25);
}

.home .home-stats
{
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  max-width: 620px;
}

.home .home-stat
{
  background: var(--home-surface);
  border: 1px solid var(--home-border);
  border-radius: 12px;
  padding: 0.75rem;
}

.home .home-stat-value
{
  background: var(--home-gradient);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-size: 1.75rem;
}

/* sections */
.home .home-section
{
  padding: 4rem 0;
}

/* 56px between the sections' contents: the showcase follows the hero closely, the features (a tinted band: 32px
   inside it, 24px outside) the showcase, the categories and release notes the features */
.home .home-hero + .home-section
{
  padding-bottom: 1.5rem;
  padding-top: 1rem;
}

.home .home-hero + .home-section + .home-section
{
  padding-bottom: 2rem;
  padding-top: 2rem;
}

.home .home-hero + .home-section + .home-section + .home-section
{
  padding-top: 1.5rem;
}

.home .home-section-tinted
{
  background: var(--home-surface);
  border-bottom: 1px solid var(--home-border);
  border-top: 1px solid var(--home-border);
}

.home .home-section-title
{
  font-size: clamp(1.6rem, 3.5vw, 2.25rem);
  letter-spacing: -0.02em;
}

.home .home-section-text
{
  max-width: 600px;
}

.home .home-showcase-controls
{
  gap: 1rem 1.5rem;
}

.home .home-swatches
{
  gap: 0.75rem 0.5rem;
}

/* the captions differ in length: every swatch as wide as the longest, so the dots are evenly spaced */
.home .home-swatch
{
  min-width: 4.25rem;
}

.home .home-swatch-dot
{
  border-radius: 50%;
  font-size: 1.1rem;
  height: 2.25rem;
  transition: transform 0.2s, box-shadow 0.2s;
  width: 2.25rem;
}

.home .home-theme-switch
{
  background: none;
  border: none;
  color: inherit;
  font: inherit;
  padding: 0;
}

.home .home-swatch:hover .home-swatch-dot
{
  transform: scale(1.1);
}

/* the focus ring on the visible part (box-shadow: colors.css removes outlines) */
.home .home-swatch input:focus-visible + .home-swatch-dot,
.home .home-theme-switch:focus-visible .home-swatch-dot
{
  box-shadow: 0 0 0 2px var(--card-background-light), 0 0 0 4px currentColor;
}

.bc-app-theme-dark .home .home-swatch input:focus-visible + .home-swatch-dot,
.bc-app-theme-dark .home .home-theme-switch:focus-visible .home-swatch-dot
{
  box-shadow: 0 0 0 2px var(--card-background-dark), 0 0 0 4px currentColor;
}

/* the showcase cards: a bento grid */
.home .home-bento
{
  display: grid;
  align-items: stretch;
  gap: 1rem;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
}

.home .home-tile
{
  border: 1px solid var(--home-border);
  border-radius: 16px;
  transition: transform 0.3s, box-shadow 0.3s;
}

.home .home-tile:hover
{
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.12);
  transform: translateY(-3px);
}

@media (min-width: 960px)
{
  .home .home-tile-wide
  {
    grid-column: span 2;
  }
}

.home .home-tile-title
{
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 0.75rem;
}

.home .home-tile-number
{
  font-size: 2rem;
  line-height: 1.2;
}

.home .home-chips
{
  gap: 0.35rem;
}

/* features */
.home .home-features
{
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr));
}

.home .home-feature,
.home .home-category
{
  background: var(--card-background-light);
  border: 1px solid var(--home-border);
  border-radius: 16px;
  color: inherit;
  text-decoration: none;
  transition: border-color 0.2s, transform 0.2s;
}

.bc-app-theme-dark .home .home-feature,
.bc-app-theme-dark .home .home-category
{
  background: var(--card-background-dark);
}

.home .home-feature-link:hover,
.home .home-category:hover
{
  border-color: var(--home-green);
  transform: translateY(-2px);
}

/* square also as a flex item next to the category texts, which would squeeze it */
.home .home-feature-icon
{
  flex: 0 0 auto;
  background: var(--home-gradient);
  border-radius: 12px;
  color: #fff;
  font-size: 1.35rem;
  height: 2.5rem;
  width: 2.5rem;
}

.home .home-feature-title
{
  font-size: 1.05rem;
}

/* categories and release notes */
.home .home-explore
{
  display: grid;
  gap: 2rem;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
}

@media (max-width: 960px)
{
  .home .home-explore
  {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* two columns (one on phones); a last tile alone in its row takes the whole row */
.home .home-categories
{
  display: grid;
  gap: 0.75rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.home .home-category:last-child:nth-child(odd)
{
  grid-column: 1 / -1;
}

@media (max-width: 576px)
{
  .home .home-categories
  {
    grid-template-columns: minmax(0, 1fr);
  }
}

.home .home-category-count,
.home .home-more
{
  color: var(--home-green);
  text-decoration: none;
}

.home .home-release
{
  border: 1px solid var(--home-border);
  border-radius: 16px;
}

.home .home-release-version
{
  background: var(--home-gradient);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-size: 1.5rem;
}

.home .home-release-notes ul
{
  margin: 0;
  padding-left: 1.1rem;
}

.home .home-release-notes li
{
  margin-bottom: 0.5rem;
}

.home .home-release-notes a
{
  color: var(--home-green);
  font-weight: 600;
  text-decoration: none;
}

/* call to action */
.home .home-cta
{
  background: var(--home-gradient);
  color: #fff;
  padding: 4rem 0;
}

.home .home-command
{
  background: rgba(0, 0, 0, 0.25);
  border-radius: 999px;
  font-family: var(--font-family-monospace, monospace);
  padding: 0.25rem 0.25rem 0.25rem 0.5rem;
}

.home .home-command .bc-btn
{
  color: #fff;
}

@media (max-width: 576px)
{
  .home .home-wrap
  {
    padding: 0 1rem;
  }

  /* the colors and the theme switch on one line: the captions only for screen readers (still the names) */
  .home .home-showcase-controls,
  .home .home-swatches
  {
    flex-wrap: nowrap;
    gap: 0.25rem;
  }

  .home .home-swatch
  {
    min-width: 2.5rem;
  }

  .home .home-swatch-caption
  {
    clip: rect(0, 0, 0, 0);
    height: 1px;
    margin: -1px;
    overflow: hidden;
    position: absolute;
    white-space: nowrap;
    width: 1px;
  }

  .home .home-stats
  {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .home .home-hero
  {
    padding-top: 3rem;
  }
}

@media (prefers-reduced-motion: reduce)
{
  .home .home-hero-glow,
  .home .home-logo
  {
    animation: none;
  }

  .home .home-spotlight
  {
    display: none;
  }

  .home .home-tile,
  .home .home-feature,
  .home .home-category
  {
    transition: none;
  }
}
</style>
