# Family Adventure 2.0 — release candidate checklist

Target: personal use in a private repository. Preserve original photos and credits. Per owner instruction (17 December 2026), photo-publication permission review is not a development gate; permissions have not been independently verified. Do not publish the private itinerary to a new public host.

## Verified baseline
- Commit `9849cc8b4128eb115ff647d2445d0bb80875ab71` passed [Run #13](https://github.com/jimmytobing/jimmytobing.github.io/actions/runs/49950849020) across Chromium mobile/desktop and WebKit mobile, with all previously implemented modules including accommodation, offline, backup/restore, CSP, and data integrity.
- Master baseline: `981e6572f08a8683c444c72be872a67a75232327`. Keep legacy root intact; draft PR #1 is not a deployment.
- New commits must pass regression CI. Run #14 passed on generated-assets commit `e6769d976a4a4251eec8798eba5bdacb3a817fcc` including the cover and 405 unique photo files. Photo metadata is retained; local files and completeness are checked, not publication rights.

## Technical completion gates
- All browser matrix jobs pass against exact generated-assets commit.
- Cover, accommodation, 8 days, 102 activities, 376 timeline tasks, preparation, budget, food, reservation guide, references, local gallery and offline placeholders.
- Expand/collapse, confirmed preview-only reset and all-days print view (text, no photos); source parity audit, local files and integrity, no external runtime requests, read-only legacy storage, validated backup/restore.
- Verify actual iOS Safari and Android Chrome installation on physical devices; emulation cannot certify device installation.
- Check travel facts before departure; migration does not verify current fares or bookings.

## Private deployment and rollback
- Current development must not change repository visibility, merge PR, or publish Pages without explicit owner approval.
- Before private release, verify repository visibility AND hosting access restrictions. Private GitHub repository does not automatically imply private Pages. A local HTTPS/localhost static server is a development alternative.
- Record original master and exact tested release SHA; export backup; retain original index.html.
- After explicit approval and privacy confirmation, deploy /v2/ alongside the legacy root. Verify access, HTTPS, manifest and offline operation.
- Roll back by reverting the approved merge (no force push); keep legacy storage untouched. Existing installed previews may retain cache, so use a scoped service-worker update/removal plan if withdrawing v2.
