// the built-in tools of <bc-editor>, by name. kind decides how a tool is drawn and what it does:
// - toggle: a button of a non-exclusive btn-group, pressed while its format is on (command = an execCommand name)
// - align: a button of an exclusive btn-group (one alignment at a time)
// - action: a button that runs once (undo, indent, ...)
// - dialog: a button opening the link or image dialog
// - dropdown: the styles, fonts and zoom dropdowns
// - color: a button applying the current color plus a color picker choosing it
export const TOOLS = {
  undo: { kind: 'action', icon: 'undo', label: 'Undo', shortcut: 'mod+z', command: 'undo' },
  redo: { kind: 'action', icon: 'redo', label: 'Redo', shortcut: 'mod+shift+z', command: 'redo' },
  print: { kind: 'action', icon: 'printer-outline', label: 'Print', shortcut: 'mod+p' },
  // the clipboard: the browser handles the shortcuts itself (keys: shown, not bound)
  cut: { kind: 'action', icon: 'content-cut', label: 'Cut', keys: 'mod+x', command: 'cut' },
  copy: { kind: 'action', icon: 'content-copy', label: 'Copy', keys: 'mod+c', command: 'copy' },
  paste: { kind: 'action', icon: 'content-paste', label: 'Paste', keys: 'mod+v' },
  'paste-text': { kind: 'action', icon: 'clipboard-text-outline', label: 'Paste without formatting', keys: 'mod+shift+v' },
  zoom: { kind: 'dropdown', icon: 'magnify', label: 'Zoom' },
  fullscreen: { kind: 'toggle', icon: 'fullscreen', label: 'Full screen', shortcut: 'mod+shift+f' },
  style: { kind: 'dropdown', icon: 'format-header-pound', label: 'Text style' },
  font: { kind: 'dropdown', icon: 'format-font', label: 'Font' },
  size: { kind: 'dropdown', icon: 'format-size', label: 'Font size' },
  'line-height': { kind: 'dropdown', icon: 'format-line-spacing', label: 'Line height' },
  case: { kind: 'dropdown', icon: 'format-letter-case', label: 'Letter case' },
  bold: { kind: 'toggle', icon: 'format-bold', label: 'Bold', shortcut: 'mod+b', command: 'bold' },
  italic: { kind: 'toggle', icon: 'format-italic', label: 'Italic', shortcut: 'mod+i', command: 'italic' },
  underline: { kind: 'toggle', icon: 'format-underline', label: 'Underline', shortcut: 'mod+u', command: 'underline' },
  strike: { kind: 'toggle', icon: 'format-strikethrough', label: 'Strikethrough', shortcut: 'mod+shift+x', command: 'strikeThrough' },
  superscript: { kind: 'toggle', icon: 'format-superscript', label: 'Superscript', shortcut: 'mod+.', command: 'superscript' },
  subscript: { kind: 'toggle', icon: 'format-subscript', label: 'Subscript', shortcut: 'mod+,', command: 'subscript' },
  code: { kind: 'toggle', icon: 'code-tags', label: 'Inline code', shortcut: 'mod+e' },
  color: { kind: 'color', icon: 'palette-outline', label: 'Text color', command: 'foreColor' },
  highlight: { kind: 'color', icon: 'format-color-fill', label: 'Highlight color', command: 'hiliteColor' },
  'align-left': { kind: 'align', icon: 'format-align-left', label: 'Align left', shortcut: 'mod+shift+l', command: 'justifyLeft' },
  'align-center': { kind: 'align', icon: 'format-align-center', label: 'Center', shortcut: 'mod+shift+e', command: 'justifyCenter' },
  'align-right': { kind: 'align', icon: 'format-align-right', label: 'Align right', shortcut: 'mod+shift+r', command: 'justifyRight' },
  'align-justify': { kind: 'align', icon: 'format-align-justify', label: 'Justify', shortcut: 'mod+shift+j', command: 'justifyFull' },
  'bullet-list': { kind: 'toggle', icon: 'format-list-bulleted', label: 'Bulleted list', shortcut: 'mod+shift+8', command: 'insertUnorderedList' },
  'ordered-list': { kind: 'toggle', icon: 'format-list-numbered', label: 'Numbered list', shortcut: 'mod+shift+7', command: 'insertOrderedList' },
  outdent: { kind: 'action', icon: 'format-indent-decrease', label: 'Decrease indent', shortcut: 'mod+[', command: 'outdent' },
  indent: { kind: 'action', icon: 'format-indent-increase', label: 'Increase indent', shortcut: 'mod+]', command: 'indent' },
  link: { kind: 'dialog', icon: 'link-variant', label: 'Insert link', shortcut: 'mod+k' },
  characters: { kind: 'dialog', icon: 'omega', label: 'Special characters' },
  'horizontal-line': { kind: 'action', icon: 'minus', label: 'Horizontal line', command: 'insertHorizontalRule' },
  image: { kind: 'dialog', icon: 'image-outline', label: 'Insert image' },
  clear: { kind: 'action', icon: 'format-clear', label: 'Clear formatting', shortcut: 'mod+\\', command: 'removeFormat' }
}

// the text styles: one block tag each
export const STYLES = [
  { value: 'p', label: 'Normal' },
  { value: 'h1', label: 'Heading 1' },
  { value: 'h2', label: 'Heading 2' },
  { value: 'h3', label: 'Heading 3' },
  { value: 'h4', label: 'Heading 4' },
  { value: 'h5', label: 'Heading 5' },
  { value: 'h6', label: 'Heading 6' },
  { value: 'blockquote', label: 'Quote' },
  { value: 'pre', label: 'Code' }
]

// fonts found on every system; '' is the editor's own font
// font sizes; '' is the size of the text style (normal text, a heading, ...)
export const DEFAULT_SIZES = [
  { value: '', label: 'Default' },
  { value: '12px', label: '12' },
  { value: '14px', label: '14' },
  { value: '16px', label: '16' },
  { value: '18px', label: '18' },
  { value: '20px', label: '20' },
  { value: '24px', label: '24' },
  { value: '28px', label: '28' },
  { value: '32px', label: '32' },
  { value: '40px', label: '40' },
  { value: '48px', label: '48' }
]

// line heights, set on the paragraphs; '' is the text style's own
export const DEFAULT_LINE_HEIGHTS = [
  { value: '', label: 'Default' },
  { value: '1', label: '1' },
  { value: '1.15', label: '1.15' },
  { value: '1.5', label: '1.5' },
  { value: '2', label: '2' },
  { value: '2.5', label: '2.5' }
]

// the letter case dropdown: runs once, it changes the text itself (not a CSS text-transform)
export const LETTER_CASES = [
  { value: 'upper', label: 'UPPERCASE' },
  { value: 'lower', label: 'lowercase' },
  { value: 'title', label: 'Title Case' },
  { value: 'sentence', label: 'Sentence case' }
]

const capitalize = (text, pattern) => text.replace(pattern, (match, before, letter) => before + letter.toLocaleUpperCase())

export const changeCase = (text, kind) => {
  switch (kind) {
    case 'upper':
      return text.toLocaleUpperCase()
    case 'lower':
      return text.toLocaleLowerCase()
    case 'title':
      return capitalize(text.toLocaleLowerCase(), /(^|[\s\-–—/([{"'“„«‘])(\p{L})/gu)
    case 'sentence':
      return capitalize(text.toLocaleLowerCase(), /(^\s*|[.!?…]\s+)(\p{L})/gu)
    default:
      return text
  }
}

// the special characters dialog, by group
export const DEFAULT_CHARACTERS = [
  { label: 'Punctuation', items: ['–', '—', '…', '‘', '’', '“', '”', '„', '«', '»', '‹', '›', '•', '·', '§', '¶', '†', '‡', '¡', '¿', '′', '″', '\u00a0'] },
  { label: 'Currency', items: ['€', '£', '¥', '¢', '$', '₹', '₩', '₺', '₴', '₪', '₿', '¤'] },
  { label: 'Math', items: ['±', '×', '÷', '≠', '≈', '≤', '≥', '∞', '√', '∑', '∏', '∫', '∂', '∆', '∅', '∈', '∩', '∪', '°', '‰', '¹', '²', '³', '¼', '½', '¾'] },
  { label: 'Arrows', items: ['←', '→', '↑', '↓', '↔', '↕', '⇐', '⇒', '⇔', '↩', '↪'] },
  { label: 'Greek', items: ['α', 'β', 'γ', 'δ', 'ε', 'ζ', 'η', 'θ', 'λ', 'μ', 'ξ', 'π', 'ρ', 'σ', 'τ', 'φ', 'χ', 'ψ', 'ω', 'Γ', 'Δ', 'Θ', 'Λ', 'Π', 'Σ', 'Φ', 'Ψ', 'Ω'] },
  { label: 'Symbols', items: ['©', '®', '™', '✓', '✗', '★', '☆', '♥', '♦', '♣', '♠', '☀', '☎', '✉', '♪', '⚠'] }
]

export const DEFAULT_FONTS = [
  { value: '', label: 'Default' },
  { value: 'Arial, Helvetica, sans-serif', label: 'Arial' },
  { value: 'Verdana, Geneva, sans-serif', label: 'Verdana' },
  { value: 'Tahoma, Geneva, sans-serif', label: 'Tahoma' },
  { value: '"Trebuchet MS", Helvetica, sans-serif', label: 'Trebuchet MS' },
  { value: 'Georgia, serif', label: 'Georgia' },
  { value: '"Times New Roman", Times, serif', label: 'Times New Roman' },
  { value: '"Courier New", Courier, monospace', label: 'Courier New' }
]

// a toolbar item ('bold' or { name: 'bold', label: 'Fett' } or a user-defined tool) -> the full tool
// labels: translated tool names by tool name (the editor's labels.tools); a label on the item itself wins
export const resolveTool = (item, labels = {}) => {
  const own = typeof item === 'string' ? { name: item } : { ...item }
  const builtIn = TOOLS[own.name] || null
  const label = own.label || (labels && labels[own.name]) || (builtIn ? builtIn.label : own.name)
  return {
    ...(builtIn || { kind: 'action', icon: 'puzzle-outline' }),
    ...own,
    label,
    builtIn: Boolean(builtIn) && !own.action
  }
}

// the first family of a font-family value, unquoted and lowercase: compares 'Arial, sans-serif' with '"Arial"'
export const firstFontFamily = value => String(value || '').split(',')[0].trim().replace(/^["']|["']$/g, '').toLowerCase()
