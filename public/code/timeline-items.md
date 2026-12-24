// items prop
[{
  label: {
    date: String, // e.g. '2026', 'June 2026', 'June', etc.
    dateSize: String, // 'sm', 'md', 'lg', etc., check /content/typography (default 'sm')
    tagline: String,
    taglineSize: String, // 'sm', 'md', 'lg', etc., check /content/typography (default 'sm')
    icon: String // an icon in the marker, scaled with it (best with markerSize 'lg' or 'xl'), check /ui/icon
  },
  event: {
    text: String
  },
  barColor: String, // one of the UI colors for this item's segment of the bar (default: the bar-color prop), check /content/colors
  barStyle: String, // 'solid', 'dashed' or 'dotted' for this item's segment of the bar (default: the bar-style prop)
  filled: Boolean, // a filled or hollow marker for this item (default: the marker-filled prop)
  markerSize: String // 'xs' to 'xl' or a CSS length for this item's marker (default: the marker-size prop)
}]
