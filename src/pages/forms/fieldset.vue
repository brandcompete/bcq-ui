<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="config.variants.length" :items="mapToDropdownArray(config.variants)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.roundness" v-model:value="config.roundness" label="roundness" :visible-items="config.roundnesses.length" :items="mapToDropdownArray(config.roundnesses)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.elevation" v-model:value="config.elevation" label="elevation" :visible-items="config.elevations.length" :items="mapToDropdownArray(config.elevations)" />
            </bc-grid-col>
            <bc-grid-col v-for="checkbox in config.propControls.checkboxes" :key="checkbox.label" :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config[checkbox['model:checked']]" :label="checkbox.label" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <bc-fieldset
            v-model:expanded="expanded"
            legend="Shipping address"
            :icon="config.showIcon ? 'truck-delivery-outline' : null"
            :description="config.showDescription ? 'Where should we send your order? We deliver to the EU, Switzerland and the UK.' : null"
            :badge="config.showBadge ? 'Required' : null"
            :collapsible="config.collapsible"
            :error="config.showError ? 'We can\'t deliver to this postal code yet.' : false"
            :disabled="config.disabled"
            :focus-accent="config.focusAccent"
            :color="config.color[0]"
            :variant="config.variant[0]"
            :roundness="config.roundness[0]"
            :elevation="config.elevation[0] === 'none' ? null : config.elevation[0]">
            <template v-if="config.showActions" v-slot:actions>
              <bc-btn variant="ghost" size="sm" icon-left="refresh" @click="resetAddress">Reset</bc-btn>
            </template>
            <bc-grid :gutter="2">
              <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12">
                <bc-text-field v-model:value="address.name" label="Full name" autocomplete="shipping name" />
              </bc-grid-col>
              <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12">
                <bc-text-field v-model:value="address.street" label="Street and number" autocomplete="shipping street-address" />
              </bc-grid-col>
              <bc-grid-col :xl="3" :lg="3" :md="3" :sm="4" :xs="12">
                <bc-text-field v-model:value="address.zip" label="Postal code" autocomplete="shipping postal-code" :error="config.showError" />
              </bc-grid-col>
              <bc-grid-col :xl="5" :lg="5" :md="5" :sm="8" :xs="12">
                <bc-text-field v-model:value="address.city" label="City" autocomplete="shipping address-level2" />
              </bc-grid-col>
              <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
                <bc-dropdown v-model:value="address.country" label="Country" :items="mapToDropdownArray(countries)" :visible-items="countries.length" />
              </bc-grid-col>
              <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12">
                <bc-text-field v-model:value="address.phone" label="Phone" type="tel" hint="Only for the delivery driver" autocomplete="shipping tel" />
              </bc-grid-col>
              <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12">
                <bc-text-field v-model:value="address.notes" label="Delivery notes" multiline :rows="2" placeholder="e.g. leave it with the neighbor" />
              </bc-grid-col>
            </bc-grid>
            <template v-if="config.showFooter" v-slot:footer>
              <bc-btn variant="soft" size="sm" @click="resetAddress">Cancel</bc-btn>
              <bc-btn size="sm" :color="config.color[0]">Save address</bc-btn>
            </template>
          </bc-fieldset>
          <p :class="['text-sm', 'opacity-70', 'mt-3', 'mb-0']">v-model:expanded: {{ expanded }}</p>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card title="variant: outline, soft and ghost" :margin="[]">
        <bc-auto-grid min-item-width="260px" :gap="3" :class="['p-2']">
          <bc-fieldset v-for="variant in config.variants" :key="variant" :variant="variant" :legend="variant" icon="account-outline" description="Shown on your profile" color="discovery">
            <bc-text-field :label="`Display name (${variant})`" :class="['mb-2']" />
            <bc-text-field label="Website" placeholder="https://" />
          </bc-fieldset>
        </bc-auto-grid>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card title="Collapsible sections of a long form" :margin="[]">
        <bc-container :class="['p-2']">
          <bc-fieldset legend="Notifications" icon="bell-outline" description="Choose what we send you" collapsible variant="ghost" color="success">
            <bc-checkbox v-model:checked="notifications.orders" label="Order updates" />
            <bc-checkbox v-model:checked="notifications.news" label="Newsletter" />
            <bc-checkbox v-model:checked="notifications.tips" label="Tips and tricks" />
          </bc-fieldset>
          <bc-fieldset legend="Danger zone" icon="alert-outline" description="Closed until you need it" badge="Careful" collapsible :expanded="false" variant="ghost" color="danger" :class="['mt-4']">
            <bc-btn color="danger" variant="outline" size="sm">Delete my account</bc-btn>
          </bc-fieldset>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

const EMPTY_ADDRESS = {
  name: 'Ada Lovelace',
  street: 'Marienplatz 1',
  zip: '80331',
  city: 'München',
  country: ['Germany'],
  phone: '',
  notes: ''
}

export default {
  name: 'PageBcFieldset',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      expanded: true,
      address: { ...EMPTY_ADDRESS },
      countries: ['Austria', 'Germany', 'Switzerland', 'United Kingdom'],
      notifications: {
        orders: true,
        news: false,
        tips: true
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
    resetAddress () {
      this.address = { ...EMPTY_ADDRESS }
    }
  }
}
</script>
