<bc-auth-form
  @connect="Function"
  @failure="Function"
  @invalid="Function"
  @submit="Function"
  @success="Function"
  @update:error="Function"
  @update:mode="Function"
  @update:password="Function"
  @update:remember="Function"
  @update:username="Function"
  v-model:error="String"
  v-model:mode="String"
  v-model:password="String"
  v-model:remember="Boolean"
  v-model:username="String"
  :authenticate="Function"
  :brand-colors="Boolean"
  color="String"
  :confirm-password="Boolean"
  :connect-provider="Function"
  :credentials="Boolean"
  :disabled="Boolean"
  icon-hide="String"
  icon-password="String"
  icon-provider="String"
  icon-show="String"
  icon-username="String"
  :inert="Boolean"
  :labels="Object"
  last-used="String"
  :loading="Boolean | String"
  max-width="String"
  message="String"
  :modes="Array"
  name="String"
  :password-rules="Array"
  :passwordless="Boolean"
  provider-color="String"
  provider-layout="String"
  provider-position="String"
  provider-variant="String"
  :providers="Array"
  :remember-me="Boolean"
  roundness="String"
  :rule-messages="Object"
  :show-title="Boolean"
  size="String"
  :strength-meter="Boolean"
  title-tag="String"
  :username-rules="Array"
  username-type="String"
  variant="String">
  <template v-slot:header="{ mode }"></template>
  <template v-slot:provider-icon="{ provider }"></template>
  <template v-slot:fields="{ mode, busy }"></template>
  <template v-slot:footer="{ mode }"></template>
</bc-auth-form>

<!-- the functions return a Promise; a rejected one shows its error's message -->
<bc-auth-form
  :providers="['google', 'github']"
  :authenticate="({ username, password }) => api.signIn(username, password)"
  :connect-provider="provider => openPopup(`/auth/${provider.name}`)"
  @success="$router.push('/')" />

<!-- sign-ins that start on the server: links, no function needed -->
<bc-auth-form
  :credentials="false"
  :providers="[
    { name: 'google', href: '/auth/google' },
    { name: 'acme', label: 'Acme', image: '/acme.svg', href: '/auth/acme' }
  ]" />
