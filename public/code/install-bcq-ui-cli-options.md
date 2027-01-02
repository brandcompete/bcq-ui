# skip the prompts with options (with npm, put -- before them; pnpm, yarn and bun take them directly)
$ npm create becquerel@latest my-app -- --ts --router --axios --pinia --theme light
# a Nuxt project with server-side rendering (SSR)
$ npm create becquerel@latest my-app -- --nuxt
# available options
--ts / --js
--api options|composition (Options API or Composition API with script setup, default options)
--theme dark|light
--layout header,left,right,footer | none (the bc-layout areas, default header,left)
--nuxt / --no-nuxt (Nuxt with server-side rendering instead of Vue 3 + Vite, default no)
--router / --no-router (vue-router, always part of Nuxt)
--axios / --no-axios
--pinia / --no-pinia
--auto-import / --no-auto-import (import only the components the templates use, the default)
--install / --no-install
--git / --no-git (git init, skipped inside an existing repository)
-f / --force (empty a folder that is not empty, keeps .git)
-h / --help
