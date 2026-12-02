The <code>icon</code> component renders a glyph from an icon font. It outputs an empty element (<code>&lt;i&gt;</code> by default)
with the classes <code>&lt;provider&gt; &lt;provider&gt;-&lt;name&gt;</code>, e.g. <code>mdi mdi-account</code> for
<code>name="account"</code>, sized in <code>em</code> with the <code>size</code> prop, so it scales with the surrounding text
and takes the current text color.

Our default icon font provider is <a href="https://pictogrammers.com/library/mdi/" rel="noopener" target="_blank">Material Design Icons</a> (<code>'mdi'</code>),
whose CSS (<code>@mdi/font</code>) is installed together with the library and has to be imported by your app (see the installation code sample).
You can use any other icon font with the same class pattern, such as <a href="https://fontawesome.com/" rel="noopener" target="_blank">Font Awesome</a>
(<code>'fa'</code>) or <a href="https://icons.getbootstrap.com/" rel="noopener" target="_blank">Bootstrap Icons</a> (<code>'bi'</code>):
load its CSS and set the <code>provider</code> prop to its prefix. Fonts that render icons from text ligatures (e.g. Google's Material Symbols)
are not supported, as the component has no content.

Set <code>tag</code> to render it as a link or another element, e.g. <code>tag="a"</code> with an <code>href</code>. Click on any icon
in the list below to copy its name.

Make sure you also check our <a href="/ui/svg-icon" v-link>svg-icon</a> component that uses sprites and allows you to 
add only the icons you need instead of including thousands of unused glyphs.
