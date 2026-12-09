<template>
  <bc-container :class="['p-4']">
    <!-- a string is a command, an object sets the line type -->
    <bc-terminal title="my-app" :lines="install" idle-prompt :class="['mb-4']" @copy="copied = $event" />
    <p :class="['mb-4', 'opacity-70']">Copied: {{ copied || '-' }}</p>
    <bc-terminal ref="deploy" :lines="deploy" :title-bar="false" height="140px" typing :typing-speed="25" @typing-end="finished++" />
    <bc-btn icon-left="replay" variant="outline" :class="['mt-2']" @click="$refs.deploy.restart()">Play again</bc-btn>
    <span :class="['ml-2', 'opacity-70']">Played {{ finished }} time(s)</span>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      copied: null,
      finished: 0,
      install: [
        { type: 'comment', text: '# create a project with Becquerel UI' },
        'npm create becquerel@latest my-app',
        { type: 'success', text: '✔ Project created in ./my-app' },
        'cd my-app && npm install',
        { text: 'added 42 packages in 4s' },
        'npm run dev'
      ],
      deploy: [
        './deploy.sh production',
        { text: 'pulling image app:3.9.1' },
        { type: 'warning', text: 'health check slow on web-2' },
        { type: 'success', text: 'web-1, web-2 and web-3 healthy' },
        { type: 'error', text: 'cdn purge failed, retrying' },
        { type: 'success', text: 'deploy finished' }
      ]
    }
  }
}
</script>
