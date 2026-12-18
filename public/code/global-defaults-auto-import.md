// main.js of an app with auto-import (no app.use(BcqUi)): the same options
import { BcqDefaults } from '@martin.ivanov.brandcompete/bcq-ui'

app.use(BcqDefaults, {
  locale: 'de-DE',
  defaults: {
    '*': { roundness: 'sm' }
  }
})
