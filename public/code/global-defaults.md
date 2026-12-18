// main.js
import { createApp } from 'vue'
import BcqUi from '@martin.ivanov.brandcompete/bcq-ui'
import App from './App.vue'

const app = createApp(App)
app.use(BcqUi, {
  // every calendar, date/time picker, number field, ... unless the tag sets one
  locale: 'de-DE',
  // validation messages of every field
  ruleMessages: {
    required: 'Pflichtfeld',
    email: 'Keine gültige E-Mail-Adresse',
    minLength: 'Mindestens {minLength} Zeichen'
  },
  defaults: {
    // every component with these props
    '*': { roundness: 'sm' },
    // one component: PascalCase or kebab-case names, camelCase or kebab-case props
    BcBtn: { elevation: 'none' },
    'bc-text-field': { size: 'md', clearable: true },
    // merged under a tag's own labels
    BcConfirmDialog: { labels: { confirm: 'OK', cancel: 'Abbrechen' } },
    BcCalendar: { labels: { prev: 'Vorheriger Monat', next: 'Nächster Monat' } }
  }
})
app.mount('#app')
