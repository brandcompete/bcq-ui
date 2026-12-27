BCQ supports both light and dark themes, configured at the root application component - the <a href="/content/app" v-link>app</a>. 
Most components automatically adapt based on the theme defined there. By default, the application uses the dark theme, 
but this can be easily changed by setting the <code>dark</code> prop of the <a href="/content/app" v-link>app</a> component to <code>false</code>. To let visitors switch between the two, use the <a href="/ui/theme-toggle" v-link>theme toggle</a>.

If needed, you can customize the light and dark color definitions in the <a href="/content/css-variables" v-link>variables.css</a> file. Scrollbars follow the theme too, through its <code>--scrollbar-*</code> variables.
