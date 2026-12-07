import BcCommandPalette from './command-palette.vue'

BcCommandPalette.install = (Vue) => {
  Vue.component(BcCommandPalette.name, BcCommandPalette)
}

export default BcCommandPalette
