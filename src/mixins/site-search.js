// the docs site's search (bc-command-palette): every docs page plus links to GitHub and npm, shared by App.vue and
// the command palette demo page, so both list the same things
const siteSearch = {
  computed: {
    siteSearchItems () {
      const lang = this.getLang.siteSearch
      const config = this.getConfig
      const links = [{
        label: lang.github,
        value: config.repository.url.replace('.git', ''),
        icon: this.$icons.github,
        group: lang.links,
        keywords: ['repository', 'source', 'code', 'issues']
      }, {
        label: lang.npm,
        value: `https://www.npmjs.com/package/${config.name}`,
        icon: this.$icons.npm,
        group: lang.links,
        keywords: ['package', 'install']
      }]
      // route metadata only: a route's component is a lazy loader
      const pages = this.getRoutes.filter(route => route.render && route.meta && route.meta.pageTitle).map(route => ({
        label: this.removeForVue(route.meta.pageTitle),
        value: route.path,
        icon: route.icon,
        group: this.getLang[route.category] || lang.pages,
        keywords: route.meta.keywords || []
      }))
      return [...pages, ...links]
    }
  },
  methods: {
    // links open in a new tab, everything else is a page, whose item the site navigation then scrolls to
    onSiteSearchSelect (item) {
      const value = item.value
      if (/^https?:\/\//.test(value)) {
        window.open(value, '_blank', 'noopener')
      } else {
        this.$router.push(value).then(() => {
          this.$emitter.emit('site-navigation:show-route', value)
        })
      }
    }
  }
}

export default siteSearch
