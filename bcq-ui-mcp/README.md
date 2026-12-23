# bcq-ui-mcp

An [MCP](https://modelcontextprotocol.io/) server for AI coding assistants (Claude Code, Cursor, VS Code, Windsurf, ...)
working on apps built with [Becquerel UI](https://bcq-ui.brandcompete.com/) ([documentation](https://bcq-ui.brandcompete.com/getting-started/mcp-server/)). It answers from the reference of the
version **installed in your project** (`node_modules/@martin.ivanov.brandcompete/bcq-ui/lib/ai`), so the answers always
match your code, and it checks the templates the assistant writes.

## Setup

Claude Code, in the project's folder:

```sh
claude mcp add bcq-ui -- npx -y @martin.ivanov.brandcompete/bcq-ui-mcp
```

Other assistants take the same command in their MCP settings (`.cursor/mcp.json` in Cursor, under `servers` in VS
Code's `.vscode/mcp.json`):

```json
{
  "mcpServers": {
    "bcq-ui": {
      "command": "npx",
      "args": ["-y", "@martin.ivanov.brandcompete/bcq-ui-mcp"]
    }
  }
}
```

The server looks for the library in the `node_modules` of the folder the assistant runs in, or of a folder above it.
If the app is somewhere else (a monorepo), pass its folder: `--project ./apps/web` (or set `BCQ_UI_PROJECT`). Without
an installed library, or with one older than 3.23.0 (before the reference), it answers from the copy it was published
with and says so.

## Tools

| Tool | What it does |
|---|---|
| `list_components` | Every component and directive with a one-line summary; filter by purpose `tag` (inputs, pickers, overlays, data, ...) or `category` |
| `get_component` | A component's or directive's props (two-way ones as `v-model:<prop>`), events, slots, methods and a runnable example; takes `bc-data-table`, `BcDataTable`, `data-table` or `v-tooltip` |
| `search` | Finds pages by words: the component for a task ("date range") or the one with a prop or event |
| `get_guide` | Setup and conventions, theming, global defaults, the event bus, `this.$bcq`, date helpers, utility classes, colors, typography; lists them without a topic |
| `check_template` | Checks a template or `.vue` file against the installed version: unknown components, props and events, the plain `v-model` (the components bind `v-model:<prop>`) and `v-model:<prop>` on one-way props, with the closest real names |

The server also tells the assistant to run `check_template` on the templates it writes.

## Options

| Option | Description |
|---|---|
| `--project <folder>` | the app whose installed bcq-ui to answer from (default: the current folder; also `BCQ_UI_PROJECT`) |
| `--version` | print the version |
| `--help` | print the usage |

Requires Node.js 18 or later. MIT license.
