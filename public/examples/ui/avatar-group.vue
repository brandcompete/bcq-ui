<template>
  <bc-container :class="['p-4']">
    <!-- limit shows the first avatars and a "+n" avatar for the rest -->
    <p :class="['text-sm', 'mb-2']">Project team</p>
    <bc-avatar-group :limit="4" :class="['mb-4', 'pl-4']">
      <bc-avatar v-for="person in team" :key="person" variant="soft" color="primary">{{ person }}</bc-avatar>
    </bc-avatar-group>
    <!-- the "+n" avatar has its own color, variant, size etc. -->
    <p :class="['text-sm', 'mb-2']">Reviewers</p>
    <bc-avatar-group :limit="3" limit-color="primary" limit-variant="solid" :class="['mb-4', 'pl-4']">
      <bc-avatar v-for="photo in photos" :key="photo" :src="`https://picsum.photos/seed/${photo}/200/200`" />
    </bc-avatar-group>
    <!-- a positive gap spaces them out instead of overlapping, limit-label formats the counter -->
    <p :class="['text-sm', 'mb-2']">Integrations</p>
    <bc-avatar-group :gap="8" :limit="4" :limit-label="count => `${count} more`" limit-font-size="xs" limit-tile>
      <bc-avatar v-for="icon in integrations" :key="icon" :icon="icon" tile color="secondary" />
    </bc-avatar-group>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      team: ['MS', 'JK', 'AT', 'LB', 'RC'],
      photos: ['maria', 'jonas', 'aiko', 'lena', 'omar', 'paul'],
      integrations: ['github', 'gitlab', 'slack', 'google-drive', 'dropbox', 'trello']
    }
  }
}
</script>
