// lines prop: a string is a command (shown after the prompt), an object sets the type
[
  'npm create becquerel@latest my-app',
  { type: 'output', text: 'Project created in ./my-app' }, // type: 'command', 'output' (the default for objects), 'comment', 'success', 'warning' or 'error'
  { type: 'comment', text: '# start the dev server' },
  { type: 'command', text: 'npm run dev', prompt: '~/my-app $' }, // a command with its own prompt
  { type: 'success', text: 'ready in 312 ms\nLocal: http://localhost:5173/' } // line breaks are kept
]

// methods, through a template ref
this.$refs.terminal.restart() // plays the typing animation again
this.$refs.terminal.copy() // copies the commands, without prompts
