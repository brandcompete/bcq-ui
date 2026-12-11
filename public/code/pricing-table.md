<bc-pricing-table
  v-model:period="String"
  @select="Function"
  color="String"
  :disabled="Boolean"
  :equal-height="Boolean"
  :gap="Number"
  :inert="Boolean"
  :labels="Object"
  :min-plan-width="Number"
  :periods="Array"
  periods-variant="String"
  roundness="String"
  size="String">
  <bc-pricing-plan
    @select="Function"
    button-label="String"
    :button-props="Object"
    color="String"
    currency="String"
    description="String"
    :disabled="Boolean"
    elevation="String"
    feature-icon="String"
    feature-icon-excluded="String"
    :featured="Boolean"
    featured-elevation="String"
    featured-label="String"
    :features="Array"
    icon-provider="String"
    :inert="Boolean"
    :labels="Object"
    locale="String"
    name="String"
    period="String"
    :period-label="String|Object"
    :price="Number|String|Object"
    :price-note="String|Object"
    roundness="String"
    :value="String|Number">
    <template v-slot:header>name and description</template>
    <template v-slot:badge>badge of a featured plan</template>
    <template v-slot:price="{ price, formatted, period }">price</template>
    <template v-slot:features="{ features }">feature list</template>
    <template v-slot:footer="{ select }">button</template>
  </bc-pricing-plan>
</bc-pricing-table>
