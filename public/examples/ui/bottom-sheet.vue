<template>
  <bc-container :class="['p-4']">
    <bc-container display="flex" :class="['flex-wrap', 'gap-2', 'mb-4']">
      <bc-btn icon-left="share-variant" @click="shareVisible = true">Share</bc-btn>
      <bc-btn icon-left="map-marker" variant="outline" @click="detailsVisible = true">Store details</bc-btn>
    </bc-container>
    <p :class="['opacity-70']">Last action: {{ action || '-' }}</p>
    <!-- as tall as its content; drag the handle down, press Escape or click the backdrop to close it -->
    <bc-bottom-sheet v-model:visible="shareVisible" title="Share this product">
      <bc-container display="flex" :class="['flex-wrap', 'gap-2']">
        <bc-btn v-for="target in targets" :key="target.label" :icon-left="target.icon" variant="ghost" @click="share(target.label)">{{ target.label }}</bc-btn>
      </bc-container>
    </bc-bottom-sheet>
    <!-- snap points: drag between 40% and 90% of the screen height, or click the handle -->
    <bc-bottom-sheet v-model:visible="detailsVisible" v-model:snap="snap" :snap-points="['40%', '90%']" :dismiss-button="true" title="Downtown store">
      <p :class="['mb-2']">Open today 9:00 - 20:00 · {{ snap === 0 ? 'drag up for more' : 'fully open' }}</p>
      <p v-for="index in 12" :key="index" :class="['mb-2', 'opacity-70']">Opening hours, directions and reviews, line {{ index }}.</p>
      <template v-slot:footer>
        <bc-container display="flex" :class="['justify-content-end', 'gap-2']">
          <bc-btn variant="ghost" @click="detailsVisible = false">Close</bc-btn>
          <bc-btn icon-left="directions" @click="share('Directions'); detailsVisible = false">Directions</bc-btn>
        </bc-container>
      </template>
    </bc-bottom-sheet>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      shareVisible: false,
      detailsVisible: false,
      snap: 0,
      action: null,
      targets: [
        { label: 'Email', icon: 'email-outline' },
        { label: 'Message', icon: 'message-outline' },
        { label: 'Copy link', icon: 'link-variant' }
      ]
    }
  },
  methods: {
    share (target) {
      this.action = target
      this.shareVisible = false
    }
  }
}
</script>
