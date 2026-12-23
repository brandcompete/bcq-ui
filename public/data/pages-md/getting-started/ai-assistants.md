Becquerel UI ships a reference written for AI coding assistants such as Claude Code, Cursor or Copilot, so they
write code that uses the library the way it is meant to be used: its components instead of hand-made ones, named
<code>v-model</code> bindings, existing utility classes instead of invented ones.

## What the package contains

The reference is in <code>node_modules/@martin.ivanov.brandcompete/bcq-ui/lib/ai/</code>, generated from this
website for each version, so it always matches the installed library:

- <code>README.md</code>: the setup, the app-level components (<code>&lt;bc-app&gt;</code>, <code>&lt;bc-layout&gt;</code>,
  the tooltip, snackbar and context menu driven through the event bus), the conventions (named <code>v-model</code>
  bindings, icons, colors, variants and sizes, translations through <code>labels</code>, form validation, utility
  classes) and an index of every component and directive
- one file per component, e.g. <code>data-table.md</code>: its props, events, slots and methods, and a runnable
  example; directives as <code>v-&lt;name&gt;.md</code>
- <code>utility-css-classes.md</code>: every utility CSS class of the library

## New projects

Projects created with <code>create becquerel</code> (see <a href="/getting-started/quick-start" v-link>Quick Start</a>)
come with an <code>AGENTS.md</code> pointing the assistant at the reference and listing the most important rules, which
assistants such as Cursor, Copilot and Codex read on their own. For Claude Code there is a <code>CLAUDE.md</code>
importing both <code>AGENTS.md</code> and the reference's <code>README.md</code>, so every session starts with the
conventions and the index of the components loaded (about 6,000 tokens); the component files are read when needed.

## Existing projects

Add a line like this to the project's <code>AGENTS.md</code> or <code>CLAUDE.md</code> (create the file in the
project's root folder if there is none):

<pre><code>Before writing UI code, read node_modules/@martin.ivanov.brandcompete/bcq-ui/lib/ai/README.md
and the file of each Becquerel UI component you use.</code></pre>

With Claude Code you can import the reference's <code>README.md</code> into <code>CLAUDE.md</code> instead, so it is
loaded at the start of every session rather than read when Claude follows the line above:

<pre><code>@node_modules/@martin.ivanov.brandcompete/bcq-ui/lib/ai/README.md</code></pre>

The reference arrived in version 3.23.0; update the library first if it is older.

## MCP server

Assistants that support the Model Context Protocol (Claude Code, Cursor, VS Code and others) can also ask the library
instead of reading its files, and have the templates they write checked:
<a href="/getting-started/mcp-server" v-link>the MCP server</a> answers from this same reference of the installed
version and reports invented components, props and events before you see the code. One command sets it up.
