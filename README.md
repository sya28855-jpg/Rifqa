# رِفقة · Rifqa

Arabic RTL Quran study app with a daily memorization plan, Madinah reader, recitation tools, quizzes and community. The active site is a React single-page app with hash routes and Supabase. Node is used for development, builds and tests.

## Local development

Use Node 24 and run `npm ci` then `npm run dev`. Open http://localhost:3000/ or http://localhost:3000/#read/1/1. The dev server rebuilds the JS and CSS on changes. Refresh after edits and restart after changing static assets or index.html. The Quran data loads over HTTP.

## Source guide

- `index.html` loads the styles and app entry. `src/app.js` owns routing, preferences and progress.
- `src/pages/` includes home, library, reader, review, recitation, content, community and quizzes.
- `src/components/` contains the reader folio, voice picker, listening tools, navigation, dialogs, forms and shared controls.
- `src/services/` handles accounts, Supabase requests and reciters. The production auth redirect is unchanged. Update both the redirect and Supabase allowlist before moving domains.
- `src/utils/` contains formatting, resource loading, line fitting and scroll reveals.
- `src/data/` contains page layout, spelling and timing tables. `src/vendor/` retains the bundled React, icons and auth runtime. See LICENSES.txt.
- `styles/base.css` defines the stylesheet import order. Responsive layout overrides and motion rules are in responsive.css and interaction.css.
- `assets/` contains images, fonts and the original compressed JSON in texts/*.bin. The browser requests commentary and reciter portraits on demand. Madinah typefaces still load from the original external providers. The regular reader can display the local verse text when a page font fails.
- `legacy/` preserves the previous incomplete Node/SQLite project, preparation scripts and unused media for reference. It is excluded from the build.

The starting repository contained a compiled app. The modules were recovered from that code. They use React runtime calls and some generated variable names remain.

## Test and release

1. Run `npm run build` to generate dist/. Only that directory goes to hosting.
2. Run `npm test`. The tests use Chromium at CHROMIUM_PATH or /usr/bin/chromium, or the Playwright browser installed with `npx playwright install chromium`.
3. The browser tests serve the production build under /Rifqa/. They use local community and video fixtures, block third-party requests, and check the guest UI, dialogs, reading fallback, navigation, preferences, validation and motion. They do not exercise real logins, microphone capture or streaming.
4. GitHub Pages uses .github/workflows/static.yml to build and publish dist/ on a main branch push or manual dispatch. For another static host, upload the contents of dist/ with index.html at the site root.

Keep existing Supabase functions and configuration in place. No database migration is needed for these frontend changes.
