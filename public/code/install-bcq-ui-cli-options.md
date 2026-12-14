# skip the prompts with options (with npm, put -- before them; pnpm, yarn and bun take them directly)
$ npm create becquerel@latest my-app -- --ts --router --axios --pinia --theme light
# available options
--ts / --js
--theme dark|light
--router / --no-router
--axios / --no-axios
--pinia / --no-pinia
--auto-import / --no-auto-import (import only the components the templates use)
--install / --no-install
-f / --force (empty a folder that is not empty, keeps .git)
-h / --help
