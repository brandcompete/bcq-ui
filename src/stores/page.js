import {
  defineStore
} from 'pinia'

export const PageStore = defineStore('page', {
  state: () => {
    return {
      page: null,
      // the sidebar's filter by purpose (a tag of src/helpers/page-tags.js, or null): set by the sidebar's dropdown and
      // toggled by the page title's tag buttons
      tagFilter: null
    }
  },
  actions: {
    setPageData (data) {
      this.page = data
    },
    getPageData () {
      return this.page
    },
    removePageData () {
      this.page = null
    },
    setTagFilter (tag) {
      this.tagFilter = tag || null
    }
  }
})
