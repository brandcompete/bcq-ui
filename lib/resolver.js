/*!
 * Becquerel UI for Vue 3 v3.41.0 - resolver for unplugin-vue-components
 * @martin.ivanov.brandcompete/bcq-ui
 * Docs: https://bcq-ui.brandcompete.com/
 * Released under the MIT License.
 */

const COMPONENTS = new Set(["BcActivityHeatmap","BcAjaxBar","BcAlert","BcAmbientImage","BcApp","BcAsyncForm","BcAudioPlayer","BcAuthForm","BcAutoGrid","BcAutocomplete","BcAvatar","BcAvatarGroup","BcBadge","BcBanner","BcBottomNavigation","BcBottomSheet","BcBrandColor","BcBreadcrumbs","BcBreadcrumbsItem","BcBtn","BcBtnGroup","BcCalendar","BcCard","BcCardActions","BcCardText","BcCardTitle","BcCarousel","BcCarouselSlide","BcChart","BcChatMessage","BcChatTyping","BcCheckbox","BcCheckboxGroup","BcChip","BcChipGroup","BcChipInput","BcChmod","BcChordDiagram","BcCircularProgress","BcCodeBlock","BcCollapsible","BcCollapsibleItem","BcColorPicker","BcCommandPalette","BcConfetti","BcConfirmDialog","BcContainer","BcContextMenu","BcCopyBtn","BcCountdown","BcDataTable","BcDatePicker","BcDateTimePicker","BcDescriptionList","BcDialogBox","BcDiffViewer","BcDivider","BcDropdown","BcEditor","BcEmpty","BcFab","BcFieldset","BcFlag","BcGrid","BcGridCol","BcGuitarTuner","BcHeading","BcHighlight","BcIcon","BcImageCompare","BcImageCropper","BcImageLoupe","BcInlineEdit","BcJsonViewer","BcKbd","BcKnob","BcKpi","BcLayout","BcLazyImage","BcLightbox","BcList","BcListItem","BcListItemContent","BcListItemContentSubTitle","BcListItemContentTitle","BcListItemIcon","BcLoadingOverlay","BcLoremIpsum","BcMarquee","BcMention","BcMeterGroup","BcMeterGroupItem","BcModelViewer","BcMultilineEllipsis","BcNavigatorOnline","BcNotification","BcNumberField","BcNumberTicker","BcOrgChart","BcOtpInput","BcPager","BcParallax","BcParallaxLayer","BcParticles","BcPedalboard","BcPedalboardSplit","BcPhoneInput","BcPopover","BcPricingPlan","BcPricingTable","BcProgressbar","BcPullToRefresh","BcQrCode","BcRadio","BcRadioGroup","BcRangeSlider","BcRating","BcReactiveStyle","BcRelativeTime","BcSchemaForm","BcScratchCard","BcScrollProgress","BcScrollspy","BcSecret","BcSegmentedControl","BcShortcutInput","BcSignaturePad","BcSkeletonLoader","BcSlider","BcSnackbar","BcSparklines","BcSpeedDial","BcSplitBtn","BcSplitter","BcSplitterPane","BcStatusDot","BcStepper","BcStepperStep","BcStompBox","BcSvgIcon","BcSvgMap","BcSwipeableList","BcSwipeableListItem","BcSwitcher","BcSystemBar","BcTableLayout","BcTableLayoutCell","BcTableLayoutRow","BcTabs","BcTabsPanel","BcTerminal","BcTextField","BcTextFieldLabel","BcThemeToggle","BcTimePicker","BcTimeline","BcToolbar","BcToolbarActions","BcToolbarDivider","BcToolbarIcon","BcToolbarSpacer","BcToolbarTitle","BcTooltip","BcTour","BcTransfer","BcTreeSelect","BcTreeview","BcUpload","BcVid","BcVideoPlayer","BcWatermark","BcWeeklyHours"])
const DIRECTIVES = new Set(["AspectRatio","Blur","ClickOutside","DefaultBtn","GradientText","Intersect","LiquidGlass","Mask","Resize","Ripple","ScrollLock","Shortcut","Tooltip"])
const FROM = "@martin.ivanov.brandcompete/bcq-ui"

/**
 * Resolves <bc-*> components and the v-* directives of Becquerel UI for Vue 3 to named imports from the package.
 * options.directives: false leaves the directives alone (e.g. when they are registered by hand).
 */
export function BcqUiResolver (options = {}) {
  const resolvers = [{
    type: 'component',
    resolve: name => COMPONENTS.has(name) ? { name, from: FROM } : undefined
  }]
  if (options.directives !== false) {
    resolvers.push({
      type: 'directive',
      resolve: name => DIRECTIVES.has(name) ? { name: `v${name}`, from: FROM } : undefined
    })
  }
  return resolvers
}

export default BcqUiResolver
