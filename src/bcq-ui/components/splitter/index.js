import BcSplitter from './splitter.vue'
import { withAppDefaults } from '../../utils/defaults.js'

// the app's defaults (app.use(BcqUi, { defaults })) for its props; pure: dropped from bundles that don't use it
export default /*#__PURE__*/ withAppDefaults(BcSplitter)
