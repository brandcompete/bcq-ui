<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['sticky', 'top-0', 'py-2', 'mb-2']" :style="{ zIndex: 1 }">
      <bc-chip color="info" variant="soft" :dismissible="false">Fully visible: {{ visibleList }}</bc-chip>
    </bc-container>
    <bc-grid>
      <bc-grid-col v-for="product in products" :key="product.id" :span="12" :md="6" :class="['p-2']">
        <!-- onIntersect runs whenever the card enters or leaves the viewport -->
        <bc-card v-intersect="{ onIntersect: $event => onIntersect($event, product.id) }" elevation="sm" :class="['transition-opacity', 'transition-duration-500', visible[product.id] ? 'opacity-100' : 'opacity-30']">
          <img :src="`https://picsum.photos/seed/${product.seed}/600/300`" :alt="product.name" :class="['w-full', 'block']" />
          <bc-card-text :class="['p-2']">{{ product.name }}</bc-card-text>
        </bc-card>
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      visible: {},
      products: ['Desk lamp', 'Armchair', 'Bookshelf', 'Coffee table', 'Floor rug', 'Wall clock', 'Plant pot', 'Side table'].map((name, index) => ({
        id: index + 1,
        name,
        seed: name.toLowerCase().replace(' ', '-')
      }))
    }
  },
  computed: {
    visibleList () {
      const ids = Object.keys(this.visible).filter(id => this.visible[id])
      return ids.length ? ids.map(id => this.products[id - 1].name).join(', ') : 'none'
    }
  },
  methods: {
    // $event: { entries, observer, isIntersecting, element }
    onIntersect ($event, id) {
      this.visible[id] = $event.isIntersecting
    }
  }
}
</script>
