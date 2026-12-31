<template>
  <bc-container :class="['p-4']">
    <bc-chmod v-model:value="mode" label="Permissions" file-name="deploy.sh" />
    <p :class="['my-3']">Mode: {{ mode }}</p>
    <!-- switchers, with the setuid, setgid and sticky bits -->
    <bc-chmod v-model:value="folderMode" label="Shared folder" control="switcher" special />
    <!-- only viewing: a mode as ls shows it -->
    <bc-chmod value="-rw-r-----" label="secrets.env" readonly :class="['mt-4', 'block']" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      mode: '755',
      folderMode: '1777'
    }
  }
}
</script>
