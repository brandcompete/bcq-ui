// src/main.js of a project created with auto-import (the default): it has no app.use(BcqUi), so add BcqDefaults
import { BcqDefaults } from '@martin.ivanov.brandcompete/bcq-ui'

app.use(BcqDefaults, {
  locale: 'de-DE',
  defaults: {
    '*': { roundness: 'sm' }
  }
})
