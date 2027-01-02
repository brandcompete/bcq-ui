import {
  createWebHistory,
  createRouter
} from 'vue-router'

import icons from './icons.js'

import PageIndex from '../pages/index.vue'
import * as meta from './meta.js'

// getting-started
const PageBcQuickStart = () => import('../pages/getting-started/quick-start.vue')
const PageBcDevelopment = () => import('../pages/getting-started/development.vue')
const PageBcDeployment = () => import('../pages/getting-started/deployment.vue')
const PageBcPublishing = () => import('../pages/getting-started/publishing.vue')
const PageBcReleaseNotes = () => import('../pages/getting-started/release-notes.vue')
const PageBcRoadmap = () => import('../pages/getting-started/roadmap.vue')
const PageBcProjectConfigurator = () => import('../pages/getting-started/project-configurator.vue')
const PageBcAiAssistants = () => import('../pages/getting-started/ai-assistants.vue')
const PageBcMcpServer = () => import('../pages/getting-started/mcp-server.vue')
const PageBcSsrAndNuxt = () => import('../pages/getting-started/ssr-and-nuxt.vue')

// content
const PageBcApp = () => import('../pages/content/app.vue')
const PageBcAutoGrid = () => import('../pages/content/auto-grid.vue')
const PageBcBrandColor = () => import('../pages/content/brand-color.vue')
const PageBcContainer = () => import('../pages/content/container.vue')
const PageBcCssAnimations = () => import('../pages/content/css-animations.vue')
const PageBcCssVariables = () => import('../pages/content/css-variables.vue')
const PageBcElevation = () => import('../pages/content/elevation.vue')
const PageBcGrid = () => import('../pages/content/grid.vue')
const PageBcHeading = () => import('../pages/content/heading.vue')
const PageBcHighlight = () => import('../pages/content/highlight.vue')
const PageBcLayout = () => import('../pages/content/layout.vue')
const PageBcLoremIpsum = () => import('../pages/content/lorem-ipsum.vue')
const PageBcNavigatorOnline = () => import('../pages/content/navigator-online.vue')
const PageBcReactiveStyle = () => import('../pages/content/reactive-style.vue')
const PageBcTableLayout = () => import('../pages/content/table-layout.vue')
const PageBcTypography = () => import('../pages/content/typography.vue')
const PageBcColors = () => import('../pages/content/colors.vue')
const PageBcUtilityCssClasses = () => import('../pages/content/utility-css-classes.vue')
const PageBcTheme = () => import('../pages/content/theme.vue')

// ui
const PageBcActivityHeatmap = () => import('../pages/ui/activity-heatmap.vue')
const PageBcAjaxBar = () => import('../pages/ui/ajax-bar.vue')
const PageBcAlert = () => import('../pages/ui/alert.vue')
const PageBcAmbientImage = () => import('../pages/ui/ambient-image.vue')
const PageBcAudioPlayer = () => import('../pages/ui/audio-player.vue')
const PageBcAvatar = () => import('../pages/ui/avatar.vue')
const PageBcAvatarGroup = () => import('../pages/ui/avatar-group.vue')
const PageBcBadge = () => import('../pages/ui/badge.vue')
const PageBcBanner = () => import('../pages/ui/banner.vue')
const PageBcBottomNavigation = () => import('../pages/ui/bottom-navigation.vue')
const PageBcBottomSheet = () => import('../pages/ui/bottom-sheet.vue')
const PageBcBreadcrumbs = () => import('../pages/ui/breadcrumbs.vue')
const PageBcBtn = () => import('../pages/ui/btn.vue')
const PageBcBtnGroup = () => import('../pages/ui/btn-group.vue')
const PageBcCalendar = () => import('../pages/ui/calendar.vue')
const PageBcCard = () => import('../pages/ui/card.vue')
const PageBcCarousel = () => import('../pages/ui/carousel.vue')
const PageBcChart = () => import('../pages/ui/chart.vue')
const PageBcChatMessage = () => import('../pages/ui/chat-message.vue')
const PageBcChip = () => import('../pages/ui/chip.vue')
const PageBcChipGroup = () => import('../pages/ui/chip-group.vue')
const PageBcChordDiagram = () => import('../pages/ui/chord-diagram.vue')
const PageBcCircularProgress = () => import('../pages/ui/circular-progress.vue')
const PageBcCodeBlock = () => import('../pages/ui/code-block.vue')
const PageBcCollapsible = () => import('../pages/ui/collapsible.vue')
const PageBcColorPicker = () => import('../pages/ui/color-picker.vue')
const PageBcCommandPalette = () => import('../pages/ui/command-palette.vue')
const PageBcContextMenu = () => import('../pages/ui/context-menu.vue')
const PageBcCopyBtn = () => import('../pages/ui/copy-btn.vue')
const PageBcCountdown = () => import('../pages/ui/countdown.vue')
const PageBcDataTable = () => import('../pages/ui/data-table.vue')
const PageBcDescriptionList = () => import('../pages/ui/description-list.vue')
const PageBcDialogBox = () => import('../pages/ui/dialog-box.vue')
const PageBcDiffViewer = () => import('../pages/ui/diff-viewer.vue')
const PageBcDivider = () => import('../pages/ui/divider.vue')
const PageBcEmpty = () => import('../pages/ui/empty.vue')
const PageBcFab = () => import('../pages/ui/fab.vue')
const PageBcFlag = () => import('../pages/ui/flag.vue')
const PageBcGuitarTuner = () => import('../pages/ui/guitar-tuner.vue')
const PageBcIcon = () => import('../pages/ui/icon.vue')
const PageBcImageCompare = () => import('../pages/ui/image-compare.vue')
const PageBcImageCropper = () => import('../pages/ui/image-cropper.vue')
const PageBcImageLoupe = () => import('../pages/ui/image-loupe.vue')
const PageBcJsonViewer = () => import('../pages/ui/json-viewer.vue')
const PageBcKbd = () => import('../pages/ui/kbd.vue')
const PageBcKpi = () => import('../pages/ui/kpi.vue')
const PageBcLazyImage = () => import('../pages/ui/lazy-image.vue')
const PageBcLightbox = () => import('../pages/ui/lightbox.vue')
const PageBcList = () => import('../pages/ui/list.vue')
const PageBcLoadingOverlay = () => import('../pages/ui/loading-overlay.vue')
const PageBcMarquee = () => import('../pages/ui/marquee.vue')
const PageBcMeterGroup = () => import('../pages/ui/meter-group.vue')
const PageBcModelViewer = () => import('../pages/ui/model-viewer.vue')
const PageBcMultilineEllipsis = () => import('../pages/ui/multiline-ellipsis.vue')
const PageBcNotification = () => import('../pages/ui/notification.vue')
const PageBcNumberTicker = () => import('../pages/ui/number-ticker.vue')
const PageBcOrgChart = () => import('../pages/ui/org-chart.vue')
const PageBcPager = () => import('../pages/ui/pager.vue')
const PageBcParallax = () => import('../pages/ui/parallax.vue')
const PageBcParticles = () => import('../pages/ui/particles.vue')
const PageBcPedalboard = () => import('../pages/ui/pedalboard.vue')
const PageBcPopover = () => import('../pages/ui/popover.vue')
const PageBcPricingTable = () => import('../pages/ui/pricing-table.vue')
const PageBcProgressbar = () => import('../pages/ui/progressbar.vue')
const PageBcPullToRefresh = () => import('../pages/ui/pull-to-refresh.vue')
const PageBcQrCode = () => import('../pages/ui/qr-code.vue')
const PageBcRelativeTime = () => import('../pages/ui/relative-time.vue')
const PageBcScratchCard = () => import('../pages/ui/scratch-card.vue')
const PageBcScrollProgress = () => import('../pages/ui/scroll-progress.vue')
const PageBcScrollspy = () => import('../pages/ui/scrollspy.vue')
const PageBcSecret = () => import('../pages/ui/secret.vue')
const PageBcSkeletonLoader = () => import('../pages/ui/skeleton-loader.vue')
const PageBcSnackbar = () => import('../pages/ui/snackbar.vue')
const PageBcSparklines = () => import('../pages/ui/sparklines.vue')
const PageBcSpeedDial = () => import('../pages/ui/speed-dial.vue')
const PageBcSplitBtn = () => import('../pages/ui/split-btn.vue')
const PageBcSplitter = () => import('../pages/ui/splitter.vue')
const PageBcStatusDot = () => import('../pages/ui/status-dot.vue')
const PageBcStepper = () => import('../pages/ui/stepper.vue')
const PageBcSvgIcon = () => import('../pages/ui/svg-icon.vue')
const PageBcSvgMap = () => import('../pages/ui/svg-map.vue')
const PageBcSwipeableList = () => import('../pages/ui/swipeable-list.vue')
const PageBcSystemBar = () => import('../pages/ui/system-bar.vue')
const PageBcTabs = () => import('../pages/ui/tabs.vue')
const PageBcTerminal = () => import('../pages/ui/terminal.vue')
const PageBcThemeToggle = () => import('../pages/ui/theme-toggle.vue')
const PageBcTimeline = () => import('../pages/ui/timeline.vue')
const PageBcToolbar = () => import('../pages/ui/toolbar.vue')
const PageBcTooltip = () => import('../pages/ui/tooltip.vue')
const PageBcTour = () => import('../pages/ui/tour.vue')
const PageBcTreeview = () => import('../pages/ui/treeview.vue')
const PageBcVid = () => import('../pages/ui/vid.vue')
const PageBcVideoPlayer = () => import('../pages/ui/video-player.vue')
const PageBcWatermark = () => import('../pages/ui/watermark.vue')

// form components
const PageBcAsyncForm = () => import('../pages/forms/async-form.vue')
const PageBcAuthForm = () => import('../pages/forms/auth-form.vue')
const PageBcAutocomplete = () => import('../pages/forms/autocomplete.vue')
const PageBcCheckbox = () => import('../pages/forms/checkbox.vue')
const PageBcCheckboxGroup = () => import('../pages/forms/checkbox-group.vue')
const PageBcChipInput = () => import('../pages/forms/chip-input.vue')
const PageBcChmod = () => import('../pages/forms/chmod.vue')
const PageBcDatePicker = () => import('../pages/forms/date-picker.vue')
const PageBcDateTimePicker = () => import('../pages/forms/date-time-picker.vue')
const PageBcDropdown = () => import('../pages/forms/dropdown.vue')
const PageBcEditor = () => import('../pages/forms/editor.vue')
const PageBcFieldset = () => import('../pages/forms/fieldset.vue')
const PageBcInlineEdit = () => import('../pages/forms/inline-edit.vue')
const PageBcKnob = () => import('../pages/forms/knob.vue')
const PageBcMention = () => import('../pages/forms/mention.vue')
const PageBcNumberField = () => import('../pages/forms/number-field.vue')
const PageBcOtpInput = () => import('../pages/forms/otp-input.vue')
const PageBcPhoneInput = () => import('../pages/forms/phone-input.vue')
const PageBcRadioGroup = () => import('../pages/forms/radio-group.vue')
const PageBcRangeSlider = () => import('../pages/forms/range-slider.vue')
const PageBcRating = () => import('../pages/forms/rating.vue')
const PageBcSchemaForm = () => import('../pages/forms/schema-form.vue')
const PageBcSegmentedControl = () => import('../pages/forms/segmented-control.vue')
const PageBcShortcutInput = () => import('../pages/forms/shortcut-input.vue')
const PageBcSignaturePad = () => import('../pages/forms/signature-pad.vue')
const PageBcSlider = () => import('../pages/forms/slider.vue')
const PageBcSwitcher = () => import('../pages/forms/switcher.vue')
const PageBcTextField = () => import('../pages/forms/text-field.vue')
const PageBcTimePicker = () => import('../pages/forms/time-picker.vue')
const PageBcTransfer = () => import('../pages/forms/transfer.vue')
const PageBcTreeSelect = () => import('../pages/forms/tree-select.vue')
const PageBcUpload = () => import('../pages/forms/upload.vue')
const PageBcWeeklyHours = () => import('../pages/forms/weekly-hours.vue')

// directives
const PageBcAspectRatio = () => import('../pages/directives/aspect-ratio.vue')
const PageBcBlur = () => import('../pages/directives/blur.vue')
const PageBcClickOutside = () => import('../pages/directives/click-outside.vue')
const PageBcDefaultBtn = () => import('../pages/directives/default-btn.vue')
const PageBcGradientText = () => import('../pages/directives/gradient-text.vue')
const PageBcIntersect = () => import('../pages/directives/intersect.vue')
const PageBcLiquidGlass = () => import('../pages/directives/liquid-glass.vue')
const PageBcMask = () => import('../pages/directives/mask.vue')
const PageBcResize = () => import('../pages/directives/resize.vue')
const PageBcRipple = () => import('../pages/directives/ripple.vue')
const PageBcScrollLock = () => import('../pages/directives/scroll-lock.vue')
const PageBcShortcut = () => import('../pages/directives/shortcut.vue')
const PageBcTooltipDirective = () => import('../pages/directives/tooltip.vue')

// api
const PageBcDateAndTimeHelpers = () => import('../pages/api/date-and-time-helpers.vue')
const PageBcEventBus = () => import('../pages/api/event-bus.vue')
const PageBcGlobalDefaults = () => import('../pages/api/global-defaults.vue')
const PageBcMessagesAndDialogs = () => import('../pages/api/messages-and-dialogs.vue')
const PageBcThemeBuilder = () => import('../pages/api/theme-builder.vue')

// about
const PageBcComparison = () => import('../pages/about/comparison.vue')
const PageBcContributors = () => import('../pages/about/contributors.vue')
const PageBcCodeOfConduct = () => import('../pages/about/code-of-conduct.vue')
const PageBcSecurity = () => import('../pages/about/security.vue')
const PageBcLicense = () => import('../pages/about/license.vue')
// private: not in the navigation, the site search, sitemap.json (so no snapshot) or llms.txt, and noindex
const PageBcNpmDownloads = () => import('../pages/about/npm-downloads.vue')

// category pages
import PageBcCategoryPage from '../pages/category.vue'

const routes = [{
  path: '/',
  component: PageIndex,
  render: false,
  category: null,
  icon: icons.home,
  name: 'PageIndex',
  meta: meta.index
}, {
  // moved to about (3.38.0); before /:category, which would take it for a category
  path: '/npm-downloads',
  redirect: '/about/npm-downloads',
  render: false
}, {
  // moved to about (3.41.0)
  path: '/getting-started/comparison',
  redirect: '/about/comparison',
  render: false
}, {
  path: '/:category',
  component: PageBcCategoryPage,
  render: false,
  category: null,
  icon: 'home',
  name: 'PageBcCategoryPage'
}, {
  path: '/getting-started/quick-start',
  component: PageBcQuickStart,
  render: true,
  category: 'getting-started',
  icon: 'speedometer',
  name: 'PageBcQuickStart',
  meta: meta.quickStart
}, {
  path: '/getting-started/project-configurator',
  component: PageBcProjectConfigurator,
  render: true,
  category: 'getting-started',
  icon: 'tune',
  name: 'PageBcProjectConfigurator',
  meta: meta.projectConfigurator
}, {
  path: '/getting-started/ai-assistants',
  component: PageBcAiAssistants,
  render: true,
  category: 'getting-started',
  icon: 'robot-outline',
  name: 'PageBcAiAssistants',
  meta: meta.aiAssistants
}, {
  path: '/getting-started/mcp-server',
  component: PageBcMcpServer,
  render: true,
  category: 'getting-started',
  icon: 'server-network',
  name: 'PageBcMcpServer',
  meta: meta.mcpServer
}, {
  path: '/getting-started/ssr-and-nuxt',
  component: PageBcSsrAndNuxt,
  render: true,
  category: 'getting-started',
  icon: 'server',
  name: 'PageBcSsrAndNuxt',
  meta: meta.ssrAndNuxt
}, {
  path: '/content/app',
  component: PageBcApp,
  render: true,
  category: 'getting-started',
  icon: 'apps',
  name: 'PageBcApp',
  meta: meta.app
}, {
  // also listed in getting started (as /content/app): the api routes further down are the ones the router matches
  path: '/api/global-defaults',
  component: PageBcGlobalDefaults,
  render: true,
  category: 'getting-started',
  icon: 'tune-variant',
  name: 'PageBcGlobalDefaults',
  meta: meta.globalDefaults
}, {
  path: '/api/theme-builder',
  component: PageBcThemeBuilder,
  render: true,
  category: 'getting-started',
  icon: 'palette-outline',
  name: 'PageBcThemeBuilder',
  meta: meta.themeBuilder
}, {
  path: '/api/event-bus',
  component: PageBcEventBus,
  render: true,
  category: 'getting-started',
  icon: 'transit-connection-variant',
  name: 'PageBcEventBus',
  meta: meta.eventBus
}, {
  path: '/getting-started/publishing',
  component: PageBcPublishing,
  render: false,
  category: 'getting-started',
  icon: 'npm',
  name: 'PageBcPublishing',
  meta: meta.publishing
}, {
  path: '/getting-started/deployment',
  component: PageBcDeployment,
  render: false,
  category: 'getting-started',
  icon: 'upload',
  name: 'PageBcDeployment',
  meta: meta.deployment
}, {
  path: '/getting-started/roadmap',
  component: PageBcRoadmap,
  render: false,
  category: 'getting-started',
  icon: 'road-variant',
  name: 'PageBcRoadmap',
  meta: meta.roadmap
}, {
  path: '/getting-started/development',
  component: PageBcDevelopment,
  render: true,
  category: 'getting-started',
  icon: 'code-tags',
  name: 'PageBcDevelopment',
  meta: meta.development
}, {
  path: '/getting-started/release-notes',
  component: PageBcReleaseNotes,
  render: true,
  category: 'getting-started',
  icon: 'message-text',
  name: 'PageBcReleaseNotes',
  meta: meta.releaseNotes
}, {
  path: '/content/app',
  component: PageBcApp,
  render: true,
  category: 'content',
  icon: 'apps',
  name: 'PageBcApp',
  meta: meta.app
}, {
  path: '/content/auto-grid',
  component: PageBcAutoGrid,
  render: true,
  category: 'content',
  icon: 'view-grid-outline',
  name: 'PageBcAutoGrid',
  meta: meta.autoGrid
}, {
  path: '/content/highlight',
  component: PageBcHighlight,
  render: true,
  category: 'content',
  icon: 'marker',
  name: 'PageBcHighlight',
  meta: meta.highlight
}, {
  path: '/content/layout',
  component: PageBcLayout,
  render: true,
  category: 'content',
  icon: 'floor-plan',
  name: 'PageBcLayout',
  meta: meta.layout
}, {
  path: '/content/theme',
  component: PageBcTheme,
  render: true,
  category: 'content',
  icon: 'theme-light-dark',
  name: 'PageBcTheme',
  meta: meta.theme
}, {
  path: '/content/heading',
  component: PageBcHeading,
  render: true,
  category: 'content',
  icon: 'page-layout-header',
  name: 'PageBcHeading',
  meta: meta.heading
}, {
  path: '/content/container',
  component: PageBcContainer,
  render: true,
  category: 'content',
  icon: 'archive-outline',
  name: 'PageBcContainer',
  meta: meta.container
}, {
  path: '/content/grid',
  component: PageBcGrid,
  render: true,
  category: 'content',
  icon: 'table-large',
  name: 'PageBcGrid',
  meta: meta.grid
}, {
  path: '/content/table-layout',
  component: PageBcTableLayout,
  render: true,
  category: 'content',
  icon: 'grid',
  name: 'PageBcTableLayout',
  meta: meta.tableLayout
}, {
  path: '/content/colors',
  component: PageBcColors,
  render: true,
  category: 'content',
  icon: 'palette',
  name: 'PageBcColors',
  meta: meta.colors
}, {
  path: '/content/brand-color',
  component: PageBcBrandColor,
  render: true,
  category: 'content',
  icon: 'format-color-fill',
  name: 'PageBcBrandColor',
  meta: meta.brandColor
}, {
  path: '/content/elevation',
  component: PageBcElevation,
  render: true,
  category: 'content',
  icon: 'box-shadow',
  name: 'PageBcElevation',
  meta: meta.elevation
}, {
  path: '/ui/empty',
  component: PageBcEmpty,
  render: true,
  category: 'content',
  icon: 'minus-circle',
  name: 'PageBcEmpty',
  meta: meta.empty
}, {
  path: '/directives/liquid-glass',
  component: PageBcLiquidGlass,
  render: true,
  category: 'content',
  icon: 'liquid-spot',
  name: 'PageBcLiquidGlass',
  meta: meta.liquidGlass
}, {
  path: '/content/navigator-online',
  component: PageBcNavigatorOnline,
  render: true,
  category: 'content',
  icon: 'wifi',
  name: 'PageBcNavigatorOnline',
  meta: meta.navigatorOnline
}, {
  path: '/content/reactive-style',
  component: PageBcReactiveStyle,
  render: true,
  category: 'content',
  icon: 'language-css3',
  name: 'PageBcReactiveStyle',
  meta: meta.reactiveStyle
}, {
  path: '/content/typography',
  component: PageBcTypography,
  render: true,
  category: 'content',
  icon: 'format-size',
  name: 'PageBcTypography',
  meta: meta.typography
}, {
  path: '/content/css-variables',
  component: PageBcCssVariables,
  render: true,
  category: 'content',
  icon: 'variable-box',
  name: 'PageBcCssVariables',
  meta: meta.cssVariables
}, {
  path: '/content/utility-css-classes',
  component: PageBcUtilityCssClasses,
  render: true,
  category: 'content',
  icon: 'language-css3',
  name: 'PageBcUtilityCssClasses',
  meta: meta.utilityCssClasses
}, {
  path: '/content/css-animations',
  component: PageBcCssAnimations,
  render: true,
  category: 'content',
  icon: 'animation',
  name: 'PageBcCssAnimations',
  meta: meta.cssAnimations
}, {
  path: '/content/lorem-ipsum',
  component: PageBcLoremIpsum,
  render: true,
  category: 'content',
  icon: 'format-text',
  name: 'PageBcLoremIpsum',
  meta: meta.loremIpsum
}, {
  path: '/ui/multiline-ellipsis',
  component: PageBcMultilineEllipsis,
  render: true,
  category: 'content',
  icon: 'dots-horizontal-circle-outline',
  name: 'PageBcMultilineEllipsis',
  meta: meta.multilineEllipsis
}, {
  path: '/ui/activity-heatmap',
  component: PageBcActivityHeatmap,
  render: true,
  category: 'ui',
  icon: 'calendar-month',
  name: 'PageBcActivityHeatmap',
  meta: meta.activityHeatmap
}, {
  path: '/ui/ajax-bar',
  component: PageBcAjaxBar,
  render: true,
  category: 'ui',
  icon: 'progress-download',
  name: 'PageBcAjaxBar',
  meta: meta.ajaxBar
}, {
  path: '/ui/alert',
  component: PageBcAlert,
  render: true,
  category: 'ui',
  icon: 'alert',
  name: 'PageBcAlert',
  meta: meta.alert
}, {
  path: '/ui/ambient-image',
  component: PageBcAmbientImage,
  render: true,
  category: 'ui',
  icon: 'television-ambient-light',
  name: 'PageBcAmbientImage',
  meta: meta.ambientImage
}, {
  path: '/content/app',
  component: PageBcApp,
  render: true,
  category: 'ui',
  icon: 'apps',
  name: 'PageBcApp',
  meta: meta.app
}, {
  path: '/ui/audio-player',
  component: PageBcAudioPlayer,
  render: true,
  category: 'ui',
  icon: 'music-circle-outline',
  name: 'PageBcAudioPlayer',
  meta: meta.audioPlayer
}, {
  path: '/ui/avatar',
  component: PageBcAvatar,
  render: true,
  category: 'ui',
  icon: 'account',
  name: 'PageBcAvatar',
  meta: meta.avatar
}, {
  path: '/ui/avatar-group',
  component: PageBcAvatarGroup,
  render: true,
  category: 'ui',
  icon: 'account-multiple',
  name: 'PageBcAvatarGroup',
  meta: meta.avatarGroup
}, {
  path: '/ui/badge',
  component: PageBcBadge,
  render: true,
  category: 'ui',
  icon: 'square-rounded-badge-outline',
  name: 'PageBcBadge',
  meta: meta.badge
}, {
  path: '/ui/banner',
  component: PageBcBanner,
  render: true,
  category: 'ui',
  icon: 'bullhorn',
  name: 'PageBcBanner',
  meta: meta.banner
}, {
  path: '/ui/bottom-navigation',
  component: PageBcBottomNavigation,
  render: true,
  category: 'ui',
  icon: 'page-layout-footer',
  name: 'PageBcBottomNavigation',
  meta: meta.bottomNavigation
}, {
  path: '/ui/bottom-sheet',
  component: PageBcBottomSheet,
  render: true,
  category: 'ui',
  icon: 'dock-bottom',
  name: 'PageBcBottomSheet',
  meta: meta.bottomSheet
}, {
  path: '/content/brand-color',
  component: PageBcBrandColor,
  render: true,
  category: 'ui',
  icon: 'format-color-fill',
  name: 'PageBcBrandColor',
  meta: meta.brandColor
}, {
  path: '/ui/breadcrumbs',
  component: PageBcBreadcrumbs,
  render: true,
  category: 'ui',
  icon: 'navigation',
  name: 'PageBcBreadcrumbs',
  meta: meta.breadcrumbs
}, {
  path: '/ui/btn',
  component: PageBcBtn,
  render: true,
  category: 'ui',
  icon: 'button-cursor',
  name: 'PageBcBtn',
  meta: meta.btn
}, {
  path: '/ui/btn-group',
  component: PageBcBtnGroup,
  render: true,
  category: 'ui',
  icon: 'button-cursor',
  name: 'PageBcBtnGroup',
  meta: meta.btnGroup
}, {
  path: '/ui/calendar',
  component: PageBcCalendar,
  render: true,
  category: 'ui',
  icon: 'calendar-month',
  name: 'PageBcCalendar',
  meta: meta.calendar
}, {
  path: '/ui/card',
  component: PageBcCard,
  render: true,
  category: 'ui',
  icon: 'cards',
  name: 'PageBcCard',
  meta: meta.card
}, {
  path: '/ui/carousel',
  component: PageBcCarousel,
  render: true,
  category: 'ui',
  icon: 'view-carousel',
  name: 'PageBcCarousel',
  meta: meta.carousel
}, {
  path: '/ui/chart',
  component: PageBcChart,
  render: true,
  category: 'ui',
  icon: 'chart-bar',
  name: 'PageBcChart',
  meta: meta.chart
}, {
  path: '/ui/chat-message',
  component: PageBcChatMessage,
  render: true,
  category: 'ui',
  icon: 'message-text-outline',
  name: 'PageBcChatMessage',
  meta: meta.chatMessage
}, {
  path: '/ui/chip',
  component: PageBcChip,
  render: true,
  category: 'ui',
  icon: 'tag',
  name: 'PageBcChip',
  meta: meta.chip
}, {
  path: '/ui/chip-group',
  component: PageBcChipGroup,
  render: true,
  category: 'ui',
  icon: 'tag-multiple-outline',
  name: 'PageBcChipGroup',
  meta: meta.chipGroup
}, {
  path: '/ui/chord-diagram',
  component: PageBcChordDiagram,
  render: true,
  category: 'ui',
  icon: 'guitar-acoustic',
  name: 'PageBcChordDiagram',
  meta: meta.chordDiagram
}, {
  path: '/ui/circular-progress',
  component: PageBcCircularProgress,
  render: true,
  category: 'ui',
  icon: 'circle-slice-5',
  name: 'PageBcCircularProgress',
  meta: meta.circularProgress
}, {
  path: '/ui/code-block',
  component: PageBcCodeBlock,
  render: true,
  category: 'ui',
  icon: 'code-block-tags',
  name: 'PageBcCodeBlock',
  meta: meta.codeBlock
}, {
  path: '/ui/collapsible',
  component: PageBcCollapsible,
  render: true,
  category: 'ui',
  icon: 'format-line-spacing',
  name: 'PageBcCollapsible',
  meta: meta.collapsible
}, {
  path: '/ui/color-picker',
  component: PageBcColorPicker,
  render: true,
  category: 'ui',
  icon: 'palette',
  name: 'PageBcColorPicker',
  meta: meta.colorPicker
}, {
  path: '/ui/command-palette',
  component: PageBcCommandPalette,
  render: true,
  category: 'ui',
  icon: 'apple-keyboard-command',
  name: 'PageBcCommandPalette',
  meta: meta.commandPalette
}, {
  path: '/content/container',
  component: PageBcContainer,
  render: true,
  category: 'ui',
  icon: 'archive-outline',
  name: 'PageBcContainer',
  meta: meta.container
}, {
  path: '/ui/context-menu',
  component: PageBcContextMenu,
  render: true,
  category: 'ui',
  icon: 'chevron-down',
  name: 'PageBcContextMenu',
  meta: meta.contextMenu
}, {
  path: '/ui/copy-btn',
  component: PageBcCopyBtn,
  render: true,
  category: 'ui',
  icon: 'content-copy',
  name: 'PageBcCopyBtn',
  meta: meta.copyBtn
}, {
  path: '/ui/countdown',
  component: PageBcCountdown,
  render: true,
  category: 'ui',
  icon: 'timer-outline',
  name: 'PageBcCountdown',
  meta: meta.countdown
}, {
  path: '/ui/data-table',
  component: PageBcDataTable,
  render: true,
  category: 'ui',
  icon: 'grid',
  name: 'PageBcDataTable',
  meta: meta.dataTable
}, {
  path: '/ui/description-list',
  component: PageBcDescriptionList,
  render: true,
  category: 'ui',
  icon: 'card-account-details-outline',
  name: 'PageBcDescriptionList',
  meta: meta.descriptionList
}, {
  path: '/ui/dialog-box',
  component: PageBcDialogBox,
  render: true,
  category: 'ui',
  icon: 'window-restore',
  name: 'PageBcDialogBox',
  meta: meta.dialogBox
}, {
  path: '/ui/diff-viewer',
  component: PageBcDiffViewer,
  render: true,
  category: 'ui',
  icon: 'file-compare',
  name: 'PageBcDiffViewer',
  meta: meta.diffViewer
}, {
  path: '/ui/divider',
  component: PageBcDivider,
  render: true,
  category: 'ui',
  icon: 'format-line-style',
  name: 'PageBcDivider',
  meta: meta.divider
}, {
  path: '/ui/empty',
  component: PageBcEmpty,
  render: true,
  category: 'ui',
  icon: 'minus-circle',
  name: 'PageBcEmpty',
  meta: meta.empty
}, {
  path: '/ui/fab',
  component: PageBcFab,
  render: true,
  category: 'ui',
  icon: 'plus-circle',
  name: 'PageBcFab',
  meta: meta.fab
}, {
  path: '/ui/flag',
  component: PageBcFlag,
  render: true,
  category: 'ui',
  icon: 'flag',
  name: 'PageBcFlag',
  meta: meta.flag
}, {
  path: '/content/grid',
  component: PageBcGrid,
  render: true,
  category: 'ui',
  icon: 'table-large',
  name: 'PageBcGrid',
  meta: meta.grid
}, {
  path: '/ui/guitar-tuner',
  component: PageBcGuitarTuner,
  render: true,
  category: 'ui',
  icon: 'tune-vertical',
  name: 'PageBcGuitarTuner',
  meta: meta.guitarTuner
}, {
  path: '/content/heading',
  component: PageBcHeading,
  render: true,
  category: 'ui',
  icon: 'page-layout-header',
  name: 'PageBcHeading',
  meta: meta.heading
}, {
  path: '/ui/icon',
  component: PageBcIcon,
  render: true,
  category: 'ui',
  icon: 'emoticon',
  name: 'PageBcIcon',
  meta: meta.icon
}, {
  path: '/ui/image-compare',
  component: PageBcImageCompare,
  render: true,
  category: 'ui',
  icon: 'compare',
  name: 'PageBcImageCompare',
  meta: meta.imageCompare
}, {
  path: '/ui/image-cropper',
  component: PageBcImageCropper,
  render: true,
  category: 'ui',
  icon: 'crop',
  name: 'PageBcImageCropper',
  meta: meta.imageCropper
}, {
  path: '/ui/image-loupe',
  component: PageBcImageLoupe,
  render: true,
  category: 'ui',
  icon: 'magnify-scan',
  name: 'PageBcImageLoupe',
  meta: meta.imageLoupe
}, {
  path: '/ui/json-viewer',
  component: PageBcJsonViewer,
  render: true,
  category: 'ui',
  icon: 'code-json',
  name: 'PageBcJsonViewer',
  meta: meta.jsonViewer
}, {
  path: '/ui/kbd',
  component: PageBcKbd,
  render: true,
  category: 'ui',
  icon: 'keyboard',
  name: 'PageBcKbd',
  meta: meta.kbd
}, {
  path: '/ui/kpi',
  component: PageBcKpi,
  render: true,
  category: 'ui',
  icon: 'bullseye-arrow',
  name: 'PageBcKpi',
  meta: meta.kpi
}, {
  path: '/content/layout',
  component: PageBcLayout,
  render: true,
  category: 'ui',
  icon: 'floor-plan',
  name: 'PageBcLayout',
  meta: meta.layout
}, {
  path: '/ui/lazy-image',
  component: PageBcLazyImage,
  render: true,
  category: 'ui',
  icon: 'image',
  name: 'PageBcLazyImage',
  meta: meta.lazyImage
}, {
  path: '/ui/lightbox',
  component: PageBcLightbox,
  render: true,
  category: 'ui',
  icon: 'image-multiple-outline',
  name: 'PageBcLightbox',
  meta: meta.lightbox
}, {
  path: '/ui/list',
  component: PageBcList,
  render: true,
  category: 'ui',
  icon: 'view-list',
  name: 'PageBcList',
  meta: meta.list
}, {
  path: '/ui/loading-overlay',
  component: PageBcLoadingOverlay,
  render: true,
  category: 'ui',
  icon: 'reload',
  name: 'PageBcLoadingOverlay',
  meta: meta.loadingOverlay
}, {
  path: '/content/lorem-ipsum',
  component: PageBcLoremIpsum,
  render: true,
  category: 'ui',
  icon: 'format-text',
  name: 'PageBcLoremIpsum',
  meta: meta.loremIpsum
}, {
  path: '/ui/marquee',
  component: PageBcMarquee,
  render: true,
  category: 'ui',
  icon: 'format-text-wrapping-overflow',
  name: 'PageBcMarquee',
  meta: meta.marquee
}, {
  path: '/ui/meter-group',
  component: PageBcMeterGroup,
  render: true,
  category: 'ui',
  icon: 'ruler',
  name: 'PageBcMeterGroup',
  meta: meta.meterGroup
}, {
  path: '/ui/model-viewer',
  component: PageBcModelViewer,
  render: true,
  category: 'ui',
  icon: 'cube-scan',
  name: 'PageBcModelViewer',
  meta: meta.modelViewer
}, {
  path: '/ui/multiline-ellipsis',
  component: PageBcMultilineEllipsis,
  render: true,
  category: 'ui',
  icon: 'dots-horizontal-circle-outline',
  name: 'PageBcMultilineEllipsis',
  meta: meta.multilineEllipsis
}, {
  path: '/ui/notification',
  component: PageBcNotification,
  render: true,
  category: 'ui',
  icon: 'message-badge-outline',
  name: 'PageBcNotification',
  meta: meta.notification
}, {
  path: '/ui/number-ticker',
  component: PageBcNumberTicker,
  render: true,
  category: 'ui',
  icon: 'counter',
  name: 'PageBcNumberTicker',
  meta: meta.numberTicker
}, {
  path: '/ui/org-chart',
  component: PageBcOrgChart,
  render: true,
  category: 'ui',
  icon: 'sitemap',
  name: 'PageBcOrgChart',
  meta: meta.orgChart
}, {
  path: '/ui/pager',
  component: PageBcPager,
  render: true,
  category: 'ui',
  icon: 'page-last',
  name: 'PageBcPager',
  meta: meta.pager
}, {
  path: '/ui/parallax',
  component: PageBcParallax,
  render: true,
  category: 'ui',
  icon: 'layers-triple-outline',
  name: 'PageBcParallax',
  meta: meta.parallax
}, {
  path: '/ui/particles',
  component: PageBcParticles,
  render: true,
  category: 'ui',
  icon: 'atom',
  name: 'PageBcParticles',
  meta: meta.particles
}, {
  path: '/ui/pedalboard',
  component: PageBcPedalboard,
  render: true,
  category: 'ui',
  icon: 'guitar-electric',
  name: 'PageBcPedalboard',
  meta: meta.pedalboard
}, {
  path: '/ui/popover',
  component: PageBcPopover,
  render: true,
  category: 'ui',
  icon: 'message-processing-outline',
  name: 'PageBcPopover',
  meta: meta.popover
}, {
  path: '/ui/pricing-table',
  component: PageBcPricingTable,
  render: true,
  category: 'ui',
  icon: 'tag-multiple-outline',
  name: 'PageBcPricingTable',
  meta: meta.pricingTable
}, {
  path: '/ui/progressbar',
  component: PageBcProgressbar,
  render: true,
  category: 'ui',
  icon: 'thermometer-lines',
  name: 'PageBcProgressbar',
  meta: meta.progressbar
}, {
  path: '/ui/pull-to-refresh',
  component: PageBcPullToRefresh,
  render: true,
  category: 'ui',
  icon: 'gesture-swipe-down',
  name: 'PageBcPullToRefresh',
  meta: meta.pullToRefresh
}, {
  path: '/ui/qr-code',
  component: PageBcQrCode,
  render: true,
  category: 'ui',
  icon: 'qrcode',
  name: 'PageBcQrCode',
  meta: meta.qrCode
}, {
  path: '/ui/relative-time',
  component: PageBcRelativeTime,
  render: true,
  category: 'ui',
  icon: 'history',
  name: 'PageBcRelativeTime',
  meta: meta.relativeTime
}, {
  path: '/ui/scratch-card',
  component: PageBcScratchCard,
  render: true,
  category: 'ui',
  icon: 'ticket-percent-outline',
  name: 'PageBcScratchCard',
  meta: meta.scratchCard
}, {
  path: '/ui/scroll-progress',
  component: PageBcScrollProgress,
  render: true,
  category: 'ui',
  icon: 'progress-check',
  name: 'PageBcScrollProgress',
  meta: meta.scrollProgress
}, {
  path: '/ui/scrollspy',
  component: PageBcScrollspy,
  render: true,
  category: 'ui',
  icon: 'table-of-contents',
  name: 'PageBcScrollspy',
  meta: meta.scrollspy
}, {
  path: '/ui/secret',
  component: PageBcSecret,
  render: true,
  category: 'ui',
  icon: 'eye-off-outline',
  name: 'PageBcSecret',
  meta: meta.secret
}, {
  path: '/ui/skeleton-loader',
  component: PageBcSkeletonLoader,
  render: true,
  category: 'ui',
  icon: 'monitor-dashboard',
  name: 'PageBcSkeletonLoader',
  meta: meta.skeletonLoader
}, {
  path: '/ui/snackbar',
  component: PageBcSnackbar,
  render: true,
  category: 'ui',
  icon: 'notification-clear-all',
  name: 'PageBcSnackbar',
  meta: meta.snackbar
}, {
  path: '/ui/sparklines',
  component: PageBcSparklines,
  render: true,
  category: 'ui',
  icon: 'chart-line-variant',
  name: 'PageBcSparklines',
  meta: meta.sparklines
}, {
  path: '/ui/speed-dial',
  component: PageBcSpeedDial,
  render: true,
  category: 'ui',
  icon: 'knob',
  name: 'PageBcSpeedDial',
  meta: meta.speedDial
}, {
  path: '/ui/split-btn',
  component: PageBcSplitBtn,
  render: true,
  category: 'ui',
  icon: 'arrow-down-bold-box',
  name: 'PageBcSplitBtn',
  meta: meta.splitBtn
}, {
  path: '/ui/splitter',
  component: PageBcSplitter,
  render: true,
  category: 'ui',
  icon: 'view-split-vertical',
  name: 'PageBcSplitter',
  meta: meta.splitter
}, {
  path: '/ui/status-dot',
  component: PageBcStatusDot,
  render: true,
  category: 'ui',
  icon: 'circle-medium',
  name: 'PageBcStatusDot',
  meta: meta.statusDot
}, {
  path: '/ui/stepper',
  component: PageBcStepper,
  render: true,
  category: 'ui',
  icon: 'stairs-up',
  name: 'PageBcStepper',
  meta: meta.stepper
}, {
  path: '/ui/svg-icon',
  component: PageBcSvgIcon,
  render: true,
  category: 'ui',
  icon: 'svg',
  name: 'PageBcSvgIcon',
  meta: meta.svgIcon
}, {
  path: '/ui/svg-map',
  component: PageBcSvgMap,
  render: true,
  category: 'ui',
  icon: 'map-outline',
  name: 'PageBcSvgMap',
  meta: meta.svgMap
}, {
  path: '/ui/swipeable-list',
  component: PageBcSwipeableList,
  render: true,
  category: 'ui',
  icon: 'gesture-swipe-horizontal',
  name: 'PageBcSwipeableList',
  meta: meta.swipeableList
}, {
  path: '/ui/system-bar',
  component: PageBcSystemBar,
  render: true,
  category: 'ui',
  icon: 'dock-window',
  name: 'PageBcSystemBar',
  meta: meta.systemBar
}, {
  path: '/content/table-layout',
  component: PageBcTableLayout,
  render: true,
  category: 'ui',
  icon: 'grid',
  name: 'PageBcTableLayout',
  meta: meta.tableLayout
}, {
  path: '/ui/tabs',
  component: PageBcTabs,
  render: true,
  category: 'ui',
  icon: 'tab',
  name: 'PageBcTabs',
  meta: meta.tabs
}, {
  path: '/ui/terminal',
  component: PageBcTerminal,
  render: true,
  category: 'ui',
  icon: 'console',
  name: 'PageBcTerminal',
  meta: meta.terminal
}, {
  path: '/ui/theme-toggle',
  component: PageBcThemeToggle,
  render: true,
  category: 'ui',
  icon: 'brightness-6',
  name: 'PageBcThemeToggle',
  meta: meta.themeToggle
}, {
  path: '/ui/timeline',
  component: PageBcTimeline,
  render: true,
  category: 'ui',
  icon: 'timeline',
  name: 'PageBcTimeline',
  meta: meta.timeline
}, {
  path: '/ui/toolbar',
  component: PageBcToolbar,
  render: true,
  category: 'ui',
  icon: 'page-layout-header',
  name: 'PageBcToolbar',
  meta: meta.toolbar
}, {
  path: '/ui/tooltip',
  component: PageBcTooltip,
  render: true,
  category: 'ui',
  icon: 'tooltip',
  name: 'PageBcTooltip',
  meta: meta.tooltip
}, {
  path: '/ui/tour',
  component: PageBcTour,
  render: true,
  category: 'ui',
  icon: 'map-marker-path',
  name: 'PageBcTour',
  meta: meta.tour
}, {
  path: '/ui/treeview',
  component: PageBcTreeview,
  render: true,
  category: 'ui',
  icon: 'file-tree',
  name: 'PageBcTreeview',
  meta: meta.treeview
}, {
  path: '/ui/vid',
  component: PageBcVid,
  render: true,
  category: 'ui',
  icon: 'video',
  name: 'PageBcVid',
  meta: meta.vid
}, {
  path: '/ui/video-player',
  component: PageBcVideoPlayer,
  render: true,
  category: 'ui',
  icon: 'play-box-outline',
  name: 'PageBcVideoPlayer',
  meta: meta.videoPlayer
}, {
  path: '/ui/watermark',
  component: PageBcWatermark,
  render: true,
  category: 'ui',
  icon: 'watermark',
  name: 'PageBcWatermark',
  meta: meta.watermark
}, {
  path: '/forms/async-form',
  component: PageBcAsyncForm,
  render: true,
  category: 'forms',
  icon: 'cards-variant',
  name: 'PageBcAsyncForm',
  meta: meta.asyncForm
}, {
  path: '/forms/auth-form',
  component: PageBcAuthForm,
  render: true,
  category: 'forms',
  icon: 'account-key-outline',
  name: 'PageBcAuthForm',
  meta: meta.authForm
}, {
  path: '/forms/autocomplete',
  component: PageBcAutocomplete,
  render: true,
  category: 'forms',
  icon: 'form-textbox',
  name: 'PageBcAutocomplete',
  meta: meta.autocomplete
}, {
  path: '/ui/btn',
  component: PageBcBtn,
  render: true,
  category: 'forms',
  icon: 'button-cursor',
  name: 'PageBcBtn',
  meta: meta.btn
}, {
  path: '/forms/checkbox',
  component: PageBcCheckbox,
  render: true,
  category: 'forms',
  icon: 'checkbox-marked-outline',
  name: 'PageBcCheckbox',
  meta: meta.checkbox
}, {
  path: '/forms/checkbox-group',
  component: PageBcCheckboxGroup,
  render: true,
  category: 'forms',
  icon: 'checkbox-multiple-marked-outline',
  name: 'PageBcCheckboxGroup',
  meta: meta.checkboxGroup
}, {
  path: '/forms/chip-input',
  component: PageBcChipInput,
  render: true,
  category: 'forms',
  icon: 'tag-multiple',
  name: 'PageBcChipInput',
  meta: meta.chipInput
}, {
  // deliberately listed twice: under ui (above) and here under forms, so the page shows in both categories
  path: '/forms/chmod',
  component: PageBcChmod,
  render: true,
  category: 'forms',
  icon: 'file-lock-outline',
  name: 'PageBcChmod',
  meta: meta.chmod
}, {
  path: '/ui/color-picker',
  component: PageBcColorPicker,
  render: true,
  category: 'forms',
  icon: 'palette',
  name: 'PageBcColorPicker',
  meta: meta.colorPicker
}, {
  path: '/forms/date-picker',
  component: PageBcDatePicker,
  render: true,
  category: 'forms',
  icon: 'calendar-edit',
  name: 'PageBcDatePicker',
  meta: meta.datePicker
}, {
  path: '/forms/date-time-picker',
  component: PageBcDateTimePicker,
  render: true,
  category: 'forms',
  icon: 'calendar-clock',
  name: 'PageBcDateTimePicker',
  meta: meta.dateTimePicker
}, {
  path: '/forms/dropdown',
  component: PageBcDropdown,
  render: true,
  category: 'forms',
  icon: 'chevron-down',
  name: 'PageBcDropdown',
  meta: meta.dropdown
}, {
  path: '/forms/fieldset',
  component: PageBcFieldset,
  render: true,
  category: 'forms',
  icon: 'select-group',
  name: 'PageBcFieldset',
  meta: meta.fieldset
}, {
  path: '/forms/inline-edit',
  component: PageBcInlineEdit,
  render: true,
  category: 'forms',
  icon: 'pencil-outline',
  name: 'PageBcInlineEdit',
  meta: meta.inlineEdit
}, {
  path: '/forms/knob',
  component: PageBcKnob,
  render: true,
  category: 'forms',
  icon: 'rotate-right',
  name: 'PageBcKnob',
  meta: meta.knob
}, {
  path: '/forms/mention',
  component: PageBcMention,
  render: true,
  category: 'forms',
  icon: 'at',
  name: 'PageBcMention',
  meta: meta.mention
}, {
  path: '/forms/number-field',
  component: PageBcNumberField,
  render: true,
  category: 'forms',
  icon: 'numeric',
  name: 'PageBcNumberField',
  meta: meta.numberField
}, {
  path: '/forms/otp-input',
  component: PageBcOtpInput,
  render: true,
  category: 'forms',
  icon: 'form-textbox-password',
  name: 'PageBcOtpInput',
  meta: meta.otpInput
}, {
  path: '/forms/phone-input',
  component: PageBcPhoneInput,
  render: true,
  category: 'forms',
  icon: 'phone-outline',
  name: 'PageBcPhoneInput',
  meta: meta.phoneInput
}, {
  path: '/forms/radio-group',
  component: PageBcRadioGroup,
  render: true,
  category: 'forms',
  icon: 'radiobox-marked',
  name: 'PageBcRadioGroup',
  meta: meta.radioGroup
}, {
  path: '/forms/range-slider',
  component: PageBcRangeSlider,
  render: true,
  category: 'forms',
  icon: 'ray-start-vertex-end',
  name: 'PageBcRangeSlider',
  meta: meta.rangeSlider
}, {
  path: '/forms/rating',
  component: PageBcRating,
  render: true,
  category: 'forms',
  icon: 'star',
  name: 'PageBcRating',
  meta: meta.rating
}, {
  path: '/forms/editor',
  component: PageBcEditor,
  render: true,
  category: 'forms',
  icon: 'text-box-edit-outline',
  name: 'PageBcEditor',
  meta: meta.editor
}, {
  path: '/forms/schema-form',
  component: PageBcSchemaForm,
  render: true,
  category: 'forms',
  icon: 'code-json',
  name: 'PageBcSchemaForm',
  meta: meta.schemaForm
}, {
  path: '/forms/segmented-control',
  component: PageBcSegmentedControl,
  render: true,
  category: 'forms',
  icon: 'toggle-switch-variant-off',
  name: 'PageBcSegmentedControl',
  meta: meta.segmentedControl
}, {
  path: '/forms/shortcut-input',
  component: PageBcShortcutInput,
  render: true,
  category: 'forms',
  icon: 'keyboard-outline',
  name: 'PageBcShortcutInput',
  meta: meta.shortcutInput
}, {
  path: '/forms/signature-pad',
  component: PageBcSignaturePad,
  render: true,
  category: 'forms',
  icon: 'draw',
  name: 'PageBcSignaturePad',
  meta: meta.signaturePad
}, {
  path: '/forms/slider',
  component: PageBcSlider,
  render: true,
  category: 'forms',
  icon: 'ray-vertex',
  name: 'PageBcSlider',
  meta: meta.slider
}, {
  path: '/forms/switcher',
  component: PageBcSwitcher,
  render: true,
  category: 'forms',
  icon: 'toggle-switch',
  name: 'PageBcSwitcher',
  meta: meta.switcher
}, {
  path: '/forms/text-field',
  component: PageBcTextField,
  render: true,
  category: 'forms',
  icon: 'form-textbox',
  name: 'PageBcTextField',
  meta: meta.textField
}, {
  path: '/forms/time-picker',
  component: PageBcTimePicker,
  render: true,
  category: 'forms',
  icon: 'clock-outline',
  name: 'PageBcTimePicker',
  meta: meta.timePicker
}, {
  path: '/forms/transfer',
  component: PageBcTransfer,
  render: true,
  category: 'forms',
  icon: 'swap-horizontal',
  name: 'PageBcTransfer',
  meta: meta.transfer
}, {
  path: '/forms/tree-select',
  component: PageBcTreeSelect,
  render: true,
  category: 'forms',
  icon: 'file-tree',
  name: 'PageBcTreeSelect',
  meta: meta.treeSelect
}, {
  path: '/forms/upload',
  component: PageBcUpload,
  render: true,
  category: 'forms',
  icon: 'upload-box',
  name: 'PageBcUpload',
  meta: meta.upload
}, {
  path: '/forms/weekly-hours',
  component: PageBcWeeklyHours,
  render: true,
  category: 'forms',
  icon: 'store-clock-outline',
  name: 'PageBcWeeklyHours',
  meta: meta.weeklyHours
}, {
  path: '/directives/aspect-ratio',
  component: PageBcAspectRatio,
  render: true,
  category: 'directives',
  icon: 'move-resize',
  name: 'PageBcAspectRatio',
  meta: meta.aspectRatio
}, {
  path: '/directives/blur',
  component: PageBcBlur,
  render: true,
  category: 'directives',
  icon: 'blur-linear',
  name: 'PageBcBlur',
  meta: meta.blur
}, {
  path: '/directives/click-outside',
  component: PageBcClickOutside,
  render: true,
  category: 'directives',
  icon: 'gesture-tap',
  name: 'PageBcClickOutside',
  meta: meta.clickOutside
}, {
  path: '/directives/default-btn',
  component: PageBcDefaultBtn,
  render: true,
  category: 'directives',
  icon: 'button-pointer',
  name: 'PageBcDefaultBtn',
  meta: meta.defaultBtn
}, {
  path: '/directives/gradient-text',
  component: PageBcGradientText,
  render: true,
  category: 'directives',
  icon: 'gradient-horizontal',
  name: 'PageBcGradientText',
  meta: meta.gradientText
}, {
  path: '/directives/intersect',
  component: PageBcIntersect,
  render: true,
  category: 'directives',
  icon: 'vector-intersection',
  name: 'PageBcIntersect',
  meta: meta.intersect
}, {
  path: '/directives/liquid-glass',
  component: PageBcLiquidGlass,
  render: true,
  category: 'directives',
  icon: 'liquid-spot',
  name: 'PageBcLiquidGlass',
  meta: meta.liquidGlass
}, {
  path: '/directives/mask',
  component: PageBcMask,
  render: true,
  category: 'directives',
  icon: 'form-textbox',
  name: 'PageBcMask',
  meta: meta.mask
}, {
  path: '/directives/resize',
  component: PageBcResize,
  render: true,
  category: 'directives',
  icon: 'resize',
  name: 'PageBcResize',
  meta: meta.resize
}, {
  path: '/directives/ripple',
  component: PageBcRipple,
  render: true,
  category: 'directives',
  icon: 'cursor-default-click',
  name: 'PageBcRipple',
  meta: meta.ripple
}, {
  path: '/directives/scroll-lock',
  component: PageBcScrollLock,
  render: true,
  category: 'directives',
  icon: 'arrow-vertical-lock',
  name: 'PageBcScrollLock',
  meta: meta.scrollLock
}, {
  path: '/directives/shortcut',
  component: PageBcShortcut,
  render: true,
  category: 'directives',
  icon: 'keyboard-outline',
  name: 'PageBcShortcut',
  meta: meta.shortcut
}, {
  path: '/directives/tooltip',
  component: PageBcTooltipDirective,
  render: true,
  category: 'directives',
  icon: 'tooltip',
  name: 'PageBcTooltipDirective',
  meta: meta.tooltipDirective
}, {
  path: '/api/date-and-time-helpers',
  component: PageBcDateAndTimeHelpers,
  render: true,
  category: 'api',
  icon: 'calendar-clock',
  name: 'PageBcDateAndTimeHelpers',
  meta: meta.dateAndTimeHelpers
}, {
  path: '/api/event-bus',
  component: PageBcEventBus,
  render: true,
  category: 'api',
  icon: 'transit-connection-variant',
  name: 'PageBcEventBus',
  meta: meta.eventBus
}, {
  path: '/api/global-defaults',
  component: PageBcGlobalDefaults,
  render: true,
  category: 'api',
  icon: 'tune-variant',
  name: 'PageBcGlobalDefaults',
  meta: meta.globalDefaults
}, {
  path: '/api/messages-and-dialogs',
  component: PageBcMessagesAndDialogs,
  render: true,
  category: 'api',
  icon: 'message-alert-outline',
  name: 'PageBcMessagesAndDialogs',
  meta: meta.messagesAndDialogs
}, {
  path: '/api/theme-builder',
  component: PageBcThemeBuilder,
  render: true,
  category: 'api',
  icon: 'palette-outline',
  name: 'PageBcThemeBuilder',
  meta: meta.themeBuilder
}, {
  path: '/about/comparison',
  component: PageBcComparison,
  render: true,
  category: 'about',
  icon: 'compare',
  name: 'PageBcComparison',
  meta: meta.comparison
}, {
  path: '/about/contributors',
  component: PageBcContributors,
  render: true,
  category: 'about',
  icon: 'account-group-outline',
  name: 'PageBcContributors',
  meta: meta.contributors
}, {
  path: '/about/code-of-conduct',
  component: PageBcCodeOfConduct,
  render: true,
  category: 'about',
  icon: 'handshake-outline',
  name: 'PageBcCodeOfConduct',
  meta: meta.codeOfConduct
}, {
  path: '/about/security',
  component: PageBcSecurity,
  render: true,
  category: 'about',
  icon: 'shield-lock-outline',
  name: 'PageBcSecurity',
  meta: meta.security
}, {
  path: '/about/license',
  component: PageBcLicense,
  render: true,
  category: 'about',
  icon: 'scale-balance',
  name: 'PageBcLicense',
  meta: meta.license
}, {
  // private: no category, or the about page would have it (hidden) in its html
  path: '/about/npm-downloads',
  component: PageBcNpmDownloads,
  render: false,
  category: null,
  icon: 'chart-line',
  name: 'PageBcNpmDownloads',
  meta: meta.npmDownloads
}, {
  // moved from the ui category (3.23.0)
  path: '/ui/editor',
  redirect: '/forms/editor',
  render: false
}, {
  // moved from the ui category (3.8.0)
  path: '/ui/rating',
  redirect: '/forms/rating',
  render: false
}, {
  path: '/:pathMatch(.*)*',
  redirect: '/',
  render: false
}]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// a lazy page chunk can fail to load when the site was deployed while the tab was open (the old hashed file names
// are gone): load the target page with a full page load instead, which gets the new index.js.
// The sessionStorage flag prevents a reload loop if the chunk is really missing.
const CHUNK_RELOAD_KEY = 'bcq-chunk-reload'
const isChunkLoadError = error => /dynamically imported module|Importing a module script failed|Unable to preload CSS/i.test(error?.message || '')

router.onError((error, to) => {
  if (!isChunkLoadError(error)) {
    return
  }
  try {
    if (sessionStorage.getItem(CHUNK_RELOAD_KEY) === to.fullPath) {
      return
    }
    sessionStorage.setItem(CHUNK_RELOAD_KEY, to.fullPath)
  } catch (e) {}
  window.location.assign(to.fullPath)
})

router.afterEach(() => {
  try {
    sessionStorage.removeItem(CHUNK_RELOAD_KEY)
  } catch (e) {}
})

export default router
