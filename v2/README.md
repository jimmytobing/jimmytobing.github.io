# Family Adventure 2.0 — migration preview

This is an initial migration, not a replacement for the production itinerary. The original index.html remains authoritative. Source snapshot: 981e6572f08a8683c444c72be872a67a75232327.

- Run `python3 v2/vendor/download.py` once on a network-enabled machine, review the downloaded files and recorded hashes, then commit vendor files. No Node.js or runtime CDN. React 18.3.1 UMD and HTM 3.1.1 are used as a browser-ready interim distribution; no JSX compiler. CSS is hand-written static CSS (Tailwind not yet provisioned).
- Serve repository root over HTTP, open /v2/. No build required. Until vendor files exist the page offers a link to the legacy site.
- Extracted eight days, 102 activity summaries, local photo metadata and timeline task IDs from existing HTML. Full descriptions, detailed budget, prep, photo gallery behavior and migration aliases remain in the legacy site and are not yet migrated. New progress is stored in a separate preview key; existing timeline progress is read, never modified. No cross-device sync.
- Service worker is scoped to /v2/; caches text and vendor assets after successful installation. Existing photos outside scope are not guaranteed offline. Install icons and offline photo pack pending.
- Before release: verify vendor hashes against trusted source, compare all source content and checklist aliases, migrate remaining features, test online/offline, iOS/Android, CSP and data preservation. Do not merge as production replacement.
