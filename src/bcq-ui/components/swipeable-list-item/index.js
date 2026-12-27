import BcSwipeableListItem from './swipeable-list-item.vue'
import { withAppDefaults } from '../../utils/defaults.js'

// the app's defaults (app.use(BcqUi, { defaults })) for its props; pure: dropped from bundles that don't use it
export default /*#__PURE__*/ withAppDefaults(BcSwipeableListItem)
