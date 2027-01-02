// the parts of a toolbar: injected, so they also work inside the app's own components and wrappers
export default {
  inject: {
    toolbar: {
      from: 'bcToolbar',
      default: null
    }
  },
  computed: {
    partPadding () {
      return this.toolbar ? this.toolbar.padding : ['py-1', 'px-2']
    }
  }
}
