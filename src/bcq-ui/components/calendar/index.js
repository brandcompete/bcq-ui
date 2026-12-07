import BcCalendar from './calendar.vue'

BcCalendar.install = (Vue) => {
  Vue.component(BcCalendar.name, BcCalendar)
}

export default BcCalendar
