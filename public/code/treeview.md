<bc-treeview
  @update:active="Function"
  @update:opened="Function"
  @update:selected="Function"
  @item-click="Function"
  v-model:active="String|Number"
  v-model:opened="Array"
  v-model:selected="Array"
  :activatable="Boolean"
  :animated="Boolean"
  :checkboxes="Boolean"
  checkboxes-icon-checked="String"
  checkboxes-icon-indeterminate="String"
  checkboxes-icon-unchecked="String"
  color="String"
  :disabled="Boolean"
  icon-expand="String"
  icon-file="String"
  icon-folder-closed="String"
  icon-folder-open="String"
  icon-loading="String"
  icon-provider="String"
  indent="String"
  :inert="Boolean"
  :items="Array|Object"
  :labels="Object"
  :load-children="Function"
  :open-all="Boolean"
  :open-on-click="Boolean"
  roundness="String"
  search="String"
  selection-mode="String"
  :show-icon-file="Boolean"
  :show-icons="Boolean"
  size="String"
  variant="String">
  <!--
    every slot gets the same props for the node it renders:
      item      the node object from items, as you passed it (with any data of your own, e.g. item.size)
      value     the node's value (or its position, e.g. '0.2.1', when it has none), as used by the v-models
      level     its depth: 0 for the top-level nodes, 1 for their children, ...
      open      true while the folder is open (always false for a leaf)
      active    true for the active (highlighted) node, the one in v-model:active
      checked   true when its checkbox is checked (a folder: all of its leaves are)
      folder    true for a node with children (or a lazy node that hasn't loaded them yet)
      disabled  true when the node, or a folder it is in, is disabled
  -->
  <template v-slot:prepend="{ item, value, level, open, active, checked, folder, disabled }">
    <!--
      prepend: the space before the label, after the open/close toggle and the checkbox
      - without it, the node shows its icon: item.icon, else icon-folder-open/icon-folder-closed for a folder
        (depending on open) or icon-file for a leaf (with show-icon-file); nothing with show-icons off
      - with it, your content replaces that icon on every node, e.g. a status dot, an avatar or an icon per state
    -->
    <!--
      example: an icon per state, bigger for the active node, dimmed for disabled ones
      <bc-icon
        :name="folder ? (open ? 'folder-open' : 'folder') : 'file-document-outline'"
        :size="active ? 1.75 : 1.5"
        :class="['mx-1', disabled ? 'opacity-50' : null]"
      />
    -->
  </template>
  <template v-slot:label="{ item, folder }">
    <!--
      label: the node's text
      - without it, the node shows item.label, cut with "…" when too long (the full text as a tooltip), with the
        part matching search highlighted
      - with it, your content replaces the text and the highlight, e.g. a name with a badge
      - a click anywhere on the row makes the node active (and with open-on-click opens a folder): give links and
        buttons in here @click.stop to keep their clicks to themselves
    -->
    <!--
      example: the name in bold for folders, with the number of unread items (item.unread is your own data)
      <span :class="[folder ? 'font-bold' : null]">{{ item.label }}</span>
      <bc-chip v-if="item.unread" font-size="xs" :class="['ml-2']">{{ item.unread }}</bc-chip>
    -->
  </template>
  <template v-slot:append="{ item, folder }">
    <!--
      append: the end of the row, after the label (empty without it)
      - for extra information or actions per node, e.g. a file size, a counter or a menu button
      - as in the label slot, buttons here need @click.stop, or clicking them also makes the node active
    -->
    <!--
      example: a file's size, and a delete button for files (item.size and removeItem() are your own)
      <span v-if="item.size" :class="['text-xs', 'opacity-50', 'mr-2']">{{ item.size }}</span>
      <bc-btn v-if="!folder" icon="delete-outline" size="sm" variant="ghost" title="Delete" @click.stop="removeItem(item)" />
    -->
  </template>
</bc-treeview>

<!-- methods (via a ref) -->
this.$refs.tree.expandAll()
this.$refs.tree.collapseAll()
