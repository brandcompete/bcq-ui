The <code>schema-form</code> component builds a whole form from data: an object of sections, each a 
<a href="/forms/fieldset" v-link>fieldset</a>, with fields keyed by name, their component, label, icon, width, default 
and validation <code>rules</code>, all of which can come from JSON. Fields can depend on others (<code>when</code>), 
sections can collapse, and the values are one <code>v-model:values</code> object. It validates and submits through 
<a href="/forms/async-form" v-link>async-form</a>, takes any field component (also your own) and only bundles the fields 
you pass or register.
