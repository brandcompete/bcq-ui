<template>
  <!-- every page as a link, in rows drifting opposite ways (bc-marquee: paused on hover, still and scrollable while a
       link has the focus, only scrolling under reduced motion; its copies are hidden and inert) -->
  <nav :aria-label="label" :class="['page-marquee']">
    <bc-marquee v-for="(row, rowIndex) in rows" :key="rowIndex" :reverse="rowIndex % 2 === 1" :speed="speed">
      <ul :class="['page-marquee-list']">
        <li v-for="item in row" :key="item.path">
          <router-link v-bind="item.link" :class="['page-marquee-item', 'inline-flex', 'align-items-center', 'text-sm']">
            <bc-icon :name="item.icon" />
            <span>{{ item.title }}</span>
          </router-link>
        </li>
      </ul>
    </bc-marquee>
  </nav>
</template>
<script>
export default {
  name: 'PageMarquee',
  props: {
    // rows of { path, title, icon, link }
    rows: {
      type: Array,
      default () {
        return []
      }
    },
    label: {
      type: String,
      default: 'All pages'
    },
    // px per second
    speed: {
      type: Number,
      default: 60
    }
  }
}
</script>
<style>
.page-marquee
{
  position: relative;
  display: grid;
  gap: 0.75rem;
  padding: 0.5rem 0;
}

.page-marquee .page-marquee-list
{
  display: flex;
  gap: 0.75rem;
  list-style: none;
  margin: 0;
  padding: 0;
}

.page-marquee .page-marquee-item
{
  gap: 0.5rem;
  padding: 0.4rem 0.9rem;
  border: 1px solid var(--home-border, rgba(127, 127, 127, 0.25));
  border-radius: 999px;
  background: var(--home-surface, transparent);
  color: inherit;
  text-decoration: none;
  white-space: nowrap;
  transition: border-color 0.2s, background-color 0.2s;
}

.page-marquee .page-marquee-item:hover
{
  border-color: var(--home-green, currentColor);
}

.page-marquee .page-marquee-item:focus-visible
{
  box-shadow: 0 0 0 2px var(--home-green, currentColor);
}

.page-marquee .page-marquee-item .bc-icon
{
  opacity: 0.7;
}
</style>
