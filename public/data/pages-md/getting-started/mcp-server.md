The Becquerel UI MCP server lets AI coding assistants ask the library about its components and check the templates
they write. It answers from the version installed in your project, so the props and events it names are the ones your
code can use, and it catches the mistakes assistants make most often with a component library: invented components,
props and events, and the plain <code>v-model</code>, which Becquerel's components don't support. It builds on the
reference for assistants described in <a href="/getting-started/ai-assistants" v-link>AI Coding Assistants</a>.

## Setup

The server is the npm package <code>@martin.ivanov.brandcompete/bcq-ui-mcp</code>, run with <code>npx</code>, so
there is nothing to install in the project. With Claude Code, run this in the project's folder:

<pre><code>claude mcp add bcq-ui -- npx -y @martin.ivanov.brandcompete/bcq-ui-mcp</code></pre>

Other assistants take the same command in their MCP settings: <code>.cursor/mcp.json</code> in Cursor,
<code>.vscode/mcp.json</code> in VS Code (there the key is <code>servers</code> instead of <code>mcpServers</code>),
the MCP settings of Windsurf, Zed and others:

<pre><code>{
  &quot;mcpServers&quot;: {
    &quot;bcq-ui&quot;: {
      &quot;command&quot;: &quot;npx&quot;,
      &quot;args&quot;: [&quot;-y&quot;, &quot;@martin.ivanov.brandcompete/bcq-ui-mcp&quot;]
    }
  }
}</code></pre>

It needs Node.js 18 or later. Restart the assistant (or reload its MCP servers) after adding it.

## Tools

The server gives the assistant five tools, and tells it to read a component before using it and to run
<code>check_template</code> on every template it writes:

- <code>list_components</code>: every component and directive with a one-line summary, filtered by purpose (inputs,
  pickers, overlays, data, feedback, navigation, ...) or category if wanted
- <code>get_component</code>: the props (two-way ones as <code>v-model:&lt;prop&gt;</code>), events, slots and methods of a
  component or directive, and a runnable example; it takes <code>bc-data-table</code>, <code>BcDataTable</code> or
  <code>data-table</code>, and sub-components such as <code>bc-card-title</code> lead to their parent's page
- <code>search</code>: finds the component for a task (&quot;date range&quot;, &quot;drag to reorder&quot;) or the one with a
  prop or event, with the matching lines of each page
- <code>get_guide</code>: setup and conventions, the <a href="/api/theme-builder" v-link>theme builder</a>,
  <a href="/api/global-defaults" v-link>global defaults</a>, the <a href="/api/event-bus" v-link>event bus</a>,
  <code>this.$bcq</code>, the date helpers, <a href="/content/utility-css-classes" v-link>utility classes</a>, colors,
  typography and more
- <code>check_template</code>: checks a template or a whole <code>.vue</code> file against the installed library

## Checking templates

<code>check_template</code> reads the template with Vue's own parser and looks at every <code>bc-*</code> component in
it. It reports, with the line and the closest real names:

- components that don't exist (<code>&lt;bc-dropdwn&gt;</code>, did you mean <code>bc-dropdown</code>?)
- props that don't exist; when a real prop is close (<code>colour</code>, did you mean <code>color</code>?) as an error,
  otherwise as a warning, since unknown attributes land on the component's root element
- events the component doesn't emit (DOM events such as <code>@click</code> are fine)
- the plain <code>v-model</code>, with the bindings to use instead (<code>v-model:value</code>)
- <code>v-model:&lt;prop&gt;</code> on a prop that doesn't exist or isn't two-way

A template using <code>&lt;bc-text-field v-model=&quot;name&quot; /&gt;</code> and
<code>&lt;bc-btn colour=&quot;primary&quot;&gt;</code> gets:

<pre><code>Checked 2 Becquerel UI component tags against the installed bcq-ui 3.30.0: 2 errors, 0 warnings.

- line 2 error: &lt;bc-text-field&gt; doesn't support the plain v-model: Becquerel UI binds named props (v-model:&lt;prop&gt;). Use v-model:value.
- line 3 error: &lt;bc-btn&gt; has no prop `colour`. Did you mean `color`?
Props, events and slots of a component: get_component('&lt;tag&gt;').</code></pre>

Global attributes (<code>class</code>, <code>id</code>, <code>aria-*</code>, <code>data-*</code>, ...), directives such as
<code>v-tooltip</code> and dynamic names are not checked.

## Which version it answers from

The server looks for <code>@martin.ivanov.brandcompete/bcq-ui</code> in the <code>node_modules</code> of the folder the
assistant runs in, or of a folder above it, and answers from that version's reference. After an update it switches to
the new version by itself. Every answer says which version it comes from.

If the app is somewhere else, for example in a monorepo, pass its folder: <code>--project ./apps/web</code> (or set
<code>BCQ_UI_PROJECT</code>). Without an installed library, or with one older than 3.23.0, which came before the
reference, it answers from the reference of the version it was published with, and says so.
