# Release readiness checklist

Use [BRD sections 5, 9, 12–14](../../BRD.md) and the [quality checklist](quality.md). Record candidate ID, prior good revision, accountable owner, evidence links, date and verdict. Use **hold** for failed or missing mandatory evidence. Readiness does not authorize a tag, upload or deployment.

## Freeze and qualify

- [ ] Classify component SemVer changes and pin release, source revision, schema, generator, tested profile, both locks, browser builds and image digests. Document compatibility, support dates, deprecations and migration steps.
- [ ] Confirm independent CODEOWNER approval plus second security or operations review for protected changes under CG05. Confirm approvals still cover the current revision.
- [ ] Attach QA01–06 results, action SHA pins, isolated fork checks, SPDX SBOM, signed provenance, notices, immutable artifact inventory and checksums. Verify the standalone exported GitHub Actions workflow.
- [ ] Reproduce portal and ZIP builds independently, then promote only the selected verified bytes. Recheck W07 in CI and browsers, all component fixtures, direct download and manual assembly.
- [ ] Confirm runbooks, candidate documentation, release notes, withdrawal procedure, alert routing, previous artifacts, backup and staged restore results. Record the rollback decision owner.

## First general availability

Every row is mandatory for TaskFlow GA. Later patches must document scope and rerun impacted gates. Never reuse invalidated evidence.

| Gate | Required evidence |
|---|---|
| KPI01 | ≥9/10 participants complete both discovery tasks within two minutes each |
| KPI02 | ≥9/10 reach a saved task within 20 minutes including download. Clean runs pass on Ubuntu x86-64 and Windows 11 Linux containers. |
| KPI03 | Separate manual cohort ≥4/5 within four hours with source parity, passing suite and no missing steps |
| KPI04 | ≥25 verified units covering every C01–28 capability and every feature link with verified dependencies |
| KPI05 | US01–12, QA01–06, NFR checks and exported CI pass. No open release blockers. |
| KPI06 | Both disconnected reader drills, zero AI calls, staged HTTPS, database restore and portal rollback pass |

## Decide, promote and verify

- [ ] Record product and engineering sign-off, decision, authorized operator and timing. Log lesser defects with severity, owner and planned fix.
- [ ] On approval and authorization, stage immutable release files, verify hashes and readiness, switch the current pointer and purge mutable CDN entries. Confirm public home, search, recipe, wizard, direct ZIP and offline bundle.
- [ ] Confirm probes and alerts. On failed smoke checks stop promotion or revert the pointer. For TaskFlow follow OPS02, stop writes and verify schema compatibility before reverting images or restoring into a new volume.
- [ ] Record actual deployment status, smoke results, release links and residual risk. Writer verifies final docs. Reopen affected gates for changed bytes. For unsafe releases use CG08 withdrawal and CI05 incident handling.
- [ ] Assign the first 30 days of SUS02 monitoring. Evaluate SUS03 before funding the next profile.
