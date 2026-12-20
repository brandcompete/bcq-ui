# `<bc-context-menu>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-context-menu>` is one instance in the app (`src/App.vue`), opened with `$emitter.emit('bc-context-menu:show', config)` (`config.$event` is the pointer event; clicked items emit their `item.event.name` with `{item, $event}`). The menu is a `<bc-popover trigger="manual">` anchored to an invisible `position: fixed` 0x0 span moved to the pointer (`point`); an open menu closes first and reopens a tick later at the new point. A capture-phase window `scroll` listener, only while open, closes it (scrolling inside the menu doesn't): the anchor is a fixed point, the menu would drift away from what was clicked.
