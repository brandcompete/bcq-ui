STEP 3: Just a few remaining manual tasks:

     3.1. Supply the "icon" key in the /src/helpers/router.js entry of the "componentDef" demo page with a suitable icon. By default it is "home".
     3.2. Add relevant component metadata, props, slots and events documentation to /public/data/pages/category/kebabCaseName.json
     3.3. Add relevant details and information to /public/data/pages-md/category/kebabCaseName.md
     3.4. Create a meaningful and useful demo, showing the props, slots and the core functionality of the component in /src/pages/category/kebabCaseName.vue
     3.5: A random "kebabCaseName.png" thumbnail was generated in /public/images/thumbnails as a placeholder. Once the demo is done, replace it with a screenshot of the demo: "npm run bcq:screenshot --kebabCaseName"
     3.6: A minimal runnable example was generated in /public/examples/category/kebabCaseName.vue (opened in StackBlitz from the sidebar). Extend it with the component's main props, slots and events, using only what a fresh create-becquerel project has (see the existing examples)
     3.7: Once deployed, check the sharing previews of the new page for different platforms (Facebook, WhatsApp, Google, Telegram, LinkedIn, X, Discord, etc.) on https://microlink.io/tools/sharing-debugger

     3.8: Update the numbers of Becquerel on the library comparison page (/public/data/pages/about/comparison.json): after "npm run build:bundle", the component count printed for lib/web-types.json (also the count without parts, unless the name extends another component's) and the gzipped sizes of lib/bcq-ui.min.js and lib/bcq-ui.min.css