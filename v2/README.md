# Family Adventure 2.0 — migration preview

Standard UI: Tailwind CSS 4.1.11, daisyUI 5.0.43 (precompiled CSS), Lucide 0.468.0, Quicksand local font. React 18.3.1 + HTM 3.1.1. No JavaScript build or external runtime CDN. GitHub Actions setup-ui.yml generates static CSS with Tailwind standalone CLI and commits pinned UI assets to v2-pwa. Asset provisioning and browser tests must pass before release. 
Original index.html remains authoritative. 8 days, 102 activity summaries, 376 timeline tasks. Full descriptions, budget, prep, gallery behavior and checklist migration aliases still pending. Preview writes progress separately and reads legacy timeline state.
Serve repository root over HTTP and visit /v2/. Offline service worker scoped to v2; photos outside scope not guaranteed offline. Do not merge as production replacement.
