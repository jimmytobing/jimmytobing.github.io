# Family Adventure 2.0 — migration preview
Standard UI: Tailwind CSS 4.1.11, daisyUI 5.0.43, Lucide 0.468.0, Quicksand local font. React 18.3.1 + HTM 3.1.1. No JavaScript build or external runtime CDN.
- Dashboard, hash navigation, day selector, activity cards, timeline checklist with filters and theme settings are available in source. 
- setup-ui.yml provisions static assets, commits them to v2-pwa, then calls the smoke test workflow on the exact resulting commit. The tests must pass before release.
- Serve repository root over HTTP and open /v2/. Original index.html remains authoritative; 8 days, 102 activity summaries, 376 timeline tasks. Full descriptions, budget, prep, gallery behavior and migration aliases remain pending. Preview writes progress separately and reads legacy timeline state.
- Service worker scoped to /v2/; photos outside scope not guaranteed offline. Do not merge as production replacement.
