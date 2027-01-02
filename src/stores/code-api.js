import {
  defineStore
} from 'pinia'

import { holdInPlace } from '../helpers/hold-in-place.js'

export const CODE_APIS = ['options', 'composition']

const STORAGE_KEY = 'code-api'

// source -> Promise of its Composition API version
const conversions = new Map()

// the API the site's code samples are shown in, one choice for all of them, kept for the visit
// (sessionStorage). The samples are written with the Options API; the converter (with its parser) is a separate chunk,
// loaded on the first use
export const CodeApiStore = defineStore('code-api', {
  state: () => {
    return {
      api: CODE_APIS.find(api => api === sessionStorage.getItem(STORAGE_KEY)) || CODE_APIS[0]
    }
  },
  actions: {
    // every sample of the page switches and gets longer or shorter: the clicked one stays in place, or the first one on
    // the screen (the header's icon)
    setApi (api, element) {
      const onScreen = Array.from(document.querySelectorAll('.syntax-highlight')).find(item => {
        const { top, bottom } = item.getBoundingClientRect()
        return bottom > 0 && top < window.innerHeight
      })
      holdInPlace(element || onScreen, () => {
        this.api = api
        sessionStorage.setItem(STORAGE_KEY, api)
      })
    },
    toggleApi () {
      this.setApi(CODE_APIS.find(api => api !== this.api))
    },
    // whether there is a component to convert; API sketches and plain scripts have none
    isConvertible (code) {
      return typeof code === 'string' && /^export default \{$/m.test(code)
    },
    // resolves with null for a sample that can't be converted
    convert (code) {
      if (!conversions.has(code)) {
        conversions.set(code, import('../helpers/composition-api.js')
          .then(({ toCompositionApi }) => toCompositionApi(code))
          .catch(error => {
            // e.g. the chunk didn't load: tried again next time
            console.error(error)
            conversions.delete(code)
            return null
          }))
      }
      return conversions.get(code)
    }
  }
})
