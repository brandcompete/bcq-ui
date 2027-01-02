<template>
  <!-- the home page has a layout of its own: full width, no sidebars (App.vue, isHome), sections instead of demo cards -->
  <bc-container :class="[baseCss]" @pointermove="onPointerMove" @pointerleave="spotlight.visible = false">
    <!-- hero -->
    <section :class="[`${baseCss}-hero`, 'relative', 'overflow-hidden']">
      <span aria-hidden="true" :class="[`${baseCss}-hero-grid`, 'absolute']" />
      <span aria-hidden="true" :class="[`${baseCss}-hero-glow`, 'absolute']" />
      <bc-particles :source="() => $refs.logo" :colors="particleColors" />
      <bc-container :class="[`${baseCss}-wrap`, `${baseCss}-hero-content`, 'relative', 'text-center']">
        <!-- internal links: pageLink() gives to, the crawlable href (trailing slash) and v-link -->
        <router-link v-bind="pageLink('/getting-started/release-notes')" :class="[`${baseCss}-pill`, 'inline-flex', 'align-items-center', 'text-sm', 'font-semibold', 'mb-4']">
          <bc-icon :name="$icons.newRelease" />
          <span :class="['px-1']">{{ getLang.homePage.whatsNew }} in {{ getConfig.version }}</span>
          <bc-icon :name="$icons.arrowRight" />
        </router-link>
        <img ref="logo" src="/images/icons/logo.svg" alt="" :class="[`${baseCss}-logo`, 'block', 'm-auto', 'mb-3']" />
        <h1 id="page-heading" tabindex="-1" :class="[`${baseCss}-title`, 'font-bold', 'm-0']">{{ getConfig.appName.replace(' for Vue 3', '') }}</h1>
        <p :class="[`${baseCss}-tagline`, 'font-semibold', 'mt-2', 'mb-3']">{{ getLang.homePage.tagline }}</p>
        <p :class="[`${baseCss}-intro`, 'm-auto', 'mb-5', 'opacity-80']" v-html="getLang.homePage.intro(componentCount, pageCount('forms'), directiveCount)" />
        <bc-container :class="[`${baseCss}-actions`, 'mb-5']">
          <bc-btn tag="router-link" v-bind="pageLink('/getting-started/quick-start')" size="sm" roundness="full" elevation="md" :icon-right="$icons.arrowRight">{{ getLang.homePage.getStarted }}</bc-btn>
          <bc-btn tag="router-link" v-bind="pageLink('/ui')" size="sm" roundness="full" variant="outline" :icon-left="$icons.ui">{{ getLang.homePage.browseComponents }}</bc-btn>
          <bc-btn tag="a" :href="repositoryUrl" target="_blank" size="sm" roundness="full" variant="outline" :icon-left="$icons.github">GitHub</bc-btn>
        </bc-container>
        <bc-terminal :title="getLang.homePage.createProject" :lines="terminalLines" typing :class="[`${baseCss}-terminal`, 'm-auto', 'text-left']" />
        <dl :class="[`${baseCss}-stats`, 'm-auto', 'mt-5', 'mb-0']">
          <bc-container v-for="(stat, index) in stats" :key="stat.label" :class="[`${baseCss}-stat`]">
            <dt :class="['text-xs', 'uppercase', 'opacity-70']">{{ stat.label }}</dt>
            <!-- the counts roll in one after the other -->
            <dd :class="[`${baseCss}-stat-value`, 'font-bold', 'm-0']">
              <bc-number-ticker v-if="typeof stat.value === 'number'" :value="stat.value" mode="roll" :duration="1800" :delay="index * 150" />
              <template v-else>{{ stat.value }}</template>
            </dd>
          </bc-container>
        </dl>
      </bc-container>
      <!-- as wide as the showcase below it -->
      <bc-container :class="[`${baseCss}-wrap`, `${baseCss}-marquee-wrap`]">
        <page-marquee :rows="marqueeRows" :label="getLang.homePage.marqueeLabel" />
      </bc-container>
    </section>

    <!-- live showcase -->
    <section :class="[`${baseCss}-section`]" aria-labelledby="home-showcase">
      <bc-container :class="[`${baseCss}-wrap`]">
        <h2 id="home-showcase" :class="[`${baseCss}-section-title`, 'text-center', 'font-bold', 'm-0']">{{ getLang.homePage.showcaseTitle }}</h2>
        <p :class="[`${baseCss}-section-text`, 'text-center', 'opacity-80', 'm-auto', 'mt-2', 'mb-4']">{{ getLang.homePage.showcaseText }}</p>
        <bc-container :class="['flex', 'flex-wrap', 'justify-content-center', 'align-items-start', `${baseCss}-showcase-controls`, 'mb-4']">
          <!-- native radios (sr-only) carry the semantics and the arrow keys; the dots are their visible part -->
          <bc-container role="radiogroup" :aria-label="getLang.homePage.accent" :class="[`${baseCss}-swatches`, 'flex', 'flex-wrap', 'justify-content-center']">
            <label v-for="color in accentItems" :key="color" :class="[`${baseCss}-swatch`, 'relative', 'flex', 'flex-column', 'align-items-center', 'cursor-pointer']">
              <input v-model="accent" type="radio" name="home-accent" :value="color" :class="['sr-only']" />
              <span :class="[`${baseCss}-swatch-dot`, `bg-${color}-solid`, 'inline-flex', 'align-items-center', 'justify-content-center']">
                <bc-icon v-if="accent === color" :name="$icons.done" />
              </span>
              <span :class="[`${baseCss}-swatch-caption`, 'text-xs', 'mt-1', accent === color ? 'font-semibold' : 'opacity-70']">{{ color }}</span>
            </label>
          </bc-container>
          <!-- built like a color dot, so it lines up with them; the caption is its name -->
          <button type="button" :class="[`${baseCss}-swatch`, `${baseCss}-theme-switch`, 'flex', 'flex-column', 'align-items-center', 'cursor-pointer']" @click="$emitter.emit('theme:toggle')">
            <span :class="[`${baseCss}-swatch-dot`, `bg-${accent}-soft`, 'inline-flex', 'align-items-center', 'justify-content-center']">
              <bc-icon :name="$icons.theme" />
            </span>
            <span :class="[`${baseCss}-swatch-caption`, 'text-xs', 'mt-1', 'opacity-70']">{{ getLang.homePage.theme }}</span>
          </button>
        </bc-container>
        <!-- every tile: an h3 title, the demo, then <component-links> as its last child, naming the components it is built
             with (without bc-, the main ones, at most four or so; pages are found like the release notes' links) -->
        <bc-container :class="[`${baseCss}-bento`]">
          <!-- a sign-up form -->
          <bc-card :class="[`${baseCss}-tile`, 'p-3']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.signUp }}</h3>
            <bc-text-field v-model:value="form.email" :label="getLang.homePage.email" type="email" :icon-left="'email-outline'" autocomplete="off" :rules="['email']" :class="['mb-2']" />
            <bc-text-field v-model:value="form.password" :label="getLang.homePage.password" type="password" reveal strength-meter caps-lock-warning autocomplete="new-password" :class="['mb-2']" />
            <bc-switcher v-model:checked="form.newsletter" :label="getLang.homePage.newsletter" :class="['mb-3']" />
            <bc-btn block :color="accent" :loading="form.sending" :icon-left="form.sent ? $icons.done : null" @click="createAccount">{{ form.sent ? getLang.homePage.accountCreated : getLang.homePage.createAccount }}</bc-btn>
            <component-links :names="['text-field', 'switcher', 'btn']" />
          </bc-card>
          <!-- linked controls: the knob, the ring and the sliders share their values -->
          <bc-card :class="[`${baseCss}-tile`, 'p-3']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.volume }}</h3>
            <!-- the same diameter and a caption below each, so they line up -->
            <bc-container :class="[`${baseCss}-dials`, 'flex', 'align-items-start', 'justify-content-around', 'mb-2']">
              <bc-knob v-model:value="mixer.volume" :labels="{ knob: getLang.homePage.volume }" :hint="getLang.homePage.volume" :color="accent" show-ticks size="md" :value-template="value => `${value}%`" />
              <bc-circular-progress :value="mixer.volume" :label="getLang.homePage.output" :progress-color="accent" diameter="7.5rem" show-value />
            </bc-container>
            <bc-slider v-model:value="mixer.bass" :label="getLang.homePage.bass" :color="accent" :min="-12" :max="12" :class="['mb-2']" />
            <bc-slider v-model:value="mixer.treble" :label="getLang.homePage.treble" :color="accent" :min="-12" :max="12" />
            <component-links :names="['knob', 'circular-progress', 'slider']" />
          </bc-card>
          <!-- a range calendar -->
          <bc-card :class="[`${baseCss}-tile`, 'p-3']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.schedule }}</h3>
            <bc-calendar v-model:value="trip" range block :color="accent" />
            <component-links :names="['calendar']" />
          </bc-card>
          <!-- numbers -->
          <bc-card :class="[`${baseCss}-tile`, `${baseCss}-tile-wide`, 'p-3']" elevation="none">
            <bc-container :class="['flex', 'justify-content-between', 'align-items-start', 'flex-wrap']">
              <bc-container>
                <h3 :class="[`${baseCss}-tile-title`, 'mb-0']">{{ getLang.homePage.traffic }}</h3>
                <bc-container :class="[`${baseCss}-tile-number`, 'font-bold']">{{ visitors.toLocaleString('en-US') }} <span :class="['text-sm', 'font-normal', 'opacity-70']">{{ getLang.homePage.visitors }}</span></bc-container>
              </bc-container>
              <bc-container :class="['flex', 'align-items-center']">
                <bc-avatar-group :gap="-10" :limit="4" :limit-color="accent" limit-size="36px">
                  <bc-avatar v-for="person in people" :key="person" :color="accent" variant="soft" size="36px" font-size="lg" :border-width="2" :icon="person" />
                </bc-avatar-group>
              </bc-container>
            </bc-container>
            <bc-sparklines :series="series" :color="sparklineColor" :stroke-width="3" height="120px" fill :class="['mt-2', 'cursor-pointer']" @click="shuffleSeries" />
            <bc-container :class="['flex', 'align-items-center', 'justify-content-between', 'flex-wrap', 'mt-2']">
              <bc-rating v-model:value="rating" half-increments :icons-size="1.5" :label="getLang.homePage.rating" />
              <bc-container :class="['flex', 'flex-wrap', `${baseCss}-chips`]">
                <bc-chip v-for="chip in chips" :key="chip" :color="accent" variant="soft" roundness="full" font-size="xs" :dismissible="false">{{ chip }}</bc-chip>
              </bc-container>
            </bc-container>
            <component-links :names="['sparklines', 'avatar-group', 'rating', 'chip']" />
          </bc-card>
          <!-- tabs with tasks and a progress bar -->
          <bc-card :class="[`${baseCss}-tile`, 'p-3']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.tasks }}</h3>
            <bc-tabs v-model:default-tab="taskTab" :color="accent" compact size="sm" :uppercase="false">
              <bc-tabs-panel v-for="(label, tab) in getLang.homePage.taskTabs" :key="label" :label="label" :class="['pt-2']">
                <bc-checkbox v-for="(task, index) in getLang.homePage.taskItems[tab]" :key="task" v-model:checked="tasks[tab][index]" :label="task" />
              </bc-tabs-panel>
            </bc-tabs>
            <bc-progressbar :value="tasksDone" :comparator="taskCount" :progress-color="accent" :class="['mt-3']" />
            <component-links :names="['tabs', 'checkbox', 'progressbar']" />
          </bc-card>
        </bc-container>
        <!-- key figures, in one tile: the first two in the chosen color, the others in colors of their own -->
        <bc-card :class="[`${baseCss}-tile`, 'p-3', 'mt-3']" elevation="none">
          <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.kpiTitle }}</h3>
          <bc-container :class="[`${baseCss}-kpis`]">
            <bc-kpi
              v-for="kpi in kpis"
              :key="kpi.label"
              :label="kpi.label"
              :label-icon="kpi.icon"
              :value="kpi.value"
              :prefix="kpi.prefix"
              :postfix="kpi.postfix"
              :decimals="kpi.decimals"
              :trend="kpi.trend"
              :comparison-label="getLang.homePage.kpiComparison"
              :color="kpi.color || accent"
              :variant="kpi.variant"
              roundness="lg" />
          </bc-container>
          <component-links :names="['kpi']" />
        </bc-card>
        <!-- the bigger components, two per row -->
        <bc-container :class="[`${baseCss}-bento`, `${baseCss}-bento-wide`, 'mt-3']">
          <!-- the editor with every tool -->
          <bc-card :class="[`${baseCss}-tile`, 'p-3']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.editorTitle }}</h3>
            <bc-editor v-model:value="editorHtml" :color="accent" :labels="{ area: getLang.homePage.editorTitle }" :toolbar-rows="2" min-height="220px" max-height="320px" code-view @upload-image="onUploadImage" />
            <component-links :names="['editor']" />
          </bc-card>
          <!-- the data table with its features on -->
          <bc-card :class="[`${baseCss}-tile`, 'p-3']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.tableTitle(tableItems.length) }}</h3>
            <bc-data-table
              v-model:selected="tableSelected"
              v-model:visible-columns="tableColumns"
              :headers="tableHeaders"
              :items="tableItems"
              :color="accent"
              :sticky-columns="1"
              item-key="id"
              height="340px"
              expandable-rows
              filterable
              hoverable
              reorderable-columns
              resizable-columns
              searchable
              selectable-rows
              sortable
              toggle-columns
              zebra-rows>
              <template v-slot:expanded="{ item }">
                <bc-container :class="['px-3', 'py-2', 'text-sm']">{{ getLang.homePage.tableDetails(item) }}</bc-container>
              </template>
            </bc-data-table>
            <p :class="['text-sm', 'opacity-70', 'mt-2', 'mb-0']">{{ getLang.homePage.tableSelected(tableSelected.length) }}</p>
            <component-links :names="['data-table']" />
          </bc-card>
          <!-- the charts, three per row in a grid of their own: a 3d donut and 3d bars (a palette color each, the accent
               first), lines, stacked areas and bars, a gauge; the legends toggle the items or series -->
          <bc-container :class="[`${baseCss}-charts`]">
            <bc-card :class="[`${baseCss}-tile`, 'p-3']" elevation="none">
              <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.pieChartTitle }}</h3>
              <bc-chart type="pie" :items="getLang.homePage.pieChartItems" :colors="chartColors" :inner-radius="0.45" :labels="{ chart: getLang.homePage.pieChartTitle }" height="240px" three-d show-values toggle-legend />
              <component-links :names="['chart']" />
            </bc-card>
            <bc-card :class="[`${baseCss}-tile`, 'p-3']" elevation="none">
              <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.barChartTitle }}</h3>
              <bc-chart :items="getLang.homePage.barChartItems" :colors="chartColors" :labels="{ chart: getLang.homePage.barChartTitle }" height="240px" three-d show-values toggle-legend vary-colors />
              <component-links :names="['chart']" />
            </bc-card>
            <bc-card :class="[`${baseCss}-tile`, 'p-3']" elevation="none">
              <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.lineChartTitle }}</h3>
              <bc-chart type="line" :items="getLang.homePage.lineChartItems" :series="getLang.homePage.lineChartSeries" :colors="chartColors" :labels="{ chart: getLang.homePage.lineChartTitle }" height="240px" smooth toggle-legend />
              <component-links :names="['chart']" />
            </bc-card>
            <bc-card :class="[`${baseCss}-tile`, 'p-3']" elevation="none">
              <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.areaChartTitle }}</h3>
              <bc-chart type="area" :items="getLang.homePage.areaChartItems" :series="getLang.homePage.areaChartSeries" :colors="chartColors" :labels="{ chart: getLang.homePage.areaChartTitle }" height="240px" stacked toggle-legend />
              <component-links :names="['chart']" />
            </bc-card>
            <bc-card :class="[`${baseCss}-tile`, 'p-3']" elevation="none">
              <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.stackedChartTitle }}</h3>
              <bc-chart :items="getLang.homePage.areaChartItems" :series="getLang.homePage.areaChartSeries" :colors="chartColors" :labels="{ chart: getLang.homePage.stackedChartTitle }" height="240px" stacked show-values toggle-legend />
              <component-links :names="['chart']" />
            </bc-card>
            <bc-card :class="[`${baseCss}-tile`, 'p-3']" elevation="none">
              <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.gaugeChartTitle }}</h3>
              <bc-chart type="gauge" :items="getLang.homePage.gaugeChartItems" :colors="chartColors" :labels="{ chart: getLang.homePage.gaugeChartTitle }" height="240px" />
              <component-links :names="['chart']" />
            </bc-card>
          </bc-container>
          <!-- a macOS window (working traffic lights) around a file tree; maximized, it takes the whole row -->
          <bc-card :class="[`${baseCss}-tile`, `${baseCss}-window-tile`, finder.maximized ? `${baseCss}-tile-full` : null, 'p-3']" elevation="none">
            <bc-container v-if="finder.open" :class="[`${baseCss}-window`, 'overflow-hidden']">
              <bc-system-bar
                platform="macos"
                :title="getLang.homePage.filesTitle"
                :maximized="finder.maximized"
                buttons-interactive
                @close="finder.open = false"
                @minimize="finder.minimized = !finder.minimized"
                @maximize="finder.maximized = !finder.maximized" />
              <bc-container v-show="!finder.minimized" :class="['p-3']">
                <bc-text-field v-model:value="finder.search" :placeholder="getLang.homePage.searchFiles" :icon-left="'magnify'" clearable :class="['mb-2']" />
                <bc-treeview v-model:active="finder.active" v-model:selected="finder.selected" :items="files" :search="finder.search" :color="accent" checkboxes open-all :aria-label="getLang.homePage.filesTitle">
                  <template v-slot:append="{ item }">
                    <span v-if="item.size" :class="['text-xs', 'opacity-50', 'pl-2']">{{ item.size }}</span>
                  </template>
                </bc-treeview>
              </bc-container>
            </bc-container>
            <bc-container v-else :class="['flex', 'align-items-center', 'justify-content-center', 'h-full']">
              <bc-btn :color="accent" variant="soft" roundness="full" icon-left="application-outline" @click="reopenFinder">{{ getLang.homePage.reopenWindow }}</bc-btn>
            </bc-container>
            <component-links :names="['system-bar', 'treeview', 'text-field']" />
          </bc-card>
          <!-- a FAQ -->
          <bc-card :class="[`${baseCss}-tile`, 'p-3']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.faqTitle }}</h3>
            <bc-collapsible roundness="md">
              <bc-collapsible-item v-for="(item, index) in getLang.homePage.faq" :key="item.label" v-model:expanded="faqExpanded[index]" :icon="item.icon" :label="item.label" :sub-label="item.subLabel">
                {{ item.answer }}
              </bc-collapsible-item>
            </bc-collapsible>
            <component-links :names="['collapsible']" />
          </bc-card>
          <!-- a list -->
          <bc-card :class="[`${baseCss}-tile`, 'p-3']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.teamTitle }}</h3>
            <bc-list divider hoverable clickable>
              <bc-list-item v-for="member in getLang.homePage.team" :key="member.name" :disabled="member.away" @click="teamSelected = member.name">
                <bc-list-item-icon>
                  <bc-avatar :color="accent" variant="soft" size="36px" :icon="member.icon" />
                </bc-list-item-icon>
                <bc-list-item-content>
                  <bc-list-item-content-title>{{ member.name }}</bc-list-item-content-title>
                  <bc-list-item-content-sub-title>{{ member.role }}</bc-list-item-content-sub-title>
                </bc-list-item-content>
                <bc-list-item-icon>
                  <bc-icon :name="teamSelected === member.name ? 'check-circle' : 'chevron-right'" />
                </bc-list-item-icon>
              </bc-list-item>
            </bc-list>
            <component-links :names="['list', 'avatar']" />
          </bc-card>
          <!-- meter groups -->
          <bc-card :class="[`${baseCss}-tile`, 'p-3']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.storageTitle }}</h3>
            <bc-meter-group v-for="group in meterGroups" :key="group.label" :label="group.label" :hint="group.hint" height="12px" clickable :class="['mb-4']">
              <template v-slot:label="slotProps">
                <span :class="['inline-flex', 'align-items-center', 'm-1', 'text-sm']">
                  <span :class="[`${baseCss}-meter-dot`, 'inline-block', 'mr-1']" :style="{ background: slotProps.data.color[0] }" />
                  {{ slotProps.data.label }} {{ slotProps.data.value }}
                </span>
              </template>
              <bc-meter-group-item v-for="item in group.items" :key="item.label" :value="item.value" :color="item.color" :label="item.label" />
            </bc-meter-group>
            <component-links :names="['meter-group']" />
          </bc-card>
          <!-- a phone: status bar, pull to refresh, a floating button and a bottom navigation -->
          <bc-card :class="[`${baseCss}-tile`, 'p-3', 'flex', 'flex-column', 'align-items-center']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`, 'w-full']">{{ getLang.homePage.phoneTitle }}</h3>
            <bc-container :class="[`${baseCss}-phone`, 'relative', 'flex', 'flex-column', 'overflow-hidden']">
              <bc-system-bar platform="ios" :color="accent" />
              <bc-container :class="[`${baseCss}-phone-header`, 'px-3', 'py-2', 'font-semibold']">{{ phoneTab.label }}</bc-container>
              <bc-container id="home-phone-feed" :class="[`${baseCss}-phone-feed`, 'flex-grow-1', 'overflow-auto']">
                <bc-pull-to-refresh :color="accent" mouse-pull @refresh="refreshFeed">
                  <bc-container v-for="post in feed" :key="post.id" :class="[`${baseCss}-phone-post`, 'flex', 'gap-2', 'px-3', 'py-2']">
                    <bc-avatar :color="post.color" variant="soft" size="36px" font-size="sm" font-weight="semibold" :class="[`${baseCss}-phone-avatar`]">{{ post.initials }}</bc-avatar>
                    <bc-container :class="['flex-grow-1']">
                      <bc-container :class="['text-sm', 'font-semibold']">{{ post.name }} <span :class="['opacity-50', 'font-normal']">· {{ post.time }}</span></bc-container>
                      <bc-container :class="['text-sm']">{{ post.text }}</bc-container>
                    </bc-container>
                  </bc-container>
                </bc-pull-to-refresh>
              </bc-container>
              <bc-fab :color="accent" icon="pencil" :label="getLang.homePage.newPost" position="absolute" :offset="[16, 72]" extended shrink-on-scroll scroll-target="#home-phone-feed" :z-index="2" @click="addPost" />
              <bc-bottom-navigation v-model:value="phone.tab" :items="getLang.homePage.phoneTabs" :color="accent" hide-on-scroll scroll-target="#home-phone-feed" />
            </bc-container>
            <p :class="['text-sm', 'opacity-70', 'mt-2', 'mb-0', 'text-center']">{{ getLang.homePage.phoneHint }}</p>
            <component-links :names="['system-bar', 'pull-to-refresh', 'fab', 'bottom-navigation']" :class="['w-full']" />
          </bc-card>
          <!-- a small IDE: resizable panes, a file tree, the file's code and an interactive terminal -->
          <bc-card :class="[`${baseCss}-tile`, 'p-3', 'flex', 'flex-column']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.ideTitle }}</h3>
            <bc-splitter :color="accent" :class="[`${baseCss}-ide`, 'flex-grow-1']">
              <bc-splitter-pane :label="getLang.homePage.ideFilesLabel" :size="34" :min="20" collapsible :class="['p-2']">
                <bc-treeview v-model:active="ide.file" :items="getLang.homePage.ideFiles" :color="accent" size="sm" open-all :aria-label="getLang.homePage.ideFilesLabel" />
              </bc-splitter-pane>
              <bc-splitter-pane :label="getLang.homePage.ideCodeLabel" :min="30">
                <bc-splitter horizontal :color="accent">
                  <bc-splitter-pane :label="getLang.homePage.ideCodeLabel" :size="45" :min="15">
                    <syntax-highlight :data="ideCode" :language="ideLanguage" :title="ideFileName" :margin="[]" size="xs" :class="[`${baseCss}-ide-code`]" />
                  </bc-splitter-pane>
                  <bc-splitter-pane :label="getLang.homePage.ideTerminalLabel" :min="20" collapsible>
                    <bc-terminal :lines="getLang.homePage.ideWelcome" :commands="ideCommands" :title-bar="false" roundness="none" height="100%" interactive />
                  </bc-splitter-pane>
                </bc-splitter>
              </bc-splitter-pane>
            </bc-splitter>
            <p :class="['text-sm', 'opacity-70', 'mt-2', 'mb-0']">{{ getLang.homePage.ideHint }}</p>
            <component-links :names="['splitter', 'treeview', 'terminal']" />
          </bc-card>
          <!-- overlays, one click each -->
          <bc-card :class="[`${baseCss}-tile`, `${baseCss}-tile-full`, 'p-3']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.overlaysTitle }}</h3>
            <bc-container :class="[`${baseCss}-overlays`]">
              <bc-btn :color="accent" variant="soft" icon-left="application-outline" @click="overlays.dialog = true">{{ getLang.homePage.overlays.dialog }}</bc-btn>
              <bc-btn :color="accent" variant="soft" icon-left="dock-bottom" @click="overlays.sheet = true">{{ getLang.homePage.overlays.sheet }}</bc-btn>
              <bc-btn :color="accent" variant="soft" icon-left="message-text-outline" @click="showSnackbar">{{ getLang.homePage.overlays.snackbar }}</bc-btn>
              <bc-btn :color="accent" variant="soft" icon-left="bell-outline" @click="showNotification">{{ getLang.homePage.overlays.notification }}</bc-btn>
              <bc-btn :color="accent" variant="soft" icon-left="magnify" @click="overlays.palette = true">{{ getLang.homePage.overlays.palette }}</bc-btn>
              <bc-popover placement="top" :class="['block']">
                <template v-slot:activator>
                  <bc-btn :color="accent" variant="soft" icon-left="tooltip-outline" :class="['w-full']">{{ getLang.homePage.overlays.popover }}</bc-btn>
                </template>
                <bc-container :class="['p-3', 'text-sm']" :style="{ maxWidth: '260px' }">{{ getLang.homePage.overlays.popoverText }}</bc-container>
              </bc-popover>
            </bc-container>
            <p :class="['text-sm', 'opacity-70', 'mt-3', 'mb-0']">{{ overlays.last || getLang.homePage.overlays.hint }}</p>
            <bc-dialog-box v-model:visible="overlays.dialog" :title="getLang.homePage.overlays.dialogTitle" icon="rocket-launch-outline" :title-color="accent" :persistent="false" max-width="440px" :content-padding="['p-4']">
              <p :class="['mb-4']">{{ getLang.homePage.overlays.dialogText }}</p>
              <bc-container :class="['flex', 'justify-content-end', 'gap-2']">
                <bc-btn variant="ghost" @click="overlays.dialog = false">{{ getLang.homePage.overlays.cancel }}</bc-btn>
                <bc-btn :color="accent" @click="confirmDialog">{{ getLang.homePage.overlays.confirm }}</bc-btn>
              </bc-container>
            </bc-dialog-box>
            <bc-bottom-sheet v-model:visible="overlays.sheet" :title="getLang.homePage.overlays.sheetTitle">
              <bc-container :class="['flex', 'flex-wrap', 'gap-2']">
                <bc-btn v-for="target in getLang.homePage.overlays.shareTargets" :key="target.label" :icon-left="target.icon" :color="accent" variant="ghost" @click="share(target.label)">{{ target.label }}</bc-btn>
              </bc-container>
            </bc-bottom-sheet>
            <bc-command-palette v-model:visible="overlays.palette" :items="getLang.homePage.overlays.commands" :shortcut="null" :placeholder="getLang.homePage.overlays.palettePlaceholder" @select="onPaletteSelect" />
            <component-links :names="['dialog-box', 'bottom-sheet', 'snackbar', 'notification', 'command-palette', 'popover']" />
          </bc-card>
          <!-- an org chart: pan, zoom, fold teams, select a person -->
          <bc-card :class="[`${baseCss}-tile`, `${baseCss}-tile-full`, 'p-3']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.orgChartTitle }}</h3>
            <bc-card elevation="none" :class="['overflow-hidden']">
              <bc-org-chart
                v-model:selected="orgChartSelected"
                :aria-label="getLang.homePage.orgChartTitle"
                :items="getLang.homePage.orgChart"
                :color="accent"
                selection-mode="single"
                size="xs"
                node-min-width="120px"
                height="460px" />
            </bc-card>
            <p :class="['text-sm', 'opacity-70', 'mt-2', 'mb-0']">{{ getLang.homePage.orgChartHint }}</p>
            <component-links :names="['org-chart']" />
          </bc-card>
          <!-- Europe (the svg-map page's default map) in the brand's blue, the selected countries in its green; the world
               map is imported from the CDN once the tile comes near the viewport -->
          <bc-card v-intersect="{ threshold: 0, rootMargin: '300px', onIntersect: onMapIntersect }" :class="[`${baseCss}-tile`, `${baseCss}-tile-full`, 'p-3']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.mapTitle }}</h3>
            <bc-svg-map
              v-model:selected="mapSelected"
              :map="europeMap"
              :color="getConfig.homePageGradient[1]"
              :selected-color="getConfig.homePageGradient[0]"
              :values="mapValues"
              :format="formatVisitors"
              :attribution="mapAttribution.text"
              :attribution-href="mapAttribution.href"
              selection-mode="multiple"
              legend
              @load="mapValues = madeUpVisitors($event)" />
            <p :class="['text-sm', 'opacity-70', 'mt-2', 'mb-0']">{{ getLang.homePage.mapHint(mapSelected.length) }}</p>
            <component-links :names="['svg-map']" />
          </bc-card>
          <!-- a small pedalboard (the pedalboard page's second demo) in the modern look, a color per unit, the signal flowing -->
          <bc-card :class="[`${baseCss}-tile`, `${baseCss}-tile-full`, 'p-3']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.pedalboardTitle }}</h3>
            <bc-container :class="[`${baseCss}-pedalboard`]">
              <bc-pedalboard size="xs" :columns="4" signal-flow>
                <bc-stomp-box
                  v-for="pedal in pedals"
                  :key="pedal.name"
                  v-model:on="pedal.on"
                  v-model:controls="pedal.controls"
                  v-model:expression="pedal.expression"
                  v-model:tempo="pedal.tempo"
                  :type="pedal.type"
                  :tap-tempo="!!pedal.tapTempo"
                  :footswitch="pedal.footswitch || 'latch'"
                  :name="pedal.name"
                  :model="pedal.model"
                  :color="pedal.color || accent" />
              </bc-pedalboard>
            </bc-container>
            <p :class="['text-sm', 'opacity-70', 'mt-2', 'mb-0']">{{ getLang.homePage.pedalboardHint }}</p>
            <component-links :names="['pedalboard']" />
          </bc-card>
          <!-- a truck in 3D; the engine (three.js) and the model (3 MB) are loaded once the tile comes near the viewport -->
          <bc-card v-intersect="{ threshold: 0, rootMargin: '300px', onIntersect: onModelIntersect }" :class="[`${baseCss}-tile`, `${baseCss}-tile-full`, 'p-3']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.modelTitle }}</h3>
            <bc-container :class="[`${baseCss}-model`]">
              <bc-model-viewer
                v-if="modelNear"
                :engine="modelEngine"
                src="/models/semi-truck.glb"
                :label="getLang.homePage.modelLabel"
                :color="accent"
                :openable="false"
                auto-rotate
                grid
                height="min(440px, 60vh)" />
            </bc-container>
            <p :class="['text-sm', 'opacity-70', 'mt-2', 'mb-0']">
              {{ getLang.homePage.modelHint }}
              <a :href="modelCredit.href" target="_blank" rel="noopener">{{ modelCredit.title }}</a> {{ getLang.modelBy }} {{ modelCredit.author }},
              <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>
            </p>
            <component-links :names="['model-viewer']" />
          </bc-card>
          <!-- this page's own data, as the page data block shows it on the other pages -->
          <bc-card :class="[`${baseCss}-tile`, `${baseCss}-tile-full`, 'p-3']" elevation="none">
            <h3 :class="[`${baseCss}-tile-title`]">{{ getLang.homePage.pageDataTitle }}</h3>
            <bc-json-viewer v-if="pageData" :data="pageData" :expand-depth="3" :aria-label="getLang.homePage.pageDataTitle" />
            <p :class="['text-sm', 'opacity-70', 'mt-2', 'mb-0']">{{ getLang.homePage.pageDataHint }}</p>
            <component-links :names="['json-viewer']" />
          </bc-card>
        </bc-container>
      </bc-container>
    </section>

    <!-- features -->
    <section :class="[`${baseCss}-section`, `${baseCss}-section-tinted`]" aria-labelledby="home-features">
      <bc-container :class="[`${baseCss}-wrap`]">
        <h2 id="home-features" :class="[`${baseCss}-section-title`, 'text-center', 'font-bold', 'm-0', 'mb-5']">{{ getLang.homePage.featuresTitle }}</h2>
        <bc-container :class="[`${baseCss}-features`]">
          <component
            v-for="feature in getLang.homePage.features"
            :key="feature.title"
            :is="feature.to ? 'router-link' : 'div'"
            v-bind="feature.to ? pageLink(feature.to) : null"
            :class="[`${baseCss}-feature`, feature.to ? `${baseCss}-feature-link` : null, 'block', 'p-3']">
            <span :class="[`${baseCss}-feature-icon`, 'inline-flex', 'align-items-center', 'justify-content-center', 'mb-2']">
              <bc-icon :name="$icons[feature.icon]" />
            </span>
            <h3 :class="[`${baseCss}-feature-title`, 'font-semibold', 'm-0', 'mb-1']">{{ feature.title }}</h3>
            <p :class="['text-sm', 'opacity-80', 'm-0']">{{ feature.text }}</p>
          </component>
        </bc-container>
      </bc-container>
    </section>

    <!-- categories and release notes -->
    <section :class="[`${baseCss}-section`]" aria-labelledby="home-explore">
      <bc-container :class="[`${baseCss}-wrap`, `${baseCss}-explore`]">
        <bc-container>
          <h2 id="home-explore" :class="[`${baseCss}-section-title`, 'font-bold', 'm-0', 'mb-4']">{{ getLang.homePage.exploreTitle }}</h2>
          <bc-container :class="[`${baseCss}-categories`]">
            <router-link v-for="category in categories" :key="category.slug" v-bind="pageLink(`/${category.slug}`)" :class="[`${baseCss}-category`, 'flex', 'align-items-start', 'p-3']">
              <span :class="[`${baseCss}-feature-icon`, 'inline-flex', 'align-items-center', 'justify-content-center', 'mr-3']">
                <bc-icon :name="$icons[category.slug]" />
              </span>
              <span :class="['block']">
                <span :class="['block', 'font-semibold']">{{ getLang[category.slug] }}</span>
                <span :class="['block', 'text-sm', 'opacity-80']">{{ getLang.homePage.categoryTexts[category.slug] }}</span>
                <span :class="['block', 'text-xs', 'uppercase', 'font-semibold', 'mt-1', `${baseCss}-category-count`]">{{ getLang.homePage.pages(category.count) }}</span>
              </span>
            </router-link>
          </bc-container>
        </bc-container>
        <!-- as high as the categories: the notes scroll -->
        <bc-container v-if="release" :class="[`${baseCss}-release-column`]">
          <h2 id="home-whats-new" :class="[`${baseCss}-section-title`, 'font-bold', 'm-0', 'mb-4']">{{ getLang.homePage.whatsNew }}</h2>
          <bc-card :class="[`${baseCss}-release`, 'p-3']" elevation="none">
            <bc-container :class="['flex', 'align-items-center', 'justify-content-between', 'mb-2']">
              <span :class="[`${baseCss}-release-version`, 'font-bold']">{{ release.version }}</span>
              <span :class="['text-sm', 'opacity-70']">{{ release.date }}</span>
            </bc-container>
            <!-- a scroll container must be reachable with the keyboard: focusable, named by the heading -->
            <bc-container role="region" tabindex="0" aria-labelledby="home-whats-new" :class="[`${baseCss}-release-notes`, 'text-sm']" v-html="release.html" />
            <router-link v-bind="pageLink('/getting-started/release-notes')" :class="[`${baseCss}-more`, 'inline-flex', 'align-items-center', 'font-semibold', 'mt-2']">
              {{ getLang.homePage.allReleaseNotes }} <bc-icon :name="$icons.arrowRight" :class="['ml-1']" />
            </router-link>
          </bc-card>
        </bc-container>
      </bc-container>
    </section>

    <!-- call to action -->
    <section :class="[`${baseCss}-cta`, 'text-center']" aria-labelledby="home-cta">
      <bc-container :class="[`${baseCss}-wrap`]">
        <h2 id="home-cta" :class="[`${baseCss}-section-title`, 'font-bold', 'm-0']">{{ getLang.homePage.ctaTitle }}</h2>
        <p :class="['opacity-90', 'mt-2', 'mb-4']">{{ getLang.homePage.ctaText }}</p>
        <bc-container :class="[`${baseCss}-command`, 'inline-flex', 'align-items-center', 'mb-4']">
          <code :class="['px-3']">{{ createCommand }}</code>
          <bc-copy-btn :text="createCommand" variant="ghost" color="secondary" :labels="{ copy: getLang.homePage.copyCommand }" />
        </bc-container>
        <bc-container>
          <bc-btn tag="router-link" v-bind="pageLink('/getting-started/quick-start')" size="lg" roundness="full" color="secondary" elevation="md" :icon-right="$icons.arrowRight">{{ getLang.homePage.getStarted }}</bc-btn>
        </bc-container>
      </bc-container>
    </section>
    <!-- a glow in the library's colors following a mouse pointer, under the sections' content -->
    <span aria-hidden="true" :class="[`${baseCss}-spotlight`, spotlight.visible ? `${baseCss}-spotlight-visible` : null, 'absolute', 'overflow-hidden']">
      <!-- moved by a transform (eased, see the CSS); jump: placed at once when it appears, not glided in from its last place -->
      <span :class="[`${baseCss}-spotlight-glow`, spotlight.jump ? `${baseCss}-spotlight-jump` : null, 'absolute']" />
    </span>
  </bc-container>
</template>
<script>
import { marked } from 'marked'
import methods from '../mixins/methods.js'
import computed from '../mixins/computed.js'
import props from '../mixins/props.js'
import * as directives from '../bcq-ui/directives/index.js'
import { linkComponentNames } from '../helpers/changelog-links.js'
import { loadReleaseNotes } from '../helpers/release-notes.js'
import { toTerminalLines } from '../helpers/terminal-lines.js'
import PageMarquee from '../components/page-marquee/index.vue'
import ComponentLinks from '../components/component-links/index.vue'
import { EUROPE, SVG_MAPS_ATTRIBUTION, formatVisitors, madeUpVisitors, mapLoader } from '../helpers/svg-maps.js'

// the brand's green and blue; primary (black or white) and secondary (grey) keep them
const PARTICLE_COLORS = ['#42d392', '#5f8bef']
const NEUTRAL_ACCENTS = ['primary', 'secondary']

// the sparkline's color per UI color: the brand's shades, and the logo's green instead of primary's black or white
const SPARKLINE_COLORS = {
  primary: '#42d392',
  secondary: '#8a8a8a',
  danger: '#e02e2a',
  info: '#4c85ff',
  discovery: '#9250f7',
  success: '#00a240',
  caution: '#ba8e00'
}

const SERIES_LENGTH = 40

// the data table's generated rows
const TABLE_ROWS = 1000
const FIRST_NAMES = ['Ada', 'Grace', 'Linus', 'Margaret', 'Alan', 'Barbara', 'Dennis', 'Frances', 'Ken', 'Radia']
const LAST_NAMES = ['Lovelace', 'Hopper', 'Torvalds', 'Hamilton', 'Turing', 'Liskov', 'Ritchie', 'Allen', 'Thompson', 'Perlman']
const TEAMS = ['Design', 'Frontend', 'Backend', 'Platform']
const CITIES = ['Berlin', 'Lisbon', 'Sofia', 'Toronto', 'Osaka']

const makeTableItems = () => Array.from({ length: TABLE_ROWS }, (item, index) => ({
  id: index + 1,
  name: `${FIRST_NAMES[index % 10]} ${LAST_NAMES[(index * 7) % 10]}`,
  team: TEAMS[index % 4],
  age: 20 + (index * 13) % 45,
  joined: `20${10 + index % 16}-${String(1 + index % 12).padStart(2, '0')}-${String(1 + index % 28).padStart(2, '0')}`,
  remote: index % 3 === 0,
  city: CITIES[index % 5]
}))

// a local ISO date, days from today
const isoDate = days => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

// a random walk, so the line looks like traffic
const makeSeries = () => {
  let value = 40 + Math.random() * 20
  return Array.from({ length: SERIES_LENGTH }, () => {
    value = Math.max(5, Math.min(100, value + (Math.random() - 0.45) * 24))
    return Math.round(value * 100) / 100
  })
}

export default {
  name: 'PageIndex',
  components: {
    ComponentLinks,
    PageMarquee
  },
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      baseCss: 'home',
      config: null,
      // the whole file (public/data/pages/index.json), for the json viewer
      pageData: null,
      terminalLines: [],
      release: null,
      accent: 'primary',
      orgChartSelected: ['engineering'],
      // the map: no map until the tile is near (onMapIntersect()), then Europe from the CDN
      europeMap: null,
      mapSelected: ['de', 'bg'],
      mapValues: {},
      mapAttribution: SVG_MAPS_ATTRIBUTION,
      modelNear: false,
      modelEngine: () => import('../bcq-ui/engines/model-viewer-engine.js'),
      // required by the model's license (public/models/CREDITS.md)
      modelCredit: {
        title: 'Semi Truck',
        author: 'Ervinas (Neo)',
        href: 'https://sketchfab.com/3d-models/semi-truck-65d325c2fc9443d88c61dc01976b8291'
      },
      // own copies of the small pedalboard's pedals plus the amp and cabinet: their v-models change them
      pedals: JSON.parse(JSON.stringify([
        ...this.$lang.stompBoxesSmall,
        ...this.$lang.stompBoxes.filter(unit => ['amp', 'cabinet'].includes(unit.type))
      ])),
      // the hero's particles: the brand's green and blue, with the showcase's accent mixed in (setParticleColors())
      particleColors: PARTICLE_COLORS,
      // the cursor glow; its position is set on the element, not in the state (see onPointerMove())
      spotlight: {
        visible: false,
        jump: false
      },
      form: {
        email: '',
        password: '',
        newsletter: true,
        sending: false,
        sent: false
      },
      mixer: {
        volume: 64,
        bass: 3,
        treble: -2
      },
      trip: [isoDate(3), isoDate(8)],
      series: makeSeries(),
      rating: 4.5,
      people: ['account', 'account-tie', 'account-cowboy-hat', 'account-music', 'account-school', 'account-heart'],
      chips: ['Vue 3', 'Vite', 'TypeScript', 'MIT'],
      editorHtml: this.$lang.homePage.editorHtml,
      tableSelected: [],
      // toggle-columns shows the columns listed here: all of them to start with
      tableColumns: this.$lang.homePage.tableHeaders.map(header => header.value),
      tableItems: makeTableItems(),
      finder: {
        open: true,
        minimized: false,
        maximized: false,
        search: '',
        active: 'brief',
        selected: ['brief', 'logo']
      },
      faqExpanded: [true, false, false, false],
      phone: {
        tab: 'home',
        postCount: 0
      },
      feed: this.$lang.homePage.feed.map((post, index) => ({ ...post, id: index })),
      ide: {
        file: 'app'
      },
      overlays: {
        dialog: false,
        sheet: false,
        palette: false,
        last: null
      },
      teamSelected: null,
      taskTab: 1,
      tasks: [
        [true, true],
        [true, false],
        [false, false]
      ]
    }
  },
  watch: {
    accent () {
      this.setParticleColors()
    }
  },
  computed: {
    // the UI pages and the content pages (layout components, typography, colors and the other styling pages) as one number
    componentCount () {
      return this.pageCount('ui') + this.pageCount('content')
    },
    directiveCount () {
      return Object.keys(directives).length
    },
    stats () {
      const lang = this.getLang.homePage.stats
      return [
        { label: lang.components, value: this.componentCount },
        { label: lang.formComponents, value: this.pageCount('forms') },
        { label: lang.directives, value: this.directiveCount },
        { label: lang.themes, value: 2 },
        { label: lang.license, value: this.getConfig.license || 'MIT' }
      ]
    },
    repositoryUrl () {
      return this.getConfig.repository.url.replace('.git', '')
    },
    createCommand () {
      return 'npm create becquerel@latest'
    },
    // every UI color of the library
    accentItems () {
      return this.getUiColors
    },
    // the charts' palette: the accent, then the other UI colors
    chartColors () {
      return [this.accent, ...this.getUiColors.filter(color => color !== this.accent && color !== 'secondary')]
    },
    sparklineColor () {
      return SPARKLINE_COLORS[this.accent]
    },
    visitors () {
      return Math.round(this.series.reduce((sum, value) => sum + value, 0) * 13)
    },
    kpis () {
      // the visitors are the traffic card's
      return this.getLang.homePage.kpis.map(kpi => kpi.live ? { ...kpi, value: this.visitors } : kpi)
    },
    phoneTab () {
      return this.getLang.homePage.phoneTabs.find(tab => tab.value === this.phone.tab) || this.getLang.homePage.phoneTabs[0]
    },
    // the code of the file chosen in the IDE's tree
    ideCode () {
      return this.getLang.homePage.ideCode[this.ide.file] || this.getLang.homePage.ideFolder
    },
    ideFileName () {
      return this.getLang.homePage.ideFileNames[this.ide.file] || this.getLang.homePage.ideFolderName
    },
    // highlight.js's language for the file's extension
    ideLanguage () {
      const extension = this.ideFileName.split('.').pop()
      return { vue: 'xml', js: 'javascript', css: 'css', json: 'json' }[extension] || 'javascript'
    },
    // the IDE terminal's commands; color and theme change the whole showcase
    ideCommands () {
      const lang = this.getLang.homePage
      return {
        ls: {
          description: lang.ideCommands.ls,
          handler: () => Object.keys(lang.ideCode).map(file => lang.ideFileNames[file]).join('  ')
        },
        cat: {
          description: lang.ideCommands.cat,
          handler: args => {
            const file = Object.keys(lang.ideFileNames).find(key => lang.ideFileNames[key] === args[0])
            if (!file) {
              return { type: 'error', text: lang.ideNoFile(args[0] || '') }
            }
            this.ide.file = file
            return lang.ideCode[file].split('\n')
          }
        },
        color: {
          description: lang.ideCommands.color(this.accentItems),
          handler: args => {
            if (!this.accentItems.includes(args[0])) {
              return { type: 'error', text: lang.ideColorError(this.accentItems) }
            }
            this.accent = args[0]
            return { type: 'success', text: lang.ideColorDone(args[0]) }
          }
        },
        theme: {
          description: lang.ideCommands.theme,
          handler: () => {
            this.$emitter.emit('theme:toggle')
            return { type: 'success', text: lang.ideThemeDone }
          }
        },
        npm: {
          description: lang.ideCommands.npm,
          handler: args => new Promise(resolve => {
            setTimeout(() => {
              resolve(args[0] === 'run' && args[1] === 'build' ? lang.ideBuild : lang.ideDev)
            }, 900)
          })
        }
      }
    },
    tableHeaders () {
      return this.getLang.homePage.tableHeaders
    },
    files () {
      return this.getLang.homePage.files
    },
    meterGroups () {
      return this.getLang.homePage.meterGroups
    },
    taskCount () {
      return this.tasks.flat().length
    },
    tasksDone () {
      return this.tasks.flat().filter(Boolean).length
    },
    // the marquee: the UI components, then the form components and directives
    marqueeRows () {
      const items = category => this.getRoutes
        .filter(route => route.category === category && route.render)
        .map(route => ({
          path: route.path,
          // directives by their names (v-tooltip): the tooltip component has a page of its own, and two links with
          // one name must not lead to different pages
          title: category === 'directives' ? `v-${route.path.split('/').pop()}` : this.removeForVue(route.meta.pageTitle),
          icon: route.icon,
          link: this.pageLink(route.path)
        }))
      return [items('ui'), [...items('forms'), ...items('directives')]]
    },
    // the pages per category, from route metadata only
    categories () {
      return this.getConfig.pageCategories.map(slug => ({
        slug,
        count: this.pageCount(slug)
      }))
    }
  },
  mounted () {
    this.init()
    this.setParticleColors()
  },
  beforeUnmount () {
    cancelAnimationFrame(this.spotlightFrame)
  },
  methods: {
    formatVisitors,
    madeUpVisitors,
    onMapIntersect ({ isIntersecting }) {
      if (isIntersecting && !this.europeMap) {
        this.europeMap = mapLoader(EUROPE)
      }
    },
    onModelIntersect ({ isIntersecting }) {
      this.modelNear = this.modelNear || isIntersecting
    },
    // a canvas can't read css variables: the accent's color is resolved here
    setParticleColors () {
      if (NEUTRAL_ACCENTS.includes(this.accent) || !this.$el) {
        this.particleColors = PARTICLE_COLORS
        return
      }
      const dark = !!this.$el.closest('.bc-app-theme-dark')
      const color = getComputedStyle(this.$el).getPropertyValue(`--bg-${this.accent}-solid${dark ? '-dark' : ''}`).trim()
      this.particleColors = color ? [color, color, ...PARTICLE_COLORS] : PARTICLE_COLORS
    },
    // the docs pages of a category (from route metadata only), as the category tiles count them
    pageCount (slug) {
      return this.getRoutes.filter(route => route.category === slug && route.render).length
    },
    init () {
      this.getPageMeta('/index').then(data => {
        this.config = data.config
        this.pageData = data
        // the title and description of the home page: page-title, which sets them on the other pages, isn't shown here
        this.setDocumentMeta(data.meta)
      })
      this.$http(`/code/install-bcq-ui-cli.md?${this.rnd()}`).then(response => {
        this.terminalLines = toTerminalLines(response.data)
      })
      this.loadRelease()
    },
    // the newest release (public/data/release-notes.json, written from the changelog), its component names linked to their pages
    loadRelease () {
      loadReleaseNotes(this.$http, this.rnd()).then(releases => {
        const release = releases[0]
        if (!release) {
          return
        }
        const paths = this.getRoutes.filter(route => route.render !== false).map(route => route.path)
        const markdown = [release.intro, release.items.map(item => `* ${item.title ? `${item.title}: ` : ''}${item.text}`).join('\n')].filter(Boolean).join('\n\n')
        this.release = {
          version: release.version,
          date: release.date,
          // the links get the trailing slash of every page url
          html: linkComponentNames(marked(markdown), paths).replace(/href="(\/[^"]*[^/"])" v-link/g, 'href="$1/" v-link')
        }
      })
    },
    // mouse only (a touch has no hover), once per animation frame
    onPointerMove ($event) {
      if ($event.pointerType !== 'mouse') {
        return
      }
      const { clientX, clientY } = $event
      cancelAnimationFrame(this.spotlightFrame)
      this.spotlightFrame = requestAnimationFrame(() => {
        const rect = this.$el.getBoundingClientRect()
        // written to the element directly: a reactive style would re-render the whole page (and every demo
        // in it) on each move
        this.$el.style.setProperty('--home-spotlight-x', `${Math.round(clientX - rect.left)}px`)
        this.$el.style.setProperty('--home-spotlight-y', `${Math.round(clientY - rect.top)}px`)
        if (!this.spotlight.visible) {
          this.spotlight.jump = true
          this.spotlight.visible = true
        } else if (this.spotlight.jump) {
          this.spotlight.jump = false
        }
      })
    },
    // an internal link: the route for vue-router, the page url (with the trailing slash nginx serves) for crawlers and
    // new tabs, and v-link for the site's link handling
    pageLink (path) {
      return {
        to: path,
        href: `${path}${this.getConfig.addTrailingSlashToUrl ? '/' : ''}`,
        'v-link': ''
      }
    },
    // an image from the computer: read as a data URL (an app would upload it and insert its URL)
    onUploadImage ({ file, insert }) {
      const reader = new FileReader()
      reader.onload = () => insert(reader.result)
      reader.readAsDataURL(file)
    },
    // a pull on the phone's feed: a new post after a moment
    refreshFeed (done) {
      setTimeout(() => {
        this.addPost()
        done()
      }, 1000)
    },
    addPost () {
      const posts = this.getLang.homePage.newPosts
      const post = posts[this.phone.postCount % posts.length]
      this.phone.postCount++
      this.feed.unshift({ ...post, time: this.getLang.homePage.justNow, id: this.feed.length + this.phone.postCount * 1000 })
    },
    showSnackbar () {
      this.$emitter.emit('bc-snackbar:message', {
        message: this.getLang.homePage.overlays.snackbarText,
        color: 'discovery',
        variant: 'solid',
        autoCloseDelay: 3000
      })
    },
    showNotification () {
      this.$emitter.emit('bc-notification', {
        icon: 'email',
        title: this.getLang.homePage.overlays.notificationTitle,
        text: this.getLang.homePage.overlays.notificationText,
        dismissible: true,
        autoCloseDelay: 5000,
        color: 'success',
        variant: 'solid'
      })
    },
    confirmDialog () {
      this.overlays.dialog = false
      this.overlays.last = this.getLang.homePage.overlays.dialogDone
    },
    share (target) {
      this.overlays.sheet = false
      this.overlays.last = this.getLang.homePage.overlays.shared(target)
    },
    onPaletteSelect (item) {
      this.overlays.last = this.getLang.homePage.overlays.chosen(item.label)
    },
    reopenFinder () {
      this.finder.open = true
      this.finder.minimized = false
    },
    createAccount () {
      this.form.sending = true
      this.form.sent = false
      setTimeout(() => {
        this.form.sending = false
        this.form.sent = true
      }, 1200)
    },
    shuffleSeries () {
      this.series = makeSeries()
    }
  }
}
</script>
<style>
.home
{
  --home-green: #42d392;
  --home-blue: #5f8bef;
  --home-gradient: linear-gradient(120deg, var(--home-green), var(--home-blue));
  --home-surface: rgba(0, 0, 0, 0.03);
  --home-border: rgba(0, 0, 0, 0.08);
  /* full width: the layout's main area pads its content (py-4 px-2) */
  margin: -1.5rem -0.5rem 0;
  isolation: isolate;
  position: relative;
}

/* above the sections' backgrounds, below their content */
.home .home-wrap
{
  position: relative;
  z-index: 1;
}

.home .home-spotlight
{
  inset: 0;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.4s;
  z-index: 0;
}

/* a layer centered on the pointer, its gradients drawn once: following the pointer is only a transform, eased */
.home .home-spotlight-glow
{
  background:
    radial-gradient(520px circle at 50% 50%, rgba(66, 211, 146, 0.16), transparent 60%),
    radial-gradient(760px circle at calc(50% + 180px) calc(50% + 120px), rgba(95, 139, 239, 0.14), transparent 60%);
  height: 1600px;
  left: -800px;
  top: -800px;
  transform: translate3d(var(--home-spotlight-x), var(--home-spotlight-y), 0);
  transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
  width: 1600px;
  will-change: transform;
}

.home .home-spotlight-jump
{
  transition: none;
}

.home .home-spotlight-visible
{
  opacity: 1;
}

.bc-app-theme-dark .home
{
  --home-surface: rgba(255, 255, 255, 0.04);
  --home-border: rgba(255, 255, 255, 0.1);
}

.home .home-wrap
{
  margin: 0 auto;
  max-width: 1180px;
  padding: 0 1.5rem;
}

/* hero */
.home .home-hero
{
  padding: 4.5rem 0 2.5rem;
}

.home .home-hero-grid
{
  background-image: linear-gradient(var(--home-border) 1px, transparent 1px), linear-gradient(90deg, var(--home-border) 1px, transparent 1px);
  background-size: 48px 48px;
  inset: 0;
  mask-image: radial-gradient(ellipse at 50% 30%, #000 0%, transparent 70%);
}

.home .home-hero-glow
{
  background: radial-gradient(closest-side, rgba(66, 211, 146, 0.35), transparent), radial-gradient(closest-side, rgba(95, 139, 239, 0.35), transparent);
  background-position: 30% 40%, 70% 30%;
  background-repeat: no-repeat;
  background-size: 50% 70%, 55% 75%;
  filter: blur(40px);
  inset: -10% -10% 30%;
  animation: home-glow 14s ease-in-out infinite alternate;
}

@keyframes home-glow
{
  from
  {
    transform: translate3d(-3%, 0, 0) scale(1);
  }

  to
  {
    transform: translate3d(3%, 2%, 0) scale(1.08);
  }
}

.home .home-logo
{
  filter: drop-shadow(0 12px 32px rgba(66, 211, 146, 0.45));
  height: 112px;
  width: 112px;
  animation: home-float 6s ease-in-out infinite;
}

@keyframes home-float
{
  50%
  {
    transform: translateY(-8px);
  }
}

.home .home-pill
{
  background: var(--home-surface);
  border: 1px solid var(--home-border);
  border-radius: 999px;
  color: inherit;
  padding: 0.3rem 0.8rem;
  text-decoration: none;
  backdrop-filter: blur(8px);
  transition: border-color 0.2s;
}

.home .home-pill:hover
{
  border-color: var(--home-green);
}

.home .home-title
{
  background: var(--home-gradient);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-size: clamp(2.6rem, 7vw, 4.75rem);
  letter-spacing: -0.03em;
  line-height: 1.05;
}

.home .home-tagline
{
  font-size: clamp(1.2rem, 2.6vw, 1.6rem);
}

.home .home-intro
{
  font-size: 1.05rem;
  line-height: 1.6;
  max-width: 680px;
}

/* three buttons of one size, as wide together as the terminal and the stats; one under the other on narrow screens */
.home .home-actions
{
  display: grid;
  gap: 0.75rem;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-left: auto;
  margin-right: auto;
  max-width: 620px;
}

/* a small font (three labels in a third of the terminal's width each), the height of a large button */
.home .home-actions .bc-btn
{
  justify-content: center;
  padding-bottom: 0.4rem;
  padding-top: 0.4rem;
  text-align: center;
  width: 100%;
}

@media (max-width: 800px)
{
  .home .home-actions
  {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* clear of the stats above it */
.home .home-marquee-wrap
{
  margin-top: 3rem;
}

.home .home-terminal
{
  max-width: 620px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.25);
}

.home .home-stats
{
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  max-width: 620px;
}

/* the label may wrap (form elements): the values line up at the bottom */
.home .home-stat
{
  background: var(--home-surface);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 0.25rem;
  border: 1px solid var(--home-border);
  border-radius: 12px;
  padding: 0.75rem;
}

.home .home-stat-value
{
  background: var(--home-gradient);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-size: 1.75rem;
}

/* the rolling digits move in their own layers, which the value's text clip doesn't reach: each digit strip gets the
   gradient itself, once per digit (a strip is ten digits tall) */
.home .home-stat-value .bc-number-ticker-strip,
.home .home-stat-value .bc-number-ticker-char
{
  background: var(--home-gradient);
  background-size: 100% 10%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.home .home-stat-value .bc-number-ticker-char
{
  background-size: 100% 100%;
}

/* sections */
.home .home-section
{
  padding: 4rem 0;
}

/* 56px between the sections' contents: the showcase follows the hero closely, the features (a tinted band: 32px
   inside it, 24px outside) the showcase, the categories and release notes the features */
.home .home-hero + .home-section
{
  padding-bottom: 1.5rem;
  padding-top: 1rem;
}

.home .home-hero + .home-section + .home-section
{
  padding-bottom: 2rem;
  padding-top: 2rem;
}

.home .home-hero + .home-section + .home-section + .home-section
{
  padding-top: 1.5rem;
}

.home .home-section-tinted
{
  background: var(--home-surface);
  border-bottom: 1px solid var(--home-border);
  border-top: 1px solid var(--home-border);
}

.home .home-section-title
{
  font-size: clamp(1.6rem, 3.5vw, 2.25rem);
  letter-spacing: -0.02em;
}

.home .home-section-text
{
  max-width: 600px;
}

.home .home-showcase-controls
{
  gap: 1rem 1.5rem;
}

.home .home-swatches
{
  gap: 0.75rem 0.5rem;
}

/* the captions differ in length: every swatch as wide as the longest, so the dots are evenly spaced */
.home .home-swatch
{
  min-width: 4.25rem;
}

.home .home-swatch-dot
{
  border-radius: 50%;
  font-size: 1.1rem;
  height: 2.25rem;
  transition: transform 0.2s, box-shadow 0.2s;
  width: 2.25rem;
}

.home .home-theme-switch
{
  background: none;
  border: none;
  color: inherit;
  font: inherit;
  padding: 0;
}

.home .home-swatch:hover .home-swatch-dot
{
  transform: scale(1.1);
}

/* the focus ring on the visible part (box-shadow: colors.css removes outlines) */
.home .home-swatch input:focus-visible + .home-swatch-dot,
.home .home-theme-switch:focus-visible .home-swatch-dot
{
  box-shadow: 0 0 0 2px var(--card-background-light), 0 0 0 4px currentColor;
}

.bc-app-theme-dark .home .home-swatch input:focus-visible + .home-swatch-dot,
.bc-app-theme-dark .home .home-theme-switch:focus-visible .home-swatch-dot
{
  box-shadow: 0 0 0 2px var(--card-background-dark), 0 0 0 4px currentColor;
}

/* the showcase cards: a bento grid */
.home .home-bento
{
  display: grid;
  align-items: stretch;
  gap: 1rem;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
}

/* lifted with top, not a transform: a transform would make the tile the containing block of the fixed elements
   inside it (the dialog, the phone's parts), which would then jump while the pointer enters and leaves it */
.home .home-tile
{
  border: 1px solid var(--home-border);
  border-radius: 16px;
  position: relative;
  top: 0;
  transition: top 0.3s, box-shadow 0.3s;
}

.home .home-tile:hover
{
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.12);
  top: -3px;
}

@media (min-width: 960px)
{
  .home .home-tile-wide
  {
    grid-column: span 2;
  }
}

/* the bigger components: two per row, one on narrow screens */
.home .home-bento-wide
{
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

@media (max-width: 960px)
{
  .home .home-bento-wide
  {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* the charts: a full row of their own, three per row, two on medium screens, one on narrow ones */
.home .home-charts
{
  display: grid;
  grid-column: 1 / -1;
  gap: 1rem;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

@media (max-width: 1200px)
{
  .home .home-charts
  {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 720px)
{
  .home .home-charts
  {
    grid-template-columns: minmax(0, 1fr);
  }
}

.home .home-tile-full
{
  grid-column: 1 / -1;
}

.home .home-kpis
{
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

@media (max-width: 960px)
{
  .home .home-kpis
  {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 576px)
{
  .home .home-kpis
  {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* the macOS window: rounded, with a shadow, filling its tile */
.home .home-window
{
  border: 1px solid var(--home-border);
  border-radius: 10px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.18);
}

/* the phone: a rounded frame around a small app */
.home .home-phone
{
  border: 8px solid #1b1b1f;
  border-radius: 2.25rem;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.25);
  height: 560px;
  max-width: 100%;
  width: 300px;
}

.home .home-phone .bc-system-bar
{
  flex-shrink: 0;
}

/* not stretched to the post's height */
.home .home-phone-avatar
{
  align-self: flex-start;
  flex: 0 0 auto;
}

.home .home-phone-feed
{
  overscroll-behavior-y: contain;
}

.home .home-phone-post + .home-phone-post
{
  border-top: 1px solid var(--home-border);
}

/* the IDE: as tall as the phone next to it, at least 420px */
.home .home-ide
{
  border: 1px solid var(--home-border);
  border-radius: 8px;
  min-height: 420px;
}

/* the code fills its pane and scrolls inside it */
.home .home-ide-code
{
  display: flex;
  flex-direction: column;
  height: 100%;
}

.home .home-ide-code .bc-code-block-scroll
{
  flex: 1 1 0;
  min-height: 0;
}

.home .home-ide .bc-terminal
{
  height: 100%;
}

/* the overlay buttons: as many per row as fit, all the same width */
.home .home-overlays
{
  display: grid;
  gap: 0.75rem;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 170px), 1fr));
}

.home .home-overlays .bc-btn
{
  width: 100%;
}

/* the pedalboard: centered; the chain wraps its pedals into rows */
.home .home-pedalboard
{
  display: flex;
  justify-content: center;
  padding: 1rem 0 0.5rem;
}

/* the room of the 3D viewer and its buttons, before it is loaded */
.home .home-model
{
  min-height: calc(min(440px, 60vh) + 40px);
}

.home .home-meter-dot
{
  border-radius: 50%;
  height: 0.6rem;
  width: 0.6rem;
}

.home .home-tile-title
{
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 0.75rem;
}

/* the component links at the bottom of a tile */
.home .home-tile .component-links
{
  margin-top: 1rem;
}

.home .home-tile-number
{
  font-size: 2rem;
  line-height: 1.2;
}

.home .home-chips
{
  gap: 0.35rem;
}

/* features */
.home .home-features
{
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr));
}

.home .home-feature,
.home .home-category
{
  background: var(--card-background-light);
  border: 1px solid var(--home-border);
  border-radius: 16px;
  color: inherit;
  text-decoration: none;
  transition: border-color 0.2s, transform 0.2s;
}

.bc-app-theme-dark .home .home-feature,
.bc-app-theme-dark .home .home-category
{
  background: var(--card-background-dark);
}

.home .home-feature-link:hover,
.home .home-category:hover
{
  border-color: var(--home-green);
  transform: translateY(-2px);
}

/* square also as a flex item next to the category texts, which would squeeze it */
.home .home-feature-icon
{
  flex: 0 0 auto;
  background: var(--home-gradient);
  border-radius: 12px;
  color: #fff;
  font-size: 1.35rem;
  height: 2.5rem;
  width: 2.5rem;
}

.home .home-feature-title
{
  font-size: 1.05rem;
}

/* categories and release notes */
.home .home-explore
{
  display: grid;
  gap: 2rem;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
}

@media (max-width: 960px)
{
  .home .home-explore
  {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* two columns (one on phones); a last tile alone in its row takes the whole row */
.home .home-categories
{
  display: grid;
  gap: 0.75rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.home .home-category:last-child:nth-child(odd)
{
  grid-column: 1 / -1;
}

@media (max-width: 576px)
{
  .home .home-categories
  {
    grid-template-columns: minmax(0, 1fr);
  }
}

.home .home-category-count,
.home .home-more
{
  color: var(--home-green);
  text-decoration: none;
}

/* the categories decide the row's height (contain: size, the card counts as empty), the card fills it, the notes scroll */
.home .home-release-column
{
  display: flex;
  flex-direction: column;
}

.home .home-release
{
  border: 1px solid var(--home-border);
  border-radius: 16px;
}

.home .home-release-column .home-release
{
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  min-height: 0;
  contain: size;
}

.home .home-release-notes
{
  flex: 1 1 0;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-right: 0.5rem;
  /* the cut-off end fades out; the padding lets the last note scroll clear of it */
  padding-bottom: 1.5rem;
  mask-image: linear-gradient(to bottom, #000 calc(100% - 2rem), transparent);
  border-radius: 8px;
}

.home .home-release-notes:focus-visible
{
  outline: none;
  box-shadow: 0 0 0 2px var(--home-green);
}

/* one column: nothing beside it to match, a fixed height instead */
@media (max-width: 960px)
{
  .home .home-release-column .home-release
  {
    contain: none;
    flex: 0 1 auto;
    max-height: 32rem;
  }

  .home .home-release-notes
  {
    flex-basis: auto;
  }
}

.home .home-release-version
{
  background: var(--home-gradient);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-size: 1.5rem;
}

.home .home-release-notes ul
{
  margin: 0;
  padding-left: 1.1rem;
}

.home .home-release-notes li
{
  margin-bottom: 0.5rem;
}

.home .home-release-notes a
{
  color: var(--home-green);
  font-weight: 600;
  text-decoration: none;
}

/* call to action */
.home .home-cta
{
  background: var(--home-gradient);
  color: #fff;
  padding: 4rem 0;
}

.home .home-command
{
  background: rgba(0, 0, 0, 0.25);
  border-radius: 999px;
  font-family: var(--font-family-monospace, monospace);
  padding: 0.25rem 0.25rem 0.25rem 0.5rem;
}

.home .home-command .bc-btn
{
  color: #fff;
}

@media (max-width: 576px)
{
  .home .home-wrap
  {
    padding: 0 1rem;
  }

  /* the colors and the theme switch on one line: the captions only for screen readers (still the names) */
  .home .home-showcase-controls,
  .home .home-swatches
  {
    flex-wrap: nowrap;
    gap: 0.25rem;
  }

  .home .home-swatch
  {
    min-width: 2.5rem;
  }

  .home .home-swatch-caption
  {
    clip: rect(0, 0, 0, 0);
    height: 1px;
    margin: -1px;
    overflow: hidden;
    position: absolute;
    white-space: nowrap;
    width: 1px;
  }

  .home .home-stats
  {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }

  /* five boxes in two rows: components and form elements, then the other three */
  .home .home-stat
  {
    grid-column: span 2;
  }

  .home .home-stat:nth-child(-n + 2)
  {
    grid-column: span 3;
  }

  .home .home-hero
  {
    padding-top: 3rem;
  }
}

@media (prefers-reduced-motion: reduce)
{
  .home .home-hero-glow,
  .home .home-logo
  {
    animation: none;
  }

  .home .home-spotlight
  {
    display: none;
  }

  .home .home-tile,
  .home .home-feature,
  .home .home-category
  {
    transition: none;
  }
}
</style>
