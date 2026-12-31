# Run the website (library sources / built bundle)
$ npm run dev
$ npm run dev:bundle

# Scaffold a new component
$ npm run bcq:create

# Check the documentation tables against the components (and fix them)
$ npm run bcq:docs-check
$ npm run bcq:docs-fix

# Build everything / only the npm bundle in lib/
$ npm run build
$ npm run build:bundle

# Preview the production build from dist/
$ npm run preview

# Update the numbering data of <bc-phone-input> (needs the internet, not part of the builds)
$ npm run bcq:phone-data

# Single steps (already part of the builds)
$ npm run bcq:registrations
$ npm run bcq:types
$ npm run bcq:web-types
$ npm run bcq:resolver
$ npm run bcq:ai-docs
$ npm run bcq:import-check
$ npm run bcq:changelog
$ npm run bcq:release-notes
$ npm run bcq:about
$ npm run bcq:variables
$ npm run bcq:llms
$ npm run bcq:ssr

# New random thumbnail for a page
$ npm run bcq:thumbnail -- <kebab-name> --force

# Thumbnail from the demo (one page, or --all)
$ npm run bcq:screenshot --<kebab-name>
$ npm run bcq:screenshot --all
