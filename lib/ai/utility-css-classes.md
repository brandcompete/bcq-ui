# Utility CSS classes

Utility CSS classes provide a fast and consistent way to apply common styles across applications built with the library. They cover frequently used properties such as typography, spacing (margins and paddings), elevation, sizing, and flex layouts. By using small, focused classes, developers can compose interfaces quickly while maintaining visual consistency and predictable behavior. This approach reduces the need for custom CSS and helps enforce a shared design language across all apps built with the library.

If you want to dive deeper to these predefined classes, also check our [css-animations](https://bcq-ui.brandcompete.com/content/css-animations/), [typography](https://bcq-ui.brandcompete.com/content/typography/) and [css-variables](https://bcq-ui.brandcompete.com/content/css-variables/).

The classes that exist in Becquerel UI 3.28.0, by style file. Use only these: the library is not Tailwind.
Responsive grid columns use breakpoint prefixes (`xs:col-12 md:col-6`). Colors and fonts are CSS variables
(`variables.css`). Details: https://bcq-ui.brandcompete.com/content/utility-css-classes/

## animation

`animate-bounce` `animate-fade` `animate-none` `animate-ping` `animate-pulse` `animate-pulse-x` `animate-pulse-y` `animate-spin` `animate-wave`

## border

`border-0` `border-1` `border-2` `border-3` `border-4` `border-5` `border-6` `border-7` `border-8` `border-9` `border-10` `border-bottom-1` `border-bottom-2` `border-bottom-3` `border-bottom-none` `border-circle` `border-circle-bottom` `border-circle-left` `border-circle-right` `border-circle-top` `border-dashed` `border-dotted` `border-double` `border-inset` `border-left-1` `border-left-2` `border-left-3` `border-left-none` `border-none` `border-noround` `border-noround-bottom` `border-noround-left` `border-noround-right` `border-noround-top` `border-right-1` `border-right-2` `border-right-3` `border-right-none` `border-round-2xl` `border-round-3xl` `border-round-bottom` `border-round-bottom-2xl` `border-round-bottom-3xl` `border-round-bottom-lg` `border-round-bottom-md` `border-round-bottom-sm` `border-round-bottom-xl` `border-round-bottom-xs` `border-round-circle` `border-round-full` `border-round-left` `border-round-left-2xl` `border-round-left-3xl` `border-round-left-lg` `border-round-left-md` `border-round-left-sm` `border-round-left-xl` `border-round-left-xs` `border-round-lg` `border-round-md` `border-round-none` `border-round-right` `border-round-right-2xl` `border-round-right-3xl` `border-round-right-lg` `border-round-right-md` `border-round-right-sm` `border-round-right-xl` `border-round-right-xs` `border-round-sm` `border-round-top` `border-round-top-2xl` `border-round-top-3xl` `border-round-top-lg` `border-round-top-md` `border-round-top-sm` `border-round-top-xl` `border-round-top-xs` `border-round-xl` `border-round-xs` `border-solid` `border-top-1` `border-top-2` `border-top-3` `border-top-none` `border-x-1` `border-x-2` `border-x-3` `border-x-none` `border-y-1` `border-y-2` `border-y-3` `border-y-none`

## colors

`background-unset` `bg-caution-ghost` `bg-caution-outline` `bg-caution-soft` `bg-caution-solid` `bg-danger-ghost` `bg-danger-outline` `bg-danger-soft` `bg-danger-solid` `bg-discovery-ghost` `bg-discovery-outline` `bg-discovery-soft` `bg-discovery-solid` `bg-info-ghost` `bg-info-outline` `bg-info-soft` `bg-info-solid` `bg-primary-ghost` `bg-primary-outline` `bg-primary-soft` `bg-primary-solid` `bg-secondary-ghost` `bg-secondary-outline` `bg-secondary-soft` `bg-secondary-solid` `bg-success-ghost` `bg-success-outline` `bg-success-soft` `bg-success-solid`

## effects

`animate-height` `clip-0` `grayscale` `hover:opacity-0` `hover:opacity-05` `hover:opacity-10` `hover:opacity-15` `hover:opacity-20` `hover:opacity-25` `hover:opacity-30` `hover:opacity-35` `hover:opacity-40` `hover:opacity-45` `hover:opacity-50` `hover:opacity-55` `hover:opacity-60` `hover:opacity-65` `hover:opacity-70` `hover:opacity-75` `hover:opacity-80` `hover:opacity-85` `hover:opacity-90` `hover:opacity-95` `hover:opacity-100` `opacity-0` `opacity-05` `opacity-10` `opacity-15` `opacity-20` `opacity-25` `opacity-30` `opacity-35` `opacity-40` `opacity-45` `opacity-50` `opacity-55` `opacity-60` `opacity-65` `opacity-70` `opacity-75` `opacity-80` `opacity-85` `opacity-90` `opacity-95` `opacity-100`

## elevation

`shadow-1` `shadow-2` `shadow-2xl` `shadow-3` `shadow-3xl` `shadow-4` `shadow-4xl` `shadow-5` `shadow-5xl` `shadow-6` `shadow-6xl` `shadow-7` `shadow-7xl` `shadow-8` `shadow-9` `shadow-10` `shadow-11` `shadow-lg` `shadow-md` `shadow-none` `shadow-sm` `shadow-xl` `shadow-xs`

## flexbox

`-flex-order-1` `align-content-around` `align-content-between` `align-content-center` `align-content-end` `align-content-evenly` `align-content-start` `align-items-baseline` `align-items-center` `align-items-end` `align-items-start` `align-items-stretch` `align-self-auto` `align-self-baseline` `align-self-center` `align-self-end` `align-self-start` `align-self-stretch` `column-gap-0` `column-gap-1` `column-gap-2` `column-gap-3` `column-gap-4` `column-gap-5` `column-gap-6` `column-gap-7` `column-gap-8` `flex-1` `flex-auto` `flex-column` `flex-column-reverse` `flex-grow-0` `flex-grow-1` `flex-initial` `flex-none` `flex-nowrap` `flex-order-0` `flex-order-1` `flex-order-2` `flex-order-3` `flex-order-4` `flex-order-5` `flex-order-6` `flex-row` `flex-row-reverse` `flex-wrap` `flex-wrap-reverse` `gap-0` `gap-1` `gap-2` `gap-3` `gap-4` `gap-5` `gap-6` `gap-7` `gap-8` `justify-content-around` `justify-content-between` `justify-content-center` `justify-content-end` `justify-content-evenly` `justify-content-start` `row-gap-0` `row-gap-1` `row-gap-2` `row-gap-3` `row-gap-4` `row-gap-5` `row-gap-6` `row-gap-7` `row-gap-8`

## grid

`col` `col-1` `col-2` `col-3` `col-4` `col-5` `col-6` `col-7` `col-8` `col-9` `col-10` `col-11` `col-12` `col-fixed` `col-offset-0` `col-offset-1` `col-offset-2` `col-offset-3` `col-offset-4` `col-offset-5` `col-offset-6` `col-offset-7` `col-offset-8` `col-offset-9` `col-offset-10` `col-offset-11` `col-offset-12` `grid` `grid-fill` `grid-gutter-1` `grid-gutter-2` `grid-gutter-3` `grid-nogutter` `lg:col` `lg:col-1` `lg:col-2` `lg:col-3` `lg:col-4` `lg:col-5` `lg:col-6` `lg:col-7` `lg:col-8` `lg:col-9` `lg:col-10` `lg:col-11` `lg:col-12` `lg:col-fixed` `lg:col-offset-0` `lg:col-offset-1` `lg:col-offset-2` `lg:col-offset-3` `lg:col-offset-4` `lg:col-offset-5` `lg:col-offset-6` `lg:col-offset-7` `lg:col-offset-8` `lg:col-offset-9` `lg:col-offset-10` `lg:col-offset-11` `lg:col-offset-12` `md:col` `md:col-1` `md:col-2` `md:col-3` `md:col-4` `md:col-5` `md:col-6` `md:col-7` `md:col-8` `md:col-9` `md:col-10` `md:col-11` `md:col-12` `md:col-fixed` `md:col-offset-0` `md:col-offset-1` `md:col-offset-2` `md:col-offset-3` `md:col-offset-4` `md:col-offset-5` `md:col-offset-6` `md:col-offset-7` `md:col-offset-8` `md:col-offset-9` `md:col-offset-10` `md:col-offset-11` `md:col-offset-12` `sm:col` `sm:col-1` `sm:col-2` `sm:col-3` `sm:col-4` `sm:col-5` `sm:col-6` `sm:col-7` `sm:col-8` `sm:col-9` `sm:col-10` `sm:col-11` `sm:col-12` `sm:col-fixed` `sm:col-offset-0` `sm:col-offset-1` `sm:col-offset-2` `sm:col-offset-3` `sm:col-offset-4` `sm:col-offset-5` `sm:col-offset-6` `sm:col-offset-7` `sm:col-offset-8` `sm:col-offset-9` `sm:col-offset-10` `sm:col-offset-11` `sm:col-offset-12` `xl:col` `xl:col-1` `xl:col-2` `xl:col-3` `xl:col-4` `xl:col-5` `xl:col-6` `xl:col-7` `xl:col-8` `xl:col-9` `xl:col-10` `xl:col-11` `xl:col-12` `xl:col-fixed` `xl:col-offset-0` `xl:col-offset-1` `xl:col-offset-2` `xl:col-offset-3` `xl:col-offset-4` `xl:col-offset-5` `xl:col-offset-6` `xl:col-offset-7` `xl:col-offset-8` `xl:col-offset-9` `xl:col-offset-10` `xl:col-offset-11` `xl:col-offset-12` `xs:col` `xs:col-1` `xs:col-2` `xs:col-3` `xs:col-4` `xs:col-5` `xs:col-6` `xs:col-7` `xs:col-8` `xs:col-9` `xs:col-10` `xs:col-11` `xs:col-12` `xs:col-fixed`

## interactivity

`appearance-none` `cursor-auto` `cursor-default` `cursor-move` `cursor-no-drop` `cursor-none` `cursor-pointer` `cursor-wait` `disabled` `outline-none` `pointer-events-all` `pointer-events-auto` `pointer-events-none` `select-all` `select-auto` `select-none` `select-text`

## layout

`absolute` `background-none` `block` `bottom-0` `bottom-50` `bottom-100` `bottom-auto` `fixed` `flex` `hidden` `inline` `inline-block` `inline-flex` `inline-list` `inline-table` `invisible` `left-0` `left-50` `left-100` `left-auto` `overflow-auto` `overflow-hidden` `overflow-scroll` `overflow-visible` `overflow-x-auto` `overflow-x-hidden` `overflow-x-scroll` `overflow-x-visible` `overflow-y-auto` `overflow-y-hidden` `overflow-y-scroll` `overflow-y-visible` `relative` `right-0` `right-50` `right-100` `right-auto` `sr-only` `static` `sticky` `top-0` `top-50` `top-100` `top-auto` `unset`

## normalize

`code`

## sizing

`h-0` `h-1rem` `h-2rem` `h-3rem` `h-4rem` `h-5rem` `h-6rem` `h-7rem` `h-8rem` `h-9rem` `h-10rem` `h-11rem` `h-12rem` `h-13rem` `h-14rem` `h-15rem` `h-16rem` `h-17rem` `h-18rem` `h-19rem` `h-20rem` `h-21rem` `h-22rem` `h-23rem` `h-24rem` `h-25rem` `h-26rem` `h-27rem` `h-28rem` `h-29rem` `h-30rem` `h-auto` `h-device` `h-full` `h-screen` `line-height-full` `line-height-screen` `max-h-0` `max-h-1rem` `max-h-2rem` `max-h-3rem` `max-h-4rem` `max-h-5rem` `max-h-6rem` `max-h-7rem` `max-h-8rem` `max-h-9rem` `max-h-10rem` `max-h-11rem` `max-h-12rem` `max-h-13rem` `max-h-14rem` `max-h-15rem` `max-h-16rem` `max-h-17rem` `max-h-18rem` `max-h-19rem` `max-h-20rem` `max-h-21rem` `max-h-22rem` `max-h-23rem` `max-h-24rem` `max-h-25rem` `max-h-26rem` `max-h-27rem` `max-h-28rem` `max-h-29rem` `max-h-30rem` `max-h-device` `max-h-full` `max-h-screen` `max-w-0` `max-w-1rem` `max-w-2rem` `max-w-3rem` `max-w-4rem` `max-w-5rem` `max-w-6rem` `max-w-7rem` `max-w-8rem` `max-w-9rem` `max-w-10rem` `max-w-11rem` `max-w-12rem` `max-w-13rem` `max-w-14rem` `max-w-15rem` `max-w-16rem` `max-w-17rem` `max-w-18rem` `max-w-19rem` `max-w-20rem` `max-w-21rem` `max-w-22rem` `max-w-23rem` `max-w-24rem` `max-w-25rem` `max-w-26rem` `max-w-27rem` `max-w-28rem` `max-w-29rem` `max-w-30rem` `max-w-device` `max-w-full` `max-w-max` `max-w-min` `max-w-screen` `min-h-0` `min-h-device` `min-h-full` `min-h-screen` `min-w-0` `min-w-device` `min-w-full` `min-w-max` `min-w-min` `min-w-screen` `w-1` `w-1rem` `w-2` `w-2rem` `w-3` `w-3rem` `w-4` `w-4rem` `w-5` `w-5rem` `w-6` `w-6rem` `w-7` `w-7rem` `w-8` `w-8rem` `w-9` `w-9rem` `w-10` `w-10rem` `w-11` `w-11rem` `w-12` `w-12rem` `w-13rem` `w-14rem` `w-15rem` `w-16rem` `w-17rem` `w-18rem` `w-19rem` `w-20rem` `w-21rem` `w-22rem` `w-23rem` `w-24rem` `w-25rem` `w-26rem` `w-27rem` `w-28rem` `w-29rem` `w-30rem` `w-auto` `w-device` `w-full` `w-max` `w-min` `w-screen`

## spacing

`-m-1` `-m-2` `-m-3` `-m-4` `-m-5` `-m-6` `-m-7` `-m-8` `-mb-1` `-mb-2` `-mb-3` `-mb-4` `-mb-5` `-mb-6` `-mb-7` `-mb-8` `-ml-1` `-ml-2` `-ml-3` `-ml-4` `-ml-5` `-ml-6` `-ml-7` `-ml-8` `-mr-1` `-mr-2` `-mr-3` `-mr-4` `-mr-5` `-mr-6` `-mr-7` `-mr-8` `-mt-1` `-mt-2` `-mt-3` `-mt-4` `-mt-5` `-mt-6` `-mt-7` `-mt-8` `-mx-1` `-mx-2` `-mx-3` `-mx-4` `-mx-5` `-mx-6` `-mx-7` `-mx-8` `-my-1` `-my-2` `-my-3` `-my-4` `-my-5` `-my-6` `-my-7` `-my-8` `m-0` `m-1` `m-2` `m-3` `m-4` `m-5` `m-6` `m-7` `m-8` `m-auto` `mb-0` `mb-1` `mb-2` `mb-3` `mb-4` `mb-5` `mb-6` `mb-7` `mb-8` `mb-auto` `ml-0` `ml-1` `ml-2` `ml-3` `ml-4` `ml-5` `ml-6` `ml-7` `ml-8` `ml-auto` `mr-0` `mr-1` `mr-2` `mr-3` `mr-4` `mr-5` `mr-6` `mr-7` `mr-8` `mr-auto` `mt-0` `mt-1` `mt-2` `mt-3` `mt-4` `mt-5` `mt-6` `mt-7` `mt-8` `mt-auto` `mx-0` `mx-1` `mx-2` `mx-3` `mx-4` `mx-5` `mx-6` `mx-7` `mx-8` `mx-auto` `my-0` `my-1` `my-2` `my-3` `my-4` `my-5` `my-6` `my-7` `my-8` `my-auto` `p-0` `p-1` `p-2` `p-3` `p-4` `p-5` `p-6` `p-7` `p-8` `pb-0` `pb-1` `pb-2` `pb-3` `pb-4` `pb-5` `pb-6` `pb-7` `pb-8` `pl-0` `pl-1` `pl-2` `pl-3` `pl-4` `pl-5` `pl-6` `pl-7` `pl-8` `pr-0` `pr-1` `pr-2` `pr-3` `pr-4` `pr-5` `pr-6` `pr-7` `pr-8` `pt-0` `pt-1` `pt-2` `pt-3` `pt-4` `pt-5` `pt-6` `pt-7` `pt-8` `px-0` `px-1` `px-2` `px-3` `px-4` `px-5` `px-6` `px-7` `px-8` `py-0` `py-1` `py-2` `py-3` `py-4` `py-5` `py-6` `py-7` `py-8`

## table-layout

`table-layout` `table-layout-auto` `table-layout-border-collapse` `table-layout-border-separate` `table-layout-cell` `table-layout-fixed` `table-layout-initial` `table-layout-row` `table-layout-thead` `table-layout-tr` `table-layout-unset`

## tooltip

`bcq-tooltip` `bcq-tooltip-bottom` `bcq-tooltip-left` `bcq-tooltip-right` `bcq-tooltip-top`

## transform

`-rotate-45` `-rotate-90` `-rotate-180` `-translate-25` `-translate-50` `-translate-75` `-translate-100` `-translate-x-50` `-translate-x-100` `-translate-y-50` `-translate-y-100` `origin-bottom` `origin-bottom-left` `origin-bottom-right` `origin-center` `origin-left` `origin-right` `origin-top` `origin-top-left` `origin-top-right` `rotate-45` `rotate-90` `rotate-180` `scale-0` `scale-1` `translate-0` `translate-25` `translate-50` `translate-75` `translate-100` `translate-x-0` `translate-x-100` `translate-y-0` `translate-y-25` `translate-y-50` `translate-y-100`

## transition

`fade-enter-active` `fade-leave-active` `slide-enter` `slide-enter-active` `slide-leave-active` `slide-leave-to` `transition-all` `transition-colors` `transition-delay-100` `transition-delay-150` `transition-delay-200` `transition-delay-300` `transition-delay-400` `transition-delay-500` `transition-delay-1000` `transition-duration-100` `transition-duration-150` `transition-duration-200` `transition-duration-300` `transition-duration-400` `transition-duration-500` `transition-duration-1000` `transition-duration-2000` `transition-duration-3000` `transition-ease-in` `transition-ease-in-out` `transition-ease-out` `transition-linear` `transition-none` `transition-opacity` `transition-transform`

## typography

`align-baseline` `align-bottom` `align-center` `align-justify` `align-left` `align-middle` `align-right` `align-sub` `align-sup` `align-super` `align-text-bottom` `align-text-top` `align-top` `capitalize` `ellipsis` `font-bold` `font-italic` `font-light` `font-medium` `font-normal` `font-semibold` `hover:underline` `line-height-1` `line-height-2` `line-height-3` `line-height-4` `line-through` `list-decimal` `list-disc` `list-none` `list-style-position-inside` `list-style-position-outside` `lowercase` `no-underline` `overline` `small-caps` `table-layout-cell` `text-2xl` `text-2xs` `text-3xl` `text-3xs` `text-4xl` `text-5xl` `text-6xl` `text-7xl` `text-8xl` `text-base` `text-center` `text-inherit` `text-justify` `text-left` `text-lg` `text-md` `text-overflow-clip` `text-overflow-ellipsis` `text-right` `text-sm` `text-xl` `text-xs` `truncate` `underline` `uppercase` `vertical-align-baseline` `vertical-align-bottom` `vertical-align-middle` `vertical-align-sub` `vertical-align-super` `vertical-align-text-bottom` `vertical-align-text-top` `vertical-align-top` `white-space-break-spaces` `white-space-normal` `white-space-nowrap` `word-break-all`
