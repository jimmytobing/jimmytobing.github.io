# Release checklist — Family Adventure 2.0
Production root remains the legacy site. Draft PR #1 is not a deployment. All checks must be recorded for the exact generated-assets commit.

## Gates
- CI: vendor/UI integrity, source parity, Chromium mobile/desktop, WebKit mobile emulation, backup/restore including malformed input, localStorage legacy preservation, photo dialog, guides, CSP, offline core with origin server stopped on each engine (Chromium additionally uses browser offline emulation), and cached thumbnail. Uncached optional photos must render an explicit local placeholder; placeholder responses must not be stored as downloaded photos. WebKit Linux is an engine test, not proof of physical Safari installability.
- Confirm actual iOS Safari and Android Chrome install/add-to-home-screen on physical devices; browser emulation is not equivalent.
- Review all photo usage rights: credits are not permission. Run `python3 v2/tests/photo_audit.py` for inventory. All 398 unique thumbnail records remain unverified; 131 lack a source URL. Do not claim permission or release without rights review. Preserve legacy references; use approved replacements or omit unlicensed assets before release.
- Review public repository exposure of family details, lodging and itinerary. No new third-party services or data exports.
- Check travel facts before departure; this migration does not verify current fares or bookings.
- Review full visual and semantic parity with original, including day notes and task details.

## Deployment and rollback (only with explicit production approval)
1. Record current master SHA and tested v2 SHA; confirm clean PR and review diff. Keep legacy index.html intact. 
2. Merge approved preview into master only after quality/rights gates; GitHub Pages serves /v2/ alongside legacy. Verify HTTPS, local assets, offline and manifest. Do not redirect root automatically.
3. If regression: keep root intact, revert the merge commit on master using normal Git review, not force push. Existing installed previews may retain cached assets; publish a scoped service-worker update or removal plan before withdrawing /v2/. Do not delete localStorage legacy keys. Export preview backup first.
