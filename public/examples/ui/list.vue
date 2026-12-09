<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <bc-list divider hoverable clickable elevation="sm">
          <bc-list-item v-for="contact in contacts" :key="contact.email" :disabled="contact.away" @click="selected = contact.name">
            <bc-list-item-icon>
              <bc-icon :name="contact.icon" />
            </bc-list-item-icon>
            <bc-list-item-content>
              <bc-list-item-content-title>{{ contact.name }}</bc-list-item-content-title>
              <bc-list-item-content-sub-title>{{ contact.email }}</bc-list-item-content-sub-title>
            </bc-list-item-content>
            <bc-list-item-icon>
              <bc-icon name="chevron-right" />
            </bc-list-item-icon>
          </bc-list-item>
        </bc-list>
        <p :class="['mt-2', 'opacity-70']">Selected: {{ selected || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <bc-list divider max-height="180px" elevation="sm">
          <bc-list-item v-for="link in links" :key="link.href" tag="a" :href="link.href" target="_blank" rel="noopener">
            <bc-list-item-content>
              <bc-list-item-content-title>{{ link.title }}</bc-list-item-content-title>
            </bc-list-item-content>
            <bc-list-item-icon>
              <bc-icon name="open-in-new" />
            </bc-list-item-icon>
          </bc-list-item>
        </bc-list>
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      selected: null,
      contacts: [
        { name: 'Anna Schmidt', email: 'anna.schmidt@example.com', icon: 'account' },
        { name: 'Lukas Weber', email: 'lukas.weber@example.com', icon: 'account-tie' },
        { name: 'Mia Fischer', email: 'mia.fischer@example.com', icon: 'account-clock', away: true },
        { name: 'Jonas Becker', email: 'jonas.becker@example.com', icon: 'account-star' }
      ],
      links: [
        { title: 'Vue.js', href: 'https://vuejs.org' },
        { title: 'Vite', href: 'https://vite.dev' },
        { title: 'Material Design Icons', href: 'https://pictogrammers.com/library/mdi/' },
        { title: 'MDN Web Docs', href: 'https://developer.mozilla.org' },
        { title: 'npm', href: 'https://www.npmjs.com' }
      ]
    }
  }
}
</script>
