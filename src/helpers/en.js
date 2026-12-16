const en = {
  home: 'Home',
  planned: 'What\'s Coming',
  existing: 'New Features, Improvements and Bugfixes',
  pageLinks: 'On This Page',
  related: 'Related Pages',
  pagination: 'Previous and Next Page',
  documentation: 'Documentation',
  topOfThePage: 'Top',
  scales: 'font-size',
  weights: 'font-weight',
  content: 'Content, Style and Color',
  previewOnDarkLightBackground: 'Dark Theme',
  ui: 'UI Components',
  randomComponent: 'Random Component or Directive',
  forms: 'Form Components',
  directives: 'Directives',
  checked: 'Checked',
  value: 'Value',
  sitemap: 'Sitemap',
  indeterminate: 'indeterminate',
  props: 'Props',
  slots: 'Slots',
  size: 'Size',
  color: 'Color',
  variant: 'Variant',
  events: 'Events',
  methods: 'Methods',
  method: 'Method',
  name: 'Name',
  type: 'Type',
  required: 'Required',
  defaultValue: 'Default Value',
  description: 'Description',
  event: 'Event',
  returns: 'Return Value',
  pageData: 'Page Data',
  search: 'Search Documentation...',
  colorSwatches: 'Colors with Modifiers',
  viewCssClassNames: 'View CSS Classes',
  uiColors: 'UI Colors with Variants',
  validation: 'Validation',
  validationIdle: 'Submit to check every field, or focus out of a field to check it',
  reset: 'Reset',
  submit: 'Submit',
  firstName: 'Name',
  lastName: 'Surname',
  city: 'City',
  mainLanguage: 'Main Programming Language',
  yearsOfExperience: 'Years of Experience',
  hourlyRate: 'Hourly Rate',
  team: 'Team',
  workMode: 'Work Mode',
  email: 'Email',
  phoneNumber: 'Phone Number',
  birthday: 'Birthday',
  callbackTime: 'Callback Time',
  verificationCode: 'Verification Code',
  skills: 'Skills',
  rating: 'Rate your experience',
  message: 'Message',
  coverLetter: 'Cover Letter',
  agreeToTos: 'Agree to terms of service',
  subscribeToMailingList: 'Subscribe to mailing list',
  favoriteColor: 'Favorite Color',
  frameworks: 'Favorite Framework',
  tools: 'Tools You Use',
  contactMethod: 'Preferred Contact',
  vacation: 'Vacation',
  toggleVisibility: 'Visible',
  toggleIcon: 'Icon',
  toggleLightDarkTheme: 'Toggle Dark/Light Theme',
  dismissible: 'Dismissible',
  noDocumentationFound: 'Nothing found',
  tryDifferentSearch: 'Try a different search',
  noIconsFound: 'No icons found',
  theme: 'Theme',
  age: 'Age',
  paragraphs: 'Paragraphs',
  copy: 'Copy',
  openInStackBlitz: 'Open in StackBlitz',
  stackBlitzDescription: title => `A runnable Becquerel UI example: ${title}`,
  animation: 'Animation',
  copiedToClipboard: 'Copied to clipboard',
  copyBtnTextSources: 'Where the text comes from',
  twelveColumnGrid: '12 Column Grid',
  responsiveGrid: 'Responsive Grid (Resize the Viewport)',
  clickToViewRipple: 'Click to View Ripple',
  workingHours: 'Preferred Working Hours',
  tooltip: 'Tooltip',
  theBcBtn: 'The bc-btn component is just a normal HTML button on steroids',
  hoverToShowTooltip: 'Hover to Show Tooltip',
  hideDialogBoxManually: 'Click <span class="underline">here</span> to close the dialog box in case you set <code>dismiss-button</code> to <code>false</code>, while <code>persistent</code> is <code>true</code> or <code>title-bar</code> is <code>false</code>',
  componentHasSubComponents: 'This component has required sub-components. Use the dropdown on the right to view their documentation.',
  siteWorkInProgress: 'BCQ3 and this website are still under development. Some documentation, code samples, and demos are not yet available, but they will be added progressively. We appreciate your patience.',
  colorAndVariantCanBeSetPerBcCardSubComponent: '* Note that the <code>color</code> and <code>variant</code> props can be set per subcomponent, although for this demo we set them only to <code>&lt;bc-card-title /&gt;</code></code>',
  view: 'View',
  addToCart: 'Add To Cart',
  noFlagsFound: `No flags found...`,
  toolbarTitle: 'Demo Configurator',
  componentIsRequired: 'Component is always included',
  customBundler: 'Custom Bundler',
  bundleCode: 'Get Code',
  searchComponents: 'Search Components...',
  consoleMessages: 'New Console Messages',
  terminalInteractive: 'Interactive mode',
  tabsManyTabs: 'Many tabs: scroll buttons when they don\'t fit',
  clearConsole: 'Clear Console',
  clearConsoleOnPathChange: 'clear on path change',
  online: 'Online',
  offline: 'Offline',
  share: 'Share BCQ3',
  rightClickTableHeaders: 'Right click on table headers to hide/show columns',
  cssVariablesEditor: 'Variables Editor',
  download: 'Download',
  viewPageOnGitHub: 'View page on GitHub',
  viewSourceOnGitHub: 'View source on GitHub',
  cssVariablesEditorInfo: 'This is a visual editor for the variables.css file of Becquerel UI. You can modify the file and then download and replace the one in your project.',
  skipToContent: 'Skip to content',
  backToTop: 'Back to top',
  homePage: {
    whatsNew: 'What\'s new',
    tagline: 'A Vue 3 Component Library',
    intro (components, directives) {
      return `${components} accessible components and ${directives} directives, utility CSS classes, light and dark themes, TypeScript types and a project scaffolder. Built and used every day at brandcompete, and this whole site runs on it.`
    },
    getStarted: 'Get started',
    browseComponents: 'Browse components',
    createProject: 'Create a project',
    stats: {
      components: 'components',
      directives: 'directives',
      themes: 'themes',
      license: 'license'
    },
    showcaseTitle: 'Everything here is live',
    showcaseText: 'Not screenshots: these are the real components. Pick a color, switch the theme, type, drag and click.',
    accent: 'Color',
    theme: 'theme',
    signUp: 'Create an account',
    email: 'Email',
    password: 'Password',
    newsletter: 'Send me the release notes',
    createAccount: 'Create account',
    accountCreated: 'Done, nothing was sent anywhere',
    volume: 'Volume',
    output: 'Output',
    bass: 'Bass',
    treble: 'Treble',
    schedule: 'Plan a trip',
    traffic: 'Traffic this week',
    visitors: 'Visitors',
    rating: 'Rate the library',
    tasks: 'Tasks',
    taskTabs: ['Design', 'Build', 'Ship'],
    taskItems: [
      ['Pick the colors', 'Sketch the screens'],
      ['Scaffold the project', 'Wire up the forms'],
      ['Run the build', 'Publish the release']
    ],
    featuresTitle: 'Why Becquerel UI',
    features: [{
      icon: 'accessibility',
      title: 'Accessible by default',
      text: 'WAI-ARIA patterns, full keyboard support, focus management and screen reader announcements in every component.'
    }, {
      icon: 'treeShaking',
      title: 'Import only what you use',
      text: 'Register everything with one line, or let the resolver import just the components your templates use.',
      to: '/getting-started/quick-start'
    }, {
      icon: 'typescript',
      title: 'Typed, in every editor',
      text: 'TypeScript types for every component and prop, plus web-types for WebStorm and other JetBrains IDEs.',
      to: '/getting-started/quick-start'
    }, {
      icon: 'robot',
      title: 'Ready for AI assistants',
      text: 'The package ships a reference written for coding assistants, so they use the components the right way.',
      to: '/getting-started/ai-assistants'
    }, {
      icon: 'theme',
      title: 'Themeable',
      text: 'Light and dark themes out of the box; colors, fonts and sizes are CSS variables you can edit visually.',
      to: '/content/css-variables'
    }, {
      icon: 'validation',
      title: 'Forms with validation',
      text: 'Shared rules for every field, async checks and a form that focuses the first invalid field for you.',
      to: '/forms/async-form'
    }, {
      icon: 'css',
      title: 'Utility CSS classes',
      text: 'Spacing, flexbox, grid, typography, colors and elevation classes, so layouts need no CSS of their own.',
      to: '/content/utility-css-classes'
    }, {
      icon: 'rocket',
      title: 'A project in one command',
      text: 'npm create becquerel sets up Vite, the library and optionally a router, Pinia, axios and TypeScript.',
      to: '/getting-started/project-configurator'
    }],
    exploreTitle: 'Explore the library',
    categoryTexts: {
      'getting-started': 'Install, set up a project, work with AI assistants and see what is new.',
      content: 'Layout, typography, colors, CSS variables and utility classes.',
      ui: 'Buttons, cards, dialogs, tables, tabs, pickers and much more.',
      forms: 'Text fields, pickers, selects, sliders and validation.',
      directives: 'Tooltips, ripples, scroll locking, resizing and more.'
    },
    pages (count) {
      return `${count} ${count === 1 ? 'page' : 'pages'}`
    },
    allReleaseNotes: 'All release notes',
    ctaTitle: 'Start building',
    ctaText: 'One command gives you a running Vue 3 project with Becquerel UI set up.',
    copyCommand: 'Copy the command'
  },
  siteSearch: {
    open: 'Search',
    placeholder: 'Search pages…',
    noResults: 'Nothing found',
    pages: 'Pages',
    links: 'Links',
    github: 'Becquerel UI on GitHub',
    npm: 'Becquerel UI on npm'
  },
  codeFiles: {
    'bcq-commands': 'Development commands',
    'component-tags': 'Vue component (all slots, events and props, including optional)',
    'runnable-example': 'Runnable example',
    'autocomplete-load-items': 'Loading suggestions from a server with load-items',
    'autocomplete-search-event': 'Loading suggestions yourself with the search event',
    'pull-to-refresh-fetch': 'Refreshing data from a server',
    'axios-interceptors': 'Running the bar from axios interceptors and router navigations',
    'validation-rules': 'Validation rules',
    'validation-demo': 'The code of this demo',
    'validation-async-rule': 'Checking a value on a server (async rule)',
    'terminal-lines': 'Lines and methods',
    'notification-configuration': 'Notification config',
    'notification-showing-a-message': 'Showing a notification',
    'snackbar-message-configuration': 'Snackbar message configuration',
    'sending-a-message-to-snackbar': 'Showing a snackbar message',
    'directive': 'Using the directive',
    'tooltip-show-hide': 'Showing and hiding the tooltip',
    'treeview-items-config': 'Treeview items configuration',
    'using-the-directive': 'Using the directive',
    'intersect-callback': 'Intersect callback',
    'intersect-config': 'Intersect configuration',
    'flag-cdn': 'Include from CDN in your index.html',
    'flag-js-module': 'Import as a JavaScript module in your main.js',
    'context-menu-items': 'Context menu items config',
    'context-menu-show': 'Show context menu',
    'context-menu-subscribe': 'Subscribe to the custom item(s) event',
    'split-btn-items': 'Split button items array',
    'dropdown-items': 'Dropdown items array',
    'timeline-items': 'Timeline items array',
    'speed-dial-items': 'Speed Dial items array',
    'data-table-headers-items-visible-columns': 'Headers, Items and Visible Columns Props',
    'svg-icon-sprite': 'Example of SVG icon sprite component to use with <code>&lt;bc-svg-icon /&gt;</code>',
    'btn-group-buttons': 'Button group <code>buttons</code> prop array'
  },
  'getting-started': 'Getting Started',
  onlineStatus (online) {
    return `You are currently ${online ? 'online' : 'offline'}`
  },
  bcTextFieldLabel (type) {
    return `Type some ${type}...`
  },
  toggleConsole (expanded) {
    return `${expanded ? 'Hide' : 'Show'} Console`
  },
  consoleWrap (wrap) {
    return `${wrap ? 'Disable' : 'Enable'} line-wrap`
  },
  masks: 'Masks',
  maskComplete: 'Complete',
  textFieldPasswords: 'Password strength and Caps Lock',
  textFieldStrengthBuiltIn: 'The built-in estimate and the minStrength rule (at least fair): try password1, Summer2024! or a few random words',
  textFieldStrengthCustom: 'An own strength function (one level per 4 characters), gradient colors and German texts',
  highlightLayoutSlot (slot) {
    return `Show the ${slot} of this page`
  },
  setTheme (dark) {
    return `Set ${dark ? 'light' : 'dark'} theme`
  },
  componentDocumentation (component) {
    return `documentation for <code class="opacity-50">&lt;${component} /&gt;</code>`
  },
  searchDocumentationTab (tab) {
    return `Filter ${tab.toLowerCase()} by name`
  },
  noDocumentationMatches (search) {
    return `No names match "${search}"`
  },
  noDocumentationForComponentTab (tab) {
    return `No component ${tab.toLowerCase()}`
  },
  componentWorkInProgress (name, type = 'component') {
    return `The ${type} "${name}" is not fully implemented yet or is missing documentation or code samples.`
  },
  showLoadingOverlay (timeout) {
    return 'Show Loading Overlay' // `Show Loading Overlay for ${timeout} seconds`
  },
  copyToClipboard (item) {
    return `Copy ${item} to clipboard`
  },
  tooltipPosition (position) {
    return `${position} Tooltip`
  },
  uiCategoryPageTitle (category, items, slug) {
    return `${items} ${category}${['content', 'getting-started'].includes(slug) ? ' items' : ''}`
  },
  clampAt (value) {
    return `Clamp ${value} line${value === 1 ? '' : 's'}`
  },
  searchFlags (length) {
    return `Search ${length} flags by country, code, capital city and continent...`
  },
  searchIcons (icons) {
    return `Search ${icons} Icons...`
  },
  dependencies (dependencies) {
    return `Dependencies: ${dependencies.join(', ')}`
  }
}

export default en
