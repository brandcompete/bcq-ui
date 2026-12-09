// lines prop: a string is a command (shown after the prompt), an object sets the type
[
  'npm install @martin.ivanov.brandcompete/bcq-ui',
  { type: 'output', text: 'added 3 packages in 2s' }, // type: 'command', 'output' (the default for objects), 'comment', 'success', 'warning' or 'error'
  { type: 'comment', text: '# start the dev server' },
  { type: 'command', text: 'npm run dev', prompt: '~/app $' }, // a command with its own prompt
  { type: 'success', text: 'ready in 312 ms\nLocal: http://localhost:5173/' } // line breaks are kept
]

// methods, through a template ref
this.$refs.terminal.restart() // plays the typing animation again
this.$refs.terminal.copy() // copies the commands, without prompts
