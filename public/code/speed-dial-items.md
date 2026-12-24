// bc-speed-dial :items Array
[{
  action: String, // Action identifier that you can use with the @item-click event
  label: String, // the action's name: its tooltip, its name for screen readers and, with show-labels, its visible label
  icon: String, // Icon, check /ui/icon
  color: String, // Color, one of the UI colors with variants, check /content/colors
  variant: String, // Color variant, check /content/colors
  size: String, // size ('xs', 'sm', 'md', etc.)
  iconProvider: String, // icon provider, check /ui/icon
  elevation: String, // Shadow, check /content/elevation/
  roundness: String,
  class: [String, Array] // CSS classes for the action's button, e.g. for a brand color of your own
}]
