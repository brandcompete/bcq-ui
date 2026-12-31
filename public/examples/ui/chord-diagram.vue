<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-4']">
      <bc-chord-diagram v-for="chord in chords" :key="chord.name" :name="chord.name" :frets="chord.frets" :fingers="chord.fingers" color="info" />
    </bc-container>
    <bc-container :class="['mt-4', 'flex', 'flex-wrap', 'gap-4']">
      <!-- frets from 10 up: separated by spaces, or an array -->
      <bc-chord-diagram ref="chord" name="Gm" frets="x 10 12 12 11 10" fingers="-13421" tuning="EADGBE" color="discovery" />
      <!-- a 7-string guitar -->
      <bc-chord-diagram name="Bm" frets="0x24432" fingers="--13421" tuning="BEADGBE" size="188px" color="danger" />
      <!-- a ukulele, lying down -->
      <bc-chord-diagram name="C (ukulele)" frets="0003" fingers="---3" tuning="GCEA" horizontal />
    </bc-container>
    <bc-btn variant="soft" :class="['mt-3']" @click="$refs.chord.download('gm', 'png')">Download Gm as PNG</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      chords: [
        { name: 'C', frets: 'x32010', fingers: '-32-1-' },
        { name: 'G', frets: '320003', fingers: '21---3' },
        { name: 'F', frets: '133211', fingers: '134211' }
      ]
    }
  }
}
</script>
