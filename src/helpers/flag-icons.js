// the flag-icons stylesheet <bc-flag> needs: loaded only by the pages showing flags, once
export const FLAG_ICONS_CSS = 'https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.6.0/css/flag-icons.min.css'

export const loadFlagIcons = () => {
  if (!document.querySelector(`link[href="${FLAG_ICONS_CSS}"]`)) {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = FLAG_ICONS_CSS
    document.head.appendChild(link)
  }
}
