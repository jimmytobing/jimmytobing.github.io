# Family Adventure 2.0 — development preview

React 18.3.1 + HTM 3.1.1; Tailwind 4.1.11, daisyUI 5.0.43, Lucide 0.468.0 and Quicksand, all locally served. No runtime CDN or JavaScript compilation.

Data migrated from index.html: 8 days, 102 activities, 376 timeline tasks, 400 itinerary photo references, 10 preparation tasks, 10 example budget items, 12 food guides, 15 reservation/queue rows, 24 source links. See data/migration-report.json. Extracted details preserve source wording as plain text plus link lists; visual parity still requires review; legacy group/merged-task rules are projected read-only. Original index.html remains authoritative.

Cover dashboard, accommodation, itinerary with expand/collapse, all-days text print/PDF view, checklist with confirmed v2-only reset, budget calculator, preparation checklist with confirmed v2-only reset, food guide, queue guide, references, photo dialog, theme, JSON backup/restore and opt-in thumbnail cache implemented. LocalStorage preview keys do not overwrite legacy. No cross-device sync. Legacy activity group and merged-task migration rules are read-only; preview values override them. Core PWA cache includes all text and UI assets; full-size photos require connectivity. SVG and PNG install icons (192/512, maskable, Apple Touch); physical device installation testing pending. Personal use; existing public GitHub Pages deployment approved by owner. Preserve credits; publication rights not independently verified.

All runtime assets are committed. GitHub Pages publishes master/root directly with .nojekyll. No custom workflow runs on push. Optional maintenance and browser tests are manual only; regenerate CSS with pinned Tailwind CLI when utility classes change, commit the output and update integrity metadata. Serve repository root over HTTP and visit /v2/.

For a private desktop preview, download the entire branch (including foto/), extract it, run `python3 -m http.server 8765 --bind 127.0.0.1` at the repository root and open `http://localhost:8765/v2/`. No external runtime libraries are needed. Close all v2 tabs and reopen after a version upgrade so the waiting service worker can activate. Physical phone installation requires a trusted HTTPS origin. Existing public Pages is the approved release target.

## 2.1 Photo Collage Edition
Shared Gallery uses responsive editorial mosaics for one, two, three, four and five-plus photos across cover, itinerary, accommodation and food. Original photo order, lazy loading, dialog, credits and offline thumbnail cache remain intact. No new runtime dependencies.

## 2.2 Visual Timeline Edition
Native checkbox dots with 44px touch targets, connected task rail, tri-state activity toggle and 18px tabular clock with 12px date/duration/time-zone metadata. Existing progress keys and photo collage retained. No Tailwind regeneration required.

## 2.3 Curated Photo Timeline Edition
Collage displays at most three photos (hero above two supporting photos); remaining originals remain available via lightbox navigation. Timeline photos use existing local activity metadata matches, 152/376 tasks mapped; unmatched tasks deliberately have no photo pending review. Photo buttons are separate from checklist labels and support zoom. No new dependencies.

## 2.4 Complete Visual Timeline
All 376 tasks reference local photos. 152 retained mappings, 94 new metadata/category matches, 130 contextual activity references (labelled in UI). These are not individually visually verified. No new images downloaded.

## 2.5 Consolidated Timeline
Explicit contiguous activity groups preserve all original task IDs, times, details, links and storage. Group checkbox updates original member IDs; counts and print use grouped view. [{"day":1,"before":32,"after":20},{"day":2,"before":59,"after":41},{"day":3,"before":37,"after":25},{"day":4,"before":52,"after":38},{"day":5,"before":65,"after":51},{"day":6,"before":57,"after":40},{"day":7,"before":56,"after":43},{"day":8,"before":18,"after":14}]
