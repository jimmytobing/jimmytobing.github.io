# Release checklist — Family Adventure 2.0
Production root remains the legacy site. Draft PR #1 is not a deployment. All checks must be recorded for the exact generated-assets commit.

## Verified baseline
- Commit `5a9e185b02883c11d31d5ed23e80f639063dc0e9` passed every automated job in [Run #10](https://github.com/jimmytobing/jimmytobing.github.io/actions/runs/49948367719): Chromium 390 and 1280, WebKit 390, offline origin shutdown and fallback, backup/restore, CSP and local asset integrity. Subsequent commits must pass regression CI.
- Master baseline: `981e6572f08a8683c444c72be872a67a75232327`; comparison at the tested baseline contained only added files, no edits to legacy root. Draft PR #1 stays unmerged.

- Accommodation section from legacy source restored in v2, including original notes, 4 contextual photos and 2 links. Physical-device and photo-rights gates remain open.

## Gates
- CI: vendor/UI integrity, source parity, Chromium mobile/desktop, WebKit mobile emulation, backup/restore including malformed input, localStorage legacy preservation, photo dialog, guides, CSP, offline core with origin server stopped on each engine (Chromium additionally uses browser offline emulation), and cached thumbnail. Uncached optional photos must render an explicit local placeholder; placeholder responses must not be stored as downloaded photos. WebKit Linux is an engine test, not proof of physical Safari installability.
- Confirm actual iOS Safari and Android Chrome install/add-to-home-screen on physical devices; browser emulation is not equivalent.
- Review all photo usage rights: credits are not permission. Run `python3 v2/tests/photo_audit.py` for inventory. All 398 unique thumbnail records remain unverified; After canonical matching, 4 of 401 unique photo records (including accommodation) still lack a source URL. All permissions remain unverified.json for conflicting records. Do not claim permission or release without rights review. Preserve legacy references; use approved replacements or omit unlicensed assets before release.
- Review public repository exposure of family details, lodging and itinerary. No new third-party services or data exports.
- Check travel facts before departure; this migration does not verify current fares or bookings.
- Review full visual and semantic parity with original, including day notes and task details.

## Deployment and rollback (only with explicit production approval)
1. Record current master SHA and tested v2 SHA; confirm clean PR and review diff. Keep legacy index.html intact. 
2. Merge approved preview into master only after quality/rights gates; GitHub Pages serves /v2/ alongside legacy. Verify HTTPS, local assets, offline and manifest. Do not redirect root automatically.
3. If regression: keep root intact, revert the merge commit on master using normal Git review, not force push. Existing installed previews may retain cached assets; publish a scoped service-worker update or removal plan before withdrawing /v2/. Do not delete localStorage legacy keys. Export preview backup first.
