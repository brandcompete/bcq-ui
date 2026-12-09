<template>
  <bc-container :class="['p-4']">
    <!-- initials in the default slot -->
    <bc-container display="flex" :class="['align-items-center', 'gap-4', 'mb-4']">
      <bc-avatar v-for="person in people" :key="person.initials" :color="person.color" variant="soft">{{ person.initials }}</bc-avatar>
    </bc-container>
    <!-- icons and the solid variant -->
    <bc-container display="flex" :class="['align-items-center', 'gap-4', 'mb-4']">
      <bc-avatar icon="account" variant="solid" color="primary" />
      <bc-avatar icon="robot-outline" variant="solid" color="discovery" />
      <bc-avatar icon="domain" variant="outline" color="info" tile />
    </bc-container>
    <!-- images in several sizes -->
    <bc-container display="flex" :class="['align-items-center', 'gap-4']">
      <bc-avatar src="https://picsum.photos/seed/maria/200/200" size="32px" :border-width="1" />
      <bc-avatar src="https://picsum.photos/seed/jonas/200/200" size="48px" />
      <bc-avatar src="https://picsum.photos/seed/aiko/200/200" size="64px" color="success" :border-width="3" />
      <bc-avatar src="https://picsum.photos/seed/team/200/200" size="80px" tile elevation="lg" />
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      people: [
        { initials: 'MS', color: 'primary' },
        { initials: 'JK', color: 'success' },
        { initials: 'AT', color: 'caution' },
        { initials: 'LB', color: 'danger' }
      ]
    }
  }
}
</script>
