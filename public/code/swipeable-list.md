<bc-swipeable-list
  @action="Function"
  @swipe-left="Function"
  @swipe-right="Function"
  :clickable="Boolean"
  :close-on-action="Boolean"
  :disabled="Boolean"
  :divider="Boolean"
  elevation="String"
  :full-swipe="Boolean"
  :hoverable="Boolean"
  :inert="Boolean"
  max-height="String"
  :mouse-drag="Boolean"
  :swipe-left="Object|Array"
  :swipe-right="Object|Array"
  :trackpad-swipe="Boolean">
  <bc-swipeable-list-item
    v-for="item in items"
    :key="item.id"
    @action="Function"
    @swipe-left="Function"
    @swipe-right="Function"
    v-model:opened="String"
    :disabled="Boolean"
    href="String"
    :inert="Boolean"
    :swipe-left="Object|Array|Boolean"
    :swipe-right="Object|Array|Boolean"
    tag="String"
    to="String"
    :value="String|Number|Object">
    <!-- the content of a bc-list-item -->
    <bc-list-item-icon>
      <bc-icon :name="item.icon" />
    </bc-list-item-icon>
    <bc-list-item-content>
      <bc-list-item-content-title>{{ item.title }}</bc-list-item-content-title>
      <bc-list-item-content-sub-title>{{ item.subTitle }}</bc-list-item-content-sub-title>
    </bc-list-item-content>
  </bc-swipeable-list-item>
</bc-swipeable-list>

<!-- one action, or several: the first one is the outermost, which a full swipe runs -->
<bc-swipeable-list
  full-swipe
  :swipe-right="{ name: 'archive', label: 'Archive', icon: 'archive-outline', color: 'success' }"
  :swipe-left="[
    { name: 'delete', label: 'Delete', icon: 'delete-outline', color: 'danger' },
    { name: 'flag', label: 'Flag', icon: 'flag-outline', color: 'caution', variant: 'soft' }
  ]"
  @action="({ value, action }) => run(action.name, value)">
  <!-- ... -->
</bc-swipeable-list>
