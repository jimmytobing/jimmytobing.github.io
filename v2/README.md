# Family Adventure 2.0 — development preview

React 18.3.1 + HTM 3.1.1; Tailwind 4.1.11, daisyUI 5.0.43, Lucide 0.468.0 and Quicksand, all locally served. No runtime CDN or JavaScript compilation.

Data migrated from index.html: 8 days, 102 activities, 376 timeline tasks, 400 itinerary photo references, 10 preparation tasks, 10 example budget items, 12 food guides, 15 reservation/queue rows, 24 source links. See data/migration-report.json. Extracted details preserve source wording as plain text plus link lists; visual parity still requires review; legacy group/merged-task rules are projected read-only. Original index.html remains authoritative.

Cover dashboard, accommodation, itinerary, checklist, budget calculator, preparation checklist, food guide, queue guide, references, photo dialog, theme, JSON backup/restore and opt-in thumbnail cache implemented. LocalStorage preview keys do not overwrite legacy. No cross-device sync. Legacy activity group and merged-task migration rules are read-only; preview values override them. Core PWA cache includes all text and UI assets; full-size photos require connectivity. SVG and PNG install icons (192/512, maskable, Apple Touch); physical device installation testing pending. Personal/private use target; preserve credits without making license review a development gate. See RELEASE.md for private deployment conditions.

setup-ui.yml generates and commits assets, then invokes test-v2.yml on the resulting commit. Serve repository root over HTTP and visit /v2/. Do not release until quality gate and data parity review pass.
