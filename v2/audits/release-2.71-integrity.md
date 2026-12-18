# Family Adventure 2.71 — JSON integrity audit

**Source of comparison:** commit `af1f00f177bbecd726f801a873ee7602597022cf` (release 2.70).  
**Scope:** `v2/data/day-01.json` through `day-08.json`, Xperince, checklist/itinerary/print, app hydration, and offline cache.

## Guarantees checked

| Invariant | Release 2.70 | Release 2.71 | Result |
| --- | ---: | ---: | --- |
| Days | 8 | 8 | Preserved |
| Group titles | 34 | 34 | Exact content preserved |
| Existing activity IDs | 108 | 108 retained + 5 dedicated return/transit cards | Preserved |
| Timeline tasks | 376 | 376 | All original task objects retained |
| Unique task IDs | 376 | 376 | No collisions |
| Unique photo metadata records | 504 | 504 | Identical unique object set |
| Photo placements | 533 | 531 | Two *identical duplicate placements* consolidated; no unique photo or caption removed |
| Narrative paragraph/link blocks | 262 | 262 | Exact non-photo block multiset preserved |
| Titled narrative records | 33 | 33 | Exact title multiset preserved |
| Orphan task photo references | 0 | 0 | No broken JSON references |
| Calendar-date mismatches | 5 early-day activity groups | 0 | Moved to the corresponding calendar day |
| Group ordering/membership violations | 0 | 0 | No new violations |
| Scheduler test scenarios | Default | Default + 14 optional toggles | Passed in static runtime check |

## Changes

1. Five preceding-night transfers were moved into new, properly dated activities. Original task IDs, clocks, text, detail, navigation links, photos, flags, and costs were preserved.
2. Sixty-eight photo placements were assessed for relocation using destination/alt metadata and task context; unique image objects were retained. Two exact duplicates of existing photo objects were consolidated.
3. Tax-free guidance moved into the Narita customs activity rather than remaining in an unrelated card.
4. All 14 legacy `extraCosts` values formerly hardcoded in `xperince.js` were migrated to `tasks[].stepCost`. The previous hardcoded table and divergent total calculator were removed.
5. Five original cross-day cost summaries remain available as `costBeforeCrossDayFix`, while `activity.cost` reflects the separated days. Xperince, Itinerary and Print now use the same active cost summary.
6. Xperince displays the nonrepeating extra portion of `tasks[].detail`, all task navigation links, costs, editorial notes, and importance/optional flags. Photos referenced by a task but owned by another narrative can be resolved from the global catalog without copying the JSON metadata.
7. Itinerary and Checklist now use the original Markdown grouping structure, and Print renders every original task with its details and links.
8. `v2/tests/verify-no-loss.mjs` compares release contents with the original 2.70 commit. `.github/workflows/v2-integrity.yml` automatically runs the check on subsequent updates.

## Intentional exception

The **Day 03 — Kawaguchiko dan Oishi Park** group has an explanatory historical narrative but no scheduled activity. The active itinerary does not currently visit it. No fictitious travel times or costs were generated.

## Scope limits

The regression proves that **unique data objects and source task content were not lost**. It does not establish the factual validity of external transport prices, current hours, image URL availability, or visual correctness of every photo. Pixel-level visual inspection remains explicitly out of scope. Deployment/browser smoke testing is tracked separately from JSON integrity.
