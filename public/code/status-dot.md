<bc-status-dot
  :color="String"
  :font-size="String"
  :label="String"
  :labels="Object"
  :pulse="Boolean"
  :ring="Boolean"
  :ring-color="String"
  :show-label="Boolean"
  :size="String"
  :status="String"
  :tooltip="Boolean">
  <!-- a visible text instead of the label -->
</bc-status-dot>

<!-- on an avatar: the dot in its corner, sized with it -->
<bc-avatar src="/me.jpg" status="online" :status-props="{ pulse: true }" />
