// src/main.js of a project created with --no-auto-import: the options go to the app.use(BcqUi) already there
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
