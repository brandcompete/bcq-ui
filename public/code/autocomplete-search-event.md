<template>
  <!-- the app loads the suggestions: they are shown as they are (filter off), with the loading state meanwhile -->
  <bc-autocomplete
    v-model:value="product"
    label="Product"
    :items="products"
    :loading="loading"
    :filter="false"
    :item-text="item => item.title"
    @search="searchProducts" />
</template>
<script>
// DummyJSON's free demo data
const PRODUCTS_API = 'https://dummyjson.com/products/search'

export default {
  data () {
    return {
      product: '',
      products: [],
      loading: false,
      // the searches started: a slow answer to an older query must not replace a newer one
      requests: 0
    }
  },
  methods: {
    // emitted after the debounce with the trimmed text
    searchProducts (query) {
      const request = ++this.requests
      this.loading = true
      fetch(`${PRODUCTS_API}?limit=10&select=title,price&q=${encodeURIComponent(query)}`)
        .then(response => response.json())
        .then(data => {
          if (request === this.requests) {
            this.products = data.products || []
          }
        })
        .catch(() => {
          if (request === this.requests) {
            this.products = []
          }
        })
        .then(() => {
          if (request === this.requests) {
            this.loading = false
          }
        })
    }
  }
}
</script>
