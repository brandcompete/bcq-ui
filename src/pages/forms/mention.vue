<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.search" v-model:value="config.minChars" label="min-chars" :items="mapToDropdownArray(config.minCharsOptions)" :visible-items="config.minCharsOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
              <bc-dropdown :icon="$icons.filter" v-model:value="config.maxResults" label="max-results" :items="mapToDropdownArray(config.maxResultsOptions)" :visible-items="config.maxResultsOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.multiline" label="multiline" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.highlight" label="highlight" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.disabled" label="disabled" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid>
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-1']">
            <bc-card elevation="none" :class="['h-full']">
              <bc-card-text :padding="['p-2']">
                <bc-mention
                  :items="{ '@': config.users, '#': config.tags }"
                  :trigger="['@', '#']"
                  :color="config.color[0]"
                  :min-chars="parseInt(config.minChars[0], 10)"
                  :max-results="parseInt(config.maxResults[0], 10)"
                  :highlight="config.highlight"
                  :disabled="config.disabled"
                  @select="onSelect(comment, $event)">
                  <bc-text-field
                    v-model:value="comment.value"
                    label="Comment"
                    hint="Type @ for a teammate, # for a topic"
                    placeholder="e.g. @anna can you look at #design?"
                    :multiline="config.multiline"
                    :rows="4"
                    :block="true" />
                </bc-mention>
                <bc-divider :class="['my-2']" />
                <bc-container :class="['text-center']">
                  <code-chunk>v-model:value: {{ JSON.stringify(comment.value) }}</code-chunk>
                </bc-container>
                <bc-container :class="['text-center', 'mt-1']">
                  <code-chunk>@select: {{ comment.selected }}</code-chunk>
                </bc-container>
              </bc-card-text>
            </bc-card>
          </bc-grid-col>
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-1']">
            <bc-card elevation="none" :class="['h-full']">
              <bc-card-text :padding="['p-2']">
                <bc-mention
                  :load-items="loadUsers"
                  :item-text="item => `${item.firstName} ${item.lastName}`"
                  :item-value="item => item.username"
                  :min-chars="Math.max(1, parseInt(config.minChars[0], 10))"
                  :max-results="parseInt(config.maxResults[0], 10)"
                  :color="config.color[0]"
                  :highlight="config.highlight"
                  :disabled="config.disabled"
                  @select="onSelect(remote, $event)"
                  @error="onError">
                  <template v-slot:item="{ item, segments }">
                    <bc-avatar :src="item.image" size="1.75em" :class="['bc-mention-avatar']" />
                    <span :class="['truncate']"><span v-for="(segment, part) in segments" :key="part" :class="[segment.match ? 'bc-mention-match' : null]">{{ segment.text }}</span></span>
                    <span :class="['opacity-50', 'truncate', 'ml-auto', 'pl-2']">@{{ item.username }}</span>
                  </template>
                  <template v-slot:no-results="{ query }">
                    Nobody matches “{{ query }}”
                  </template>
                  <bc-text-field
                    v-model:value="remote.value"
                    label="Message"
                    hint="load-items: people searched on DummyJSON"
                    placeholder="e.g. Thanks @emily"
                    :multiline="config.multiline"
                    :rows="4"
                    :block="true" />
                </bc-mention>
                <bc-divider :class="['my-2']" />
                <bc-container :class="['text-center']">
                  <code-chunk>v-model:value: {{ JSON.stringify(remote.value) }}</code-chunk>
                </bc-container>
                <bc-container :class="['text-center', 'mt-1']">
                  <code-chunk>@select: {{ remote.selected }}</code-chunk>
                </bc-container>
              </bc-card-text>
            </bc-card>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

// free public API without a key: demo users (DummyJSON)
const USERS_API = 'https://dummyjson.com/users/search'

export default {
  name: 'PageBcMention',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      comment: {
        value: '',
        selected: null
      },
      remote: {
        value: '',
        selected: null
      }
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    // load-items: returns a Promise of the suggestions; the component debounces, shows the loading state and drops
    // answers to older queries
    loadUsers (query) {
      return fetch(`${USERS_API}?limit=8&select=firstName,lastName,username,image&q=${encodeURIComponent(query)}`)
        .then(response => {
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`)
          }
          return response.json()
        })
        .then(data => data.users || [])
    },
    onSelect (demo, $event) {
      demo.selected = $event.text
      this.log('@select', 'bc-mention', $event)
    },
    onError (error) {
      this.log('@error', 'bc-mention', String(error))
    }
  }
}
</script>
