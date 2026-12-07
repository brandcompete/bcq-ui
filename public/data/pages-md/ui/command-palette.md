The <code>command-palette</code> component is a <kbd>⌘</kbd> <kbd>K</kbd> / <kbd>Ctrl</kbd> <kbd>K</kbd> search dialog for jumping to
pages or running actions from the keyboard. Pass it a flat list of <code>items</code> (label, icon, group, keywords, description,
shortcut) and handle the <code>select</code> event; it filters while typing (accents and case ignored, matches highlighted,
optionally fuzzy), groups the results, and handles the arrow keys, Enter and Escape. The <code>shortcut</code> opens it from anywhere
on the page, and the <code>item</code>, <code>empty</code> and <code>footer</code> slots customize it. Try the demo: it searches this site.
