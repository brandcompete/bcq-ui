# Application Theme

Docs: https://bcq-ui.brandcompete.com/content/theme/

BCQ supports both light and dark themes, configured at the root application component - the [app](https://bcq-ui.brandcompete.com/content/app/). Most components automatically adapt based on the theme defined there. By default, the application uses the dark theme, but this can be easily changed by setting the `dark` prop of the [app](https://bcq-ui.brandcompete.com/content/app/) component to `false`. To let visitors switch between the two, use the [theme toggle](https://bcq-ui.brandcompete.com/ui/theme-toggle/).

If needed, you can customize the light and dark color definitions in the [variables.css](https://bcq-ui.brandcompete.com/content/css-variables/) file. Scrollbars follow the theme too, through its `--scrollbar-*` variables.
