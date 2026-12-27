<bc-watermark
  color="String"
  font-weight="String"
  :gap="Number | Array"
  image="String"
  :image-height="Number"
  :image-width="Number"
  :opacity="Number"
  :page="Boolean"
  :rotate="Number"
  size="String"
  :staggered="Boolean"
  target="String"
  :teleport-to="String | Boolean"
  :text="String | Array"
  :z-index="Number" />

<!-- around content -->
<bc-watermark text="Confidential">
  <bc-card>...</bc-card>
</bc-watermark>

<!-- over an existing element -->
<bc-watermark target="#report" text="Draft" color="danger" />

<!-- over the whole page -->
<bc-watermark page :text="['ada@example.com', '2026-12-27']" />
