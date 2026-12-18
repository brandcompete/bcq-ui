import { createApp } from 'vue'
import { RecycleScroller } from 'vue-virtual-scroller'
import BcqUi from '@martin.ivanov.brandcompete/bcq-ui'

// Becquerel UI theme variables (colors, fonts, etc.). Customize them in ./styles/variables.css.
// They must be imported BEFORE the Becquerel UI styles.
import './styles/variables.css'
import '@martin.ivanov.brandcompete/bcq-ui/style.css'
// Material Design Icons, used by <bc-icon />
import '@mdi/font/css/materialdesignicons.css'
// RecycleScroller styles, used by <bc-dropdown /> and <bc-data-table />
import 'vue-virtual-scroller/dist/vue-virtual-scroller.css'

import App from './App.vue'

const app = createApp(App)

// <bc-dropdown /> renders its options and <bc-data-table /> its rows with <recycle-scroller />
app.component('RecycleScroller', RecycleScroller)

app.use(BcqUi)

app.mount('#app')
