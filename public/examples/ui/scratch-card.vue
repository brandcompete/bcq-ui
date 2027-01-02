<template>
  <bc-container :class="['p-4']">
    <bc-scratch-card ref="card" v-model:revealed="revealed" color="discovery" :class="['example-card']" @start="loadPrize" @progress="percent = $event" @reveal="$bcq.confetti()">
      <bc-container :class="['p-4', 'text-center']">
        <p :class="['m-0', 'text-3xl', 'font-bold']">{{ prize }}</p>
        <p :class="['m-0', 'mt-2', 'opacity-70']">your discount</p>
      </bc-container>
    </bc-scratch-card>
    <p :class="['my-3']">{{ revealed ? 'Revealed' : `${percent}% scratched off` }}</p>
    <bc-btn icon-left="refresh" @click="again">New card</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      percent: 0,
      prize: '…',
      revealed: false
    }
  },
  methods: {
    // for real prizes ask your server here, so nobody finds them in the page before
    loadPrize () {
      const prizes = ['5 %', '10 %', '20 %', '50 %']
      this.prize = prizes[Math.floor(Math.random() * prizes.length)]
    },
    again () {
      this.percent = 0
      this.prize = '…'
      this.$refs.card.reset()
    }
  }
}
</script>
<style>
.example-card
{
  max-width: 20rem;
}
</style>
