// Import BCQ UI
// Copy variables.css from 'node_modules/@martin.ivanov.brandcompete/bcq-ui/lib/variables.css' to your 'src' folder, modify colors, etc. if needed,
// and import it BEFORE the BCQ UI styles
import '/your/path/to/variables.css'
import '@martin.ivanov.brandcompete/bcq-ui/style.css'
import BcqUi from '@martin.ivanov.brandcompete/bcq-ui'
// Import RecycleScroller, required by <bc-dropdown /> and <bc-data-table />
import { RecycleScroller } from 'vue-virtual-scroller'
import 'vue-virtual-scroller/dist/vue-virtual-scroller.css'
// Import mitt
import mitt from 'mitt'
// Import Material Design Icon font, required by <bc-icon />
import '@mdi/font/css/materialdesignicons.css'

// Add mitt event emitter to the global properties
app.config.globalProperties.$emitter = mitt() // Use as this.$emitter.on(event, data), this.$emitter.emit(event, data), etc.

// Register RecycleScroller globally, <bc-dropdown /> and <bc-data-table /> use it as <recycle-scroller />
app.component('RecycleScroller', RecycleScroller)

// use BCQ UI
app.use(BcqUi)
