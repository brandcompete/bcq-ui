<template>
  <bc-container :class="['p-4']">
    <bc-heading font-size="xl" font-weight="bold" :margin="['mb-4']" :divider-margin="['mt-2']">Account settings</bc-heading>
    <bc-heading :margin="['mb-2']" :divider-margin="['mt-1']">Profile</bc-heading>
    <p :class="['text-sm', 'mb-4']">Your name, photo and contact details.</p>
    <!-- without the divider, rendered as an h3 -->
    <bc-heading tag="h3" font-size="lg" :divider="false" :margin="['mb-2']">Notifications</bc-heading>
    <p :class="['text-sm', 'mb-4']">Choose which e-mails you receive.</p>
    <!-- a link, with the long text truncated -->
    <bc-container :style="{ maxWidth: '360px' }">
      <bc-heading tag="a" href="https://github.com" font-weight="medium" :divider-margin="['mt-1']">
        Connected accounts: GitHub, GitLab, Bitbucket and Azure DevOps
      </bc-heading>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample'
}
</script>
