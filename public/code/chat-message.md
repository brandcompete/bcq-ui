<div role="log" aria-label="Chat">
  <bc-chat-message
    @avatar-click="Function"
    @retry="Function"
    :avatar="String"
    :avatar-props="Object"
    :color="String"
    :first="Boolean"
    :html="Boolean"
    :icon-provider="String"
    :labels="Object"
    :last="Boolean"
    :locale="String"
    :max-width="String"
    :name="String"
    :roundness="String"
    :sent="Boolean"
    :size="String"
    :status="String"
    :status-icons="Object"
    :text="String | Array"
    :time="String | Date | Number"
    :variant="String">
    <template v-slot:avatar>...</template>
    <template v-slot:name>...</template>
    <template v-slot:meta>...</template>
    <template v-slot:actions>...</template>
  </bc-chat-message>
  <bc-chat-typing
    :avatar="String"
    :avatar-props="Object"
    :color="String"
    :labels="Object"
    :name="String"
    :roundness="String"
    :size="String"
    :variant="String"
    :visible="Boolean">
    <template v-slot:avatar>...</template>
  </bc-chat-typing>
</div>
