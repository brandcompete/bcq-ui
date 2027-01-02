import pageTags from './page-tags.js'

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
  forms: 'Form Elements',
  directives: 'Directives',
  api: 'API',
  about: 'About',
  moreFields: 'More fields',
  contributorsPage: {
    commits (count) {
      return `${count} ${count === 1 ? 'commit' : 'commits'}`
    },
    period (first, last) {
      return first === last ? first : `${first} – ${last}`
    },
    activity (name) {
      return `Activity of ${name}`
    },
    dateRange: 'Date range',
    summary (commits, days) {
      return commits ? `${this.commits(commits)} on ${days} ${days === 1 ? 'day' : 'days'}` : 'No commits'
    },
    dayCommits (count, date) {
      return `${count ? this.commits(count) : 'No commits'} on ${date}`
    },
    lastDays (count) {
      return `Last ${count} days`
    },
    allTime: 'All time',
    perWeek: 'Commits per week',
    perMonth: 'Commits per month',
    note: 'From the git history, merges left out.',
    noteGitHub: 'Names from the git history, avatars and commit counts from GitHub.',
    graph: 'All contributions on GitHub'
  },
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
  availability: 'Weekly availability',
  offices: 'Preferred offices',
  interviewSlot: 'Interview Slot',
  callVolume: 'Call Volume',
  pushToTalk: 'Push-to-Talk Shortcut',
  signature: 'Signature',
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
  codeApis: {
    options: 'Options API',
    composition: 'Composition API'
  },
  switchCodeApi (current, other) {
    return `Code samples: ${current}. Switch to ${other}`
  },
  openInStackBlitz: 'Open in StackBlitz',
  // the sidebar's branches by purpose: the pages' meta.tags, in this order (shared with bcq:create and bcq:docs-check)
  tags: pageTags,
  pages: 'Pages',
  stackBlitzDescription: title => `A runnable Becquerel UI example: ${title}`,
  animation: 'Animation',
  copiedToClipboard: 'Copied to clipboard',
  copyBtnTextSources: 'Where the text comes from',
  particlesOnHover: 'Only while hovered (active)',
  marqueeRows: 'Rows, reversed and vertical',
  themeToggleLooks: 'Sizes and variants (all switch this site)',
  relativeTimeHint: 'Counted from when you opened this page: the texts move on while you watch; hover one for the exact date',
  relativeTimeFeed: 'A live feed: post something and watch it age',
  scrollProgressPage: 'this page (fixed at the bottom)',
  imageCompareMore: 'Vertical, fixed proportions and any content',
  particlesConfetti: 'Confetti: mode="confetti" bursting on its own, and $bcq.confetti() over the window',
  statusDotInContext: 'On avatars, in lists and for services',
  signaturePadHint: 'Draw with a mouse, finger or pen, or type your name instead',
  signaturePadValue: 'v-model:value (the exported image)',
  signaturePadDownload: 'Download (toBlob())',
  qrCodeText: 'value: a text or URL',
  qrCodeTooLong: 'Too long for a QR code: the error event fired',
  qrCodeMore: 'Shapes, colors, logos and other kinds of content',
  chmodPresets: 'Common modes',
  chmodView: 'Viewing permissions (readonly)',
  phoneInputHint: 'Type or paste a number with a dial code (+44…)',
  phoneInputMore: 'Fewer countries, other languages',
  modelBy: 'by',
  phoneInputSamples: 'Set a number from outside',
  chordDiagramOpen: 'Common open and barre chords',
  chordDiagramMore: 'Other instruments, positions and layouts',
  codeBlockPage: {
    sample: 'sample',
    linesHint: 'e.g. 2,5-7',
    noHighlighter: '// without a highlighter the code is shown as it is',
    setup: 'setup'
  },
  scratchCardAgain: 'New card',
  scratchCardMore: 'Three of a kind, a cover image and a button',
  secretMore: 'Keys, salaries and values loaded on demand',
  guitarTunerOwn: 'Your own presets and fewer controls',
  shortcutInputTry: 'Click a field (or press Enter on it) and press a key combination: Escape cancels, Backspace clears. The recorded shortcuts work on this page: press one and its row lights up.',
  numberTickerNewValue: 'New value',
  numberTickerStats: 'Stats, also in other languages',
  activityHeatmapMore: 'A date range, thresholds and a custom text',
  scrollProgressArticle: 'A scrollable article',
  scrollProgressContent: 'Only the article counts (content)',
  scrollProgressIntro: 'An intro above the article: the bar starts once the article reaches the top, and is full when its end comes into view, before the comments.',
  scrollProgressComment: index => `Comment ${index}: not part of the article, so the bar is already full here.`,
  twelveColumnGrid: '12 Column Grid',
  gridBreakpoints: 'Screen Sizes (the xs to xxl Modifiers)',
  responsiveGrid: 'Responsive Grid (Resize the Viewport)',
  gridGutterAndAlignment: 'Gutter and Alignment',
  comparisonAtAGlance: 'At a glance (npm packages and the libraries\' docs, 2027-01-01)',
  comparisonBundleSize: 'The complete library, minified and gzipped',
  gridGeneratedCode: 'Generated code',
  gridAllBoxes: 'All Boxes (bc-grid)',
  gridSelectedBox: 'Selected Box (bc-grid-col)',
  gridAddRow: 'add row',
  gridAddBox: 'add box',
  gridRemoveBox: 'remove box',
  gridRemoveRow: 'remove row',
  gridSelectBox: 'Select this box to change its props',
  autoGridBuilder: 'Columns Without Breakpoints',
  autoGridAddItem: 'add item',
  autoGridRemoveItem: 'remove item',
  autoGridWhichOne: 'Grid, Auto Grid or Table Layout?',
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
  toolbarShowAll: 'Show all settings',
  // phones: the close button of the bottom sheet holding a demo's settings
  toolbarClose: 'Close the demo configurator',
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
  exportCsv: 'Export CSV',
  // the groups of controls on the data table page
  dataTableServerSide: 'Server-side mode',
  dataTableServerSideText: 'About 6,300 cities from a public API. The table only asks for the rows it shows: searching, filtering and sorting happen on the server. The requests are logged to the console below.',
  dataTableDemo: {
    table: 'Table',
    text: 'Text and alignment',
    rows: 'Rows',
    columns: 'Columns',
    search: 'Search, filters and sorting',
    expand: 'Expandable rows'
  },
  viewPageOnGitHub: 'View page on GitHub',
  viewSourceOnGitHub: 'View source on GitHub',
  cssVariablesEditorInfo: 'This is a visual editor for the variables.css file of Becquerel UI. Open your own copy or start from ours, change the values, then download the file and replace the one in your project. The theme colors are made with the',
  cssVariablesEditorThemeBuilder: 'theme builder',
  cssVariablesEditorOpen: 'Open',
  cssVariablesEditorEditing: 'Editing',
  skipToContent: 'Skip to content',
  backToTop: 'Back to top',
  // section-md with visible-sections (the release notes); {count} is the number of hidden sections
  showOlderSections: 'Show older versions ({count})',
  // the release notes: how many versions the timeline shows
  releaseNotesShown: 'versions shown',
  releaseNotesAll: count => `all (${count})`,
  // the sidebar footer: the release notes feed (public/changelog.rss, written by bcq-cli/release-notes.cjs)
  rssFeed: 'RSS feed of the release notes',
  rssFeedTitle: 'Becquerel UI release notes as an RSS feed: new versions with their new components, props and changes',
  // the stomp box demo page and the home page: an effect chain in the usual effect colors, from the guitar (a volume
  // pedal first) to the amp
  // the small pedalboard (the home page): a color of its own per pedal, followed by the amp and cabinet of stompBoxes
  stompBoxesSmall: [
    {
      name: 'Pitch',
      model: 'BQ-PS9',
      color: '#8b5cf6',
      type: 'expression',
      on: true,
      expression: 50,
      controls: [
        { name: 'mix', label: 'Mix', value: 7 },
        { name: 'interval', label: 'Interval', min: -12, max: 12, step: 1, value: 12 }
      ]
    },
    {
      name: 'Tremolo',
      model: 'BQ-TR4',
      color: '#06b6d4',
      on: true,
      tapTempo: true,
      tempo: 120,
      controls: [
        { name: 'depth', label: 'Depth', value: 6 },
        { name: 'wave', label: 'Wave', type: 'selector', options: ['sine', 'square', 'ramp'], value: 'sine' },
        { name: 'shape', label: 'Shape', type: 'toggle', options: ['soft', 'mid', 'hard'], value: 'mid' }
      ]
    },
    {
      name: 'Boost',
      model: 'BQ-BS1',
      color: '#f43f5e',
      on: false,
      footswitch: 'momentary',
      controls: [
        { name: 'gain', label: 'Gain', value: 7 }
      ]
    },
    {
      name: 'Gate',
      model: 'BQ-NG3',
      color: '#10b981',
      on: true,
      controls: [
        { name: 'threshold', label: 'Thresh', value: 4 },
        { name: 'decay', label: 'Decay', value: 3 }
      ]
    }
  ],
  stompBoxes: [
    // display only: a real tuner would set note and cents from the guitar's pitch
    {
      name: 'Tuner',
      model: 'BQ-TU3',
      type: 'tuner',
      color: '#202326',
      on: true,
      note: 'A',
      cents: -8,
      controls: []
    },
    {
      name: 'Volume',
      model: 'BQ-V2',
      type: 'expression',
      color: '#c9ccd1',
      on: true,
      expression: 80,
      controls: []
    },
    {
      name: 'Wah',
      model: 'BQ-W1',
      type: 'expression',
      color: '#2b2b2b',
      on: true,
      expression: 40,
      controls: [
        { name: 'q', label: 'Q', value: 6 }
      ]
    },
    {
      name: 'Compressor',
      model: 'BQ-CP7',
      color: '#2d5bd3',
      on: true,
      controls: [
        { name: 'level', label: 'Level', value: 6 },
        { name: 'tone', label: 'Tone', value: 5 },
        { name: 'attack', label: 'Attack', value: 4 },
        { name: 'sustain', label: 'Sustain', value: 7 }
      ]
    },
    {
      name: 'Harmonizer',
      model: 'BQ-HM2',
      color: '#5b5fc7',
      on: false,
      controls: [
        { name: 'interval', label: 'Interval', min: -12, max: 12, step: 1, value: 4 },
        { name: 'mix', label: 'Mix', value: 5 },
        { name: 'level', label: 'Level', value: 6 }
      ]
    },
    {
      name: 'Overdrive',
      model: 'BQ-OD3',
      color: '#f6c700',
      on: true,
      controls: [
        { name: 'level', label: 'Level', value: 6 },
        { name: 'tone', label: 'Tone', value: 5 },
        { name: 'drive', label: 'Drive', value: 7 }
      ]
    },
    {
      name: 'Distortion',
      model: 'BQ-DX5',
      color: '#f2711c',
      on: false,
      controls: [
        { name: 'level', label: 'Level', value: 5 },
        { name: 'tone', label: 'Tone', value: 6.5 },
        { name: 'dist', label: 'Dist', value: 8 },
        { name: 'mode', label: 'Mode', type: 'toggle', options: ['vintage', 'modern'], value: 'modern' }
      ]
    },
    {
      name: 'Noise Gate',
      model: 'BQ-NG3',
      color: '#5a5f66',
      on: true,
      controls: [
        { name: 'threshold', label: 'Thresh', value: 4 },
        { name: 'decay', label: 'Decay', value: 3 }
      ]
    },
    {
      name: 'Chorus',
      model: 'BQ-CH2',
      color: '#4ea6dc',
      on: true,
      controls: [
        { name: 'level', label: 'Level', value: 5 },
        { name: 'rate', label: 'Rate', value: 3 },
        { name: 'depth', label: 'Depth', value: 6 }
      ]
    },
    {
      name: 'Phaser',
      model: 'BQ-PH4',
      color: '#d9352a',
      on: false,
      controls: [
        { name: 'rate', label: 'Rate', value: 4 },
        { name: 'depth', label: 'Depth', value: 7 },
        { name: 'res', label: 'Res', value: 5 }
      ]
    },
    {
      name: 'Flanger',
      model: 'BQ-FL6',
      color: '#7b3fa0',
      on: false,
      controls: [
        { name: 'manual', label: 'Manual', value: 5 },
        { name: 'depth', label: 'Depth', value: 6 },
        { name: 'rate', label: 'Rate', value: 3 },
        { name: 'res', label: 'Res', value: 7 }
      ]
    },
    // the amp and its cabinet (an IR loader's controls): the amp's controls open in a dialog
    {
      name: 'Half-Life 50',
      model: 'Becquerel amp',
      type: 'amp',
      color: '#cdb67c',
      on: true,
      controls: [
        { name: 'channel', label: 'Channel', type: 'toggle', options: ['clean', 'crunch', 'lead'], value: 'crunch' },
        { name: 'bright', label: 'Bright', type: 'toggle', value: false },
        { name: 'gain', label: 'Gain', value: 6 },
        { name: 'bass', label: 'Bass', value: 5 },
        { name: 'middle', label: 'Middle', value: 6.5 },
        { name: 'treble', label: 'Treble', value: 7 },
        { name: 'presence', label: 'Presence', value: 5 },
        { name: 'reverb', label: 'Reverb', value: 3 },
        { name: 'master', label: 'Master', value: 4 }
      ]
    },
    {
      name: 'Half-Life 212',
      model: 'Cabinet · IR',
      type: 'cabinet',
      color: '#cdb67c',
      on: true,
      controls: [
        { name: 'ir', label: 'IR', type: 'toggle', options: ['4x12', '2x12', '1x12'], value: '2x12' },
        { name: 'mic', label: 'Mic', type: 'toggle', options: ['57', '121'], value: '57' },
        { name: 'level', label: 'Level', value: 6 }
      ]
    },
    {
      name: 'Reverb',
      model: 'BQ-RV6',
      color: '#1d6f7a',
      on: true,
      controls: [
        { name: 'mix', label: 'Mix', value: 4 },
        { name: 'tone', label: 'Tone', value: 6 },
        { name: 'decay', label: 'Decay', value: 7 }
      ]
    },
    {
      name: 'Delay',
      model: 'BQ-DL8',
      color: '#3fae5a',
      on: true,
      tapTempo: true,
      tempo: 96,
      controls: [
        { name: 'level', label: 'Level', value: 5 },
        { name: 'repeat', label: 'Repeat', value: 6 },
        { name: 'type', label: 'Type', type: 'toggle', options: ['digital', 'analog', 'tape'], value: 'analog' }
      ]
    },
    {
      name: 'EQ',
      model: 'BQ-EQ5',
      color: '#d6336c',
      on: true,
      // a graphic EQ: seven faders, ±15 dB
      controls: [
        { name: '100', label: '100', type: 'fader', min: -15, max: 15, step: 1, value: 4 },
        { name: '200', label: '200', type: 'fader', min: -15, max: 15, step: 1, value: 2 },
        { name: '400', label: '400', type: 'fader', min: -15, max: 15, step: 1, value: -3 },
        { name: '800', label: '800', type: 'fader', min: -15, max: 15, step: 1, value: -5 },
        { name: '1.6k', label: '1.6k', type: 'fader', min: -15, max: 15, step: 1, value: 0 },
        { name: '3.2k', label: '3.2k', type: 'fader', min: -15, max: 15, step: 1, value: 3 },
        { name: '6.4k', label: '6.4k', type: 'fader', min: -15, max: 15, step: 1, value: 5 }
      ]
    }
  ],
  // the private npm downloads page (/about/npm-downloads)
  npmDownloads: {
    range: 'date range',
    groupBy: 'group by',
    chartType: 'chart type',
    groupings: {
      auto: 'automatic',
      day: 'day',
      week: 'week',
      month: 'month'
    },
    presets: {
      week: 'last 7 days',
      month: 'last 30 days',
      quarter: 'last 90 days',
      year: 'last 12 months',
      thisYear: 'this year',
      all: 'all time'
    },
    overview: 'All packages',
    overviewChart: 'Downloads of all packages',
    share: 'Share of the downloads',
    total: 'downloads',
    average: 'per day',
    best: (day) => `best day (${day})`,
    bestNone: 'best day',
    comparison: days => `% vs. the ${days} days before`,
    weekdays: 'Average downloads per weekday',
    weekdayNames: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    openOnNpm: 'npm',
    loading: 'Loading the download counts…',
    noData: 'No download counts yet: npm adds new packages to its statistics a day or two after their first version.',
    failed: 'The download counts could not be loaded from npm.',
    // packages run with npx (config.packages[].npx)
    npxNote: 'Downloads are not runs: npx keeps the package in its cache, so a machine downloads it again only for a new version, a cleared cache or a fresh environment (e.g. CI). The count is closer to the number of machines and updates; it says little about how often it runs.',
    source: 'Counts from api.npmjs.org (every download, CI runs and mirrors included), by UTC day, up to yesterday.'
  },
  homePage: {
    whatsNew: 'What\'s new',
    marqueeLabel: 'All components and directives',
    // before the component links under a showcase tile's title (screen readers only)
    builtWith: 'Built with',
    tagline: 'A Vue 3 Component Library',
    intro (components, formComponents, directives) {
      return `${components} accessible components, ${formComponents} form elements and ${directives} directives, utility CSS classes, light and dark themes, comprehensive API, helpers, TypeScript types, a project scaffolder, a reference for AI coding assistants and an MCP server. Built and used every day at <a href="https://brandcompete.com/" target="_blank" rel="noopener" class="underline">brandcompete GmbH</a>, and this whole site runs on it.`
    },
    getStarted: 'Get started',
    browseComponents: 'Browse components',
    createProject: 'Create a project',
    stats: {
      components: 'components',
      formComponents: 'form elements',
      directives: 'directives',
      themes: 'themes',
      license: 'license'
    },
    showcaseTitle: 'See it in action',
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
    kpiTitle: 'Key figures',
    kpiComparison: 'vs. last week',
    kpis: [
      { label: 'Visitors', icon: 'account-multiple', value: 0, decimals: 0, trend: 12.4, variant: 'solid', live: true },
      { label: 'Downloads', icon: 'download', value: 18234, decimals: 0, trend: 4.1, variant: 'soft' },
      { label: 'Conversion', icon: 'chart-box-outline', value: 3.82, postfix: '%', decimals: 2, trend: 0, color: 'discovery', variant: 'solid' },
      { label: 'Response time', icon: 'clock-fast', value: 312, postfix: 'ms', decimals: 0, trend: -18, color: 'success', variant: 'soft' }
    ],
    editorTitle: 'Rich text editor',
    editorHtml: '<h3>Release notes</h3><p>Select some text and try the toolbar: <b>bold</b>, <i>italic</i>, <span style="color: #42d392;">colors</span>, lists, links and more. Switch to <b>HTML</b> below to see the markup.</p><ul><li>Undo and redo</li><li>Fonts, sizes and styles</li><li>Fullscreen and print</li></ul>',
    pieChartTitle: 'Traffic sources, 3D donut',
    pieChartItems: [
      { label: 'Search', value: 4210 },
      { label: 'Direct', value: 2380 },
      { label: 'Social', value: 1460 },
      { label: 'Referral', value: 920 },
      { label: 'Email', value: 610 }
    ],
    barChartTitle: 'Revenue per quarter (k€), 3D bars',
    barChartItems: [
      { label: 'Q1', value: 131 },
      { label: 'Q2', value: 168 },
      { label: 'Q3', value: 191 },
      { label: 'Q4', value: 216 },
      { label: 'Q1 \'27', value: 238 }
    ],
    lineChartTitle: 'Active users (k), lines',
    lineChartSeries: [
      { key: 'web', label: 'Web' },
      { key: 'mobile', label: 'Mobile' }
    ],
    lineChartItems: [
      { label: 'Mon', web: 12.4, mobile: 8.1 },
      { label: 'Tue', web: 14.2, mobile: 9.6 },
      { label: 'Wed', web: 13.1, mobile: 11.2 },
      { label: 'Thu', web: 16.8, mobile: 12.5 },
      { label: 'Fri', web: 15.3, mobile: 14.9 },
      { label: 'Sat', web: 9.7, mobile: 16.4 },
      { label: 'Sun', web: 8.9, mobile: 15.1 }
    ],
    areaChartTitle: 'Support tickets per channel, stacked areas',
    stackedChartTitle: 'Support tickets per channel, stacked bars',
    areaChartSeries: [
      { key: 'email', label: 'Email' },
      { key: 'chat', label: 'Chat' },
      { key: 'phone', label: 'Phone' }
    ],
    areaChartItems: [
      { label: 'Jan', email: 42, chat: 28, phone: 15 },
      { label: 'Feb', email: 38, chat: 34, phone: 14 },
      { label: 'Mar', email: 45, chat: 41, phone: 12 },
      { label: 'Apr', email: 40, chat: 47, phone: 11 },
      { label: 'May', email: 36, chat: 55, phone: 10 },
      { label: 'Jun', email: 33, chat: 61, phone: 9 }
    ],
    gaugeChartTitle: 'Uptime score, gauge',
    gaugeChartItems: [
      { label: 'of 100 points', value: 87 }
    ],
    tableTitle (rows) {
      return `${rows.toLocaleString('en-US')} rows, virtual scrolling`
    },
    tableHeaders: [
      { value: 'name', label: 'Name' },
      { value: 'team', label: 'Team', filterType: 'select' },
      { value: 'age', label: 'Age', filterType: 'number' },
      { value: 'joined', label: 'Joined', filterType: 'date', sortType: 'date' },
      { value: 'remote', label: 'Remote', filterType: 'boolean' },
      { value: 'city', label: 'City', filterType: 'select' }
    ],
    tableDetails (item) {
      return `${item.name} works in ${item.team} from ${item.city}${item.remote ? ', remotely' : ''}, since ${item.joined}.`
    },
    tableSelected (count) {
      return `${count} selected. Try the search, the filters, sorting, resizing and dragging the columns, or right-click the header.`
    },
    filesTitle: 'Files',
    searchFiles: 'Search files',
    reopenWindow: 'Reopen the window',
    files: [{
      value: 'relaunch',
      label: 'Website relaunch',
      children: [
        { value: 'brief', label: 'brief.pdf', icon: 'file-pdf-box', size: '1.2 MB' },
        { value: 'budget', label: 'budget.xlsx', icon: 'file-excel-box', size: '48 KB' },
        { value: 'moodboard', label: 'moodboard.png', icon: 'file-image', size: '6.1 MB' }
      ]
    }, {
      value: 'brand',
      label: 'Brand',
      children: [
        { value: 'logo', label: 'logo.svg', icon: 'svg', size: '4 KB' },
        { value: 'colors', label: 'colors.css', icon: 'language-css3', size: '2 KB' }
      ]
    }, {
      value: 'archive',
      label: 'Archive',
      children: [
        { value: 'contracts', label: 'contracts-2025.zip', icon: 'folder-zip', size: '22 MB' }
      ]
    }, { value: 'notes', label: 'notes.md', icon: 'language-markdown', size: '2 KB' }],
    faqTitle: 'Questions',
    faq: [{
      icon: 'scale-balance',
      label: 'Is it free?',
      subLabel: 'License',
      answer: 'Yes. Becquerel UI is MIT licensed: use it in commercial and open source projects alike.'
    }, {
      icon: 'language-typescript',
      label: 'Does it work with TypeScript?',
      subLabel: 'Types',
      answer: 'Every component and prop is typed, so templates get autocomplete and type checks; JavaScript projects work just as well.'
    }, {
      icon: 'package-variant',
      label: 'Can I import only some components?',
      subLabel: 'Bundle size',
      answer: 'Yes: import them by name, or let the included resolver import only the components your templates use.'
    }, {
      icon: 'theme-light-dark',
      label: 'Is there a dark theme?',
      subLabel: 'Theming',
      answer: 'Light and dark themes are built in, and colors, fonts and sizes are CSS variables you can change.'
    }],
    teamTitle: 'Team',
    team: [
      { name: 'Anna Schmidt', role: 'Design lead', icon: 'account' },
      { name: 'Lukas Weber', role: 'Frontend', icon: 'account-tie' },
      { name: 'Mia Fischer', role: 'Backend (away)', icon: 'account-clock', away: true },
      { name: 'Jonas Becker', role: 'Platform', icon: 'account-star' }
    ],
    phoneTitle: 'Mobile',
    phoneHint: 'Pull the feed down to refresh (a mouse works too), scroll to hide the bar, tap the button to post.',
    phoneTabs: [
      { value: 'home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
      { value: 'search', label: 'Search', icon: 'magnify' },
      { value: 'inbox', label: 'Inbox', icon: 'email-outline', activeIcon: 'email', badge: 3 },
      { value: 'profile', label: 'Profile', icon: 'account-outline', activeIcon: 'account', badge: true }
    ],
    newPost: 'Post',
    justNow: 'now',
    feed: [
      { name: 'Anna Schmidt', initials: 'AS', color: 'primary', time: '2m', text: 'The new dashboard is live. Dark mode included!' },
      { name: 'Lukas Weber', initials: 'LW', color: 'success', time: '15m', text: 'Shipped the release notes for 3.24.' },
      { name: 'Mia Fischer', initials: 'MF', color: 'discovery', time: '1h', text: 'Who wants to review the pricing page?' },
      { name: 'Jonas Becker', initials: 'JB', color: 'info', time: '2h', text: 'Bundle down to 60 KB with auto-import.' },
      { name: 'Radia Perlman', initials: 'RP', color: 'caution', time: '3h', text: 'Accessibility pass done: keyboard and screen readers.' },
      { name: 'Ken Thompson', initials: 'KT', color: 'secondary', time: '5h', text: 'Tried the command palette. ⌘K all the things.' },
      { name: 'Grace Hopper', initials: 'GH', color: 'danger', time: '1d', text: 'Found a bug. An actual moth, this time.' }
    ],
    newPosts: [
      { name: 'Ada Lovelace', initials: 'AL', color: 'discovery', text: 'Just pulled to refresh. It feels native.' },
      { name: 'Alan Turing', initials: 'AT', color: 'success', text: 'This phone is made of plain components.' },
      { name: 'Barbara Liskov', initials: 'BL', color: 'info', text: 'Substituted my old UI kit. No regrets.' }
    ],
    ideTitle: 'Developer tools',
    ideHint: 'Drag the gutters, pick a file, and type help in the terminal: color success, theme, npm run dev…',
    ideFilesLabel: 'Files',
    ideCodeLabel: 'Code',
    ideTerminalLabel: 'Terminal',
    ideFiles: [{
      value: 'src',
      label: 'src',
      children: [
        { value: 'app', label: 'App.vue', icon: 'vuejs' },
        { value: 'home', label: 'home.vue', icon: 'vuejs' },
        { value: 'styles', label: 'variables.css', icon: 'language-css3' }
      ]
    }, { value: 'package', label: 'package.json', icon: 'code-json' }],
    ideFileNames: {
      app: 'App.vue',
      home: 'home.vue',
      styles: 'variables.css',
      package: 'package.json'
    },
    ideFolder: '// pick a file',
    ideFolderName: 'src',
    ideCode: {
      app: '<template>\n  <bc-app>\n    <bc-btn color="success" icon-left="rocket-launch">\n      Launch\n    </bc-btn>\n  </bc-app>\n</template>',
      home: '<template>\n  <bc-card>\n    <bc-card-title>Mission control</bc-card-title>\n    <bc-card-text>\n      <bc-progressbar :value="80" color="success" />\n    </bc-card-text>\n  </bc-card>\n</template>',
      styles: ':root {\n  --bg-primary-solid: #0a84ff;\n  --font-family: "Inter", sans-serif;\n}',
      package: '{\n  "name": "my-app",\n  "dependencies": {\n    "@martin.ivanov.brandcompete/bcq-ui": "^3.24.3",\n    "vue": "^3.5.0"\n  }\n}'
    },
    ideWelcome: [{ type: 'comment', text: '# type help and press Enter' }],
    ideCommands: {
      ls: 'lists the files',
      cat: 'shows a file, e.g. cat home.vue',
      color (colors) {
        return `recolors the showcase: ${colors.join(', ')}`
      },
      theme: 'switches between the light and dark theme',
      npm: 'npm run dev or npm run build'
    },
    ideNoFile (name) {
      return `cat: ${name || '(no file)'}: no such file`
    },
    ideColorError (colors) {
      return `unknown color, try one of: ${colors.join(', ')}`
    },
    ideColorDone (color) {
      return `✔ showcase recolored: ${color}`
    },
    ideThemeDone: '✔ theme switched',
    ideDev: [{ type: 'success', text: '  VITE ready in 312 ms' }, '  ➜  Local:   http://localhost:5173/'],
    ideBuild: ['vite building for production...', '✓ 42 modules transformed.', { type: 'success', text: '✓ built in 1.84s' }],
    overlaysTitle: 'Overlays',
    orgChartTitle: 'Org chart',
    orgChartHint: 'Drag to pan, Ctrl/⌘ + wheel or pinch to zoom, click a person to select them and the chevrons to fold a team; with the keyboard: Tab in, the arrow keys, Enter, + and -.',
    orgChart: [{
      key: 'ceo',
      label: 'Founders',
      members: [{ label: 'Amelia Hart', title: 'CEO' }, { label: 'Max Schneider', title: 'CTO' }],
      children: [{
        key: 'product',
        label: 'Lena Fischer',
        title: 'Head of Product',
        children: [
          { key: 'design', label: 'Oscar Lind', title: 'Design Lead' },
          { key: 'research', label: 'Nora Berg', title: 'UX Research' }
        ]
      }, {
        key: 'engineering',
        label: 'Jonas Weber',
        title: 'Head of Engineering',
        children: [
          { key: 'frontend', label: 'Yuki Tanaka', title: 'Frontend Lead' },
          { key: 'backend', label: 'Samuel Okafor', title: 'Backend Lead' },
          { key: 'platform', label: 'Ines Costa', title: 'Platform Lead' }
        ]
      }, {
        key: 'operations',
        label: 'Priya Raman',
        title: 'Head of Operations',
        children: [
          { key: 'finance', label: 'Mateo García', title: 'Finance' },
          { key: 'people', label: 'Clara Novak', title: 'People & Culture' }
        ]
      }]
    }],
    mapTitle: 'SVG map',
    mapHint: count => `${count} ${count === 1 ? 'country' : 'countries'} selected. Click to select, hover for the made-up visitor numbers, Ctrl/⌘ + wheel or pinch to zoom and drag to pan; with the keyboard: Tab in, the arrow keys, Enter, + and -.`,
    pedalboardTitle: 'Pedalboard',
    pedalboardHint: 'Stomp the footswitches, rock the pitch pedal, tap a tempo and click a name for the controls, and watch the signal flow through the cables.',
    modelTitle: '3D Models',
    modelLabel: 'A semi truck with its trailer',
    modelHint: 'Drag to turn the truck, pinch to zoom, or pick a side, the wireframe or full screen below it.',
    pageDataTitle: 'JSON: The Data of This Page',
    pageDataHint: 'Fold the branches, or copy a value or the whole file this page is made from.',
    overlays: {
      hint: 'Dialogs, sheets, toasts, notifications, a command palette and popovers, one click each.',
      dialog: 'Dialog',
      sheet: 'Bottom sheet',
      snackbar: 'Snackbar',
      notification: 'Notification',
      palette: 'Command palette',
      popover: 'Popover',
      popoverText: 'Popovers position themselves, flip when there is no room and close on Escape or an outside click.',
      dialogTitle: 'Ship it?',
      dialogText: 'The new version goes to production. Escape, the backdrop or Cancel close the dialog; the focus stays inside it meanwhile.',
      cancel: 'Cancel',
      confirm: 'Ship',
      dialogDone: 'Shipped from the dialog.',
      sheetTitle: 'Share this page',
      shareTargets: [
        { label: 'Email', icon: 'email-outline' },
        { label: 'Message', icon: 'message-outline' },
        { label: 'Copy link', icon: 'link-variant' }
      ],
      shared (target) {
        return `Shared from the bottom sheet: ${target}.`
      },
      snackbarText: 'Changes saved',
      notificationTitle: 'Anna Schmidt',
      notificationText: 'Can we move the review to 3 pm?',
      palettePlaceholder: 'Search actions…',
      commands: [
        { label: 'New project', value: 'new', icon: 'plus', group: 'Actions', shortcut: 'mod+n' },
        { label: 'Invite member', value: 'invite', icon: 'account-plus-outline', group: 'Actions' },
        { label: 'Export as CSV', value: 'export', icon: 'download', group: 'Actions', shortcut: 'mod+e' },
        { label: 'Dashboard', value: 'dashboard', icon: 'view-dashboard-outline', group: 'Pages' },
        { label: 'Settings', value: 'settings', icon: 'cog-outline', group: 'Pages', keywords: ['preferences'] }
      ],
      chosen (label) {
        return `Chosen in the command palette: ${label}.`
      }
    },
    storageTitle: 'Usage',
    meterGroups: [{
      label: 'Storage',
      hint: '1 TB',
      items: [
        { label: 'Apps', value: '25%', color: ['#42d392', '#5f8bef'] },
        { label: 'Media', value: '30%', color: ['#5f8bef', '#9250f7'] },
        { label: 'System', value: '15%', color: ['#9250f7'] }
      ]
    }, {
      label: 'Languages',
      hint: 'of this repository',
      items: [
        { label: 'Vue', value: '55%', color: ['#42d392'] },
        { label: 'JavaScript', value: '30%', color: ['#f7df1e'] },
        { label: 'CSS', value: '15%', color: ['#5f8bef'] }
      ]
    }],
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
      text: 'npm create becquerel sets up Vite or Nuxt, the library and optionally a router, Pinia, axios and TypeScript.',
      to: '/getting-started/project-configurator'
    }],
    exploreTitle: 'Explore the library',
    categoryTexts: {
      'getting-started': 'Install, set up a project, work with AI assistants and see what is new.',
      content: 'Layout, typography, colors, CSS variables and utility classes.',
      ui: 'Buttons, cards, dialogs, tables, tabs, pickers and much more.',
      forms: 'Text fields, pickers, selects, sliders and validation.',
      directives: 'Tooltips, ripples, scroll locking, resizing and more.',
      api: 'The event bus, global defaults, a theme builder, one-line messages and dialogs, and date and time helpers for your code.',
      about: 'How Becquerel compares with other libraries, the people behind the library, the code of conduct, the security policy and the license.'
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
    'listening-and-emitting': 'Listening to and emitting events in a component',
    'setup-and-typescript': 'Setup: your own bus, apps without app.use(BcqUi), TypeScript',
    'theme-builder': 'Creating and applying a theme',
    'global-defaults': 'The app\'s defaults without auto-import, in main.js',
    'global-defaults-auto-import': 'Apps with auto-import: BcqDefaults',
    'bcq-calls': 'Messages, loading and dialogs from a component',
    'bcq-setup': 'The components $bcq needs, once in App.vue',
    'date-helpers': 'Showing and reading dates and times as the pickers do',
    'autocomplete-load-items': 'Loading suggestions from a server with load-items',
    'autocomplete-search-event': 'Loading suggestions yourself with the search event',
    'mention-triggers': 'Several triggers, each with its own suggestions',
    'mention-load-items': 'Loading people from a server with load-items',
    'pull-to-refresh-fetch': 'Refreshing data from a server',
    'axios-interceptors': 'Running the bar from axios interceptors and router navigations',
    'image-cropper-upload': 'Sending the crop to a server',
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
    'audio-player-tracks': 'Tracks array: titles, art, chapters',
    'video-player-data': 'Sources, captions and chapters arrays',
    'schema-form-schema': 'The schema: sections, fields and the components prop',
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
  darkTheme: 'Dark theme',
  // the header's icons
  headerHints: {
    npm: 'Becquerel UI on npm (new tab)',
    github: 'Becquerel UI on GitHub (new tab)',
    lightTheme: 'Switch to the light theme',
    darkTheme: 'Switch to the dark theme'
  },
  // a component's tag (bc-btn) as <bc-btn />, anything else (an API such as $emitter) as it is
  componentDocumentation (component) {
    const name = String(component)
    return `documentation for <code class="opacity-50">${name.startsWith('bc-') ? `&lt;${name} /&gt;` : name}</code>`
  },
  searchDocumentationTab (tab) {
    return `Filter ${tab.toLowerCase()} by name`
  },
  noDocumentationMatches (search) {
    return `No names match "${search}"`
  },
  noDocumentationForComponentTab (tab, component = true) {
    return `No ${component ? 'component ' : ''}${tab.toLowerCase()}`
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
    if (['api', 'about'].includes(slug)) {
      return `${items} ${category} ${items === 1 ? 'page' : 'pages'}`
    }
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
