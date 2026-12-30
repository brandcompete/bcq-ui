// a shell session kept as text (public/code/install-bcq-ui-*.md) as bc-terminal lines: "$ " starts a command,
// "# " a comment, "✔" or "◆" (the scaffolder's own mark) a success line, anything else is output; empty lines are dropped
export const toTerminalLines = text => text.split('\n').filter(line => line.trim()).map(line => {
  if (line.startsWith('$ ')) {
    return line.slice(2)
  }
  if (line.startsWith('# ')) {
    return { type: 'comment', text: line }
  }
  if (line.startsWith('✔') || line.startsWith('◆')) {
    return { type: 'success', text: line }
  }
  return { text: line }
})
