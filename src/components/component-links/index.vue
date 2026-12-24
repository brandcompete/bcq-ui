<template>
  <!-- the components a home page tile is built with, at its bottom below a divider, as links to their pages: "built with"
       for screen readers, then a list of links (names without bc-; ones without a page are left out) -->
  <div v-if="items.length" :class="['component-links', 'text-xs']">
    <bc-divider :class="['mb-2']" />
    <span :class="['sr-only']">{{ getLang.homePage.builtWith }}</span>
    <ul :class="['component-links-list', 'flex', 'flex-wrap', 'align-items-center', 'justify-content-center', 'm-0', 'p-0']">
      <li v-for="item in items" :key="item.name" :class="['component-links-item', 'inline-flex', 'align-items-center']">
        <router-link v-bind="item.link" :class="['component-links-link']">{{ item.name }}</router-link>
      </li>
    </ul>
  </div>
</template>
<script>
import computed from '../../mixins/computed.js'
import { findComponentPage } from '../../helpers/changelog-links.js'

export default {
  name: 'ComponentLinks',
  mixins: [
    computed
  ],
  computed: {
    items () {
      const paths = this.getRoutes.filter(route => route.render !== false).map(route => route.path)
      return this.names
        .map(name => ({ name, path: findComponentPage(name, paths) }))
        .filter(item => item.path)
        .map(item => ({
          ...item,
          // as pageLink() on the home page: the route, the crawlable url with the trailing slash, v-link
          link: {
            to: item.path,
            href: `${item.path}${this.getConfig.addTrailingSlashToUrl ? '/' : ''}`,
            'v-link': ''
          }
        }))
    }
  },
  props: {
    // component names without bc-, e.g. ['data-table', 'chip']
    names: {
      type: Array,
      default () {
        return []
      }
    }
  }
}
</script>
<style>
/* spacing is left to the page using it */
.component-links
{
  font-family: var(--font-family-monospace, monospace);
}

.component-links .component-links-list
{
  list-style: none;
  gap: 0 0.25rem;
}

/* a dot between the names, drawn (not text), so screen readers don't read it */
.component-links .component-links-item + .component-links-item::before
{
  content: '';
  display: inline-block;
  width: 3px;
  height: 3px;
  margin-right: 0.25rem;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.5;
}

/* underlined (dotted), so the links aren't told apart by color only; padding for a larger target */
.component-links .component-links-link
{
  padding: 0.15rem 0;
  border-radius: 2px;
  color: inherit;
  opacity: 0.75;
  text-decoration: underline dotted;
  text-underline-offset: 3px;
  transition: opacity 0.2s;
}

.component-links .component-links-link:hover,
.component-links .component-links-link:focus-visible
{
  opacity: 1;
  text-decoration-style: solid;
}

/* the focus ring as box-shadow (colors.css removes outlines) */
.component-links .component-links-link:focus-visible
{
  box-shadow: 0 0 0 2px currentColor;
}
</style>
