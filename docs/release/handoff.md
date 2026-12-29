# StackAtlas release handoff · 0.1.0

**HOLD.** This is an unsigned rehearsal. The current checkout includes uncommitted work. No approved release, external pilot results, named signatories or staging environment have been supplied. Keep the last public pointer untouched.

## Candidate preparation

1. QA verifies the [quality checklist](../agents/quality.md) and [M3 evidence](../milestones/M3.md). Resolve missing controls before inviting participants. Use a reviewed clean commit with both lockfiles and all recipe sources. Keep the independently reviewed component records, version tuples and CG05 signatories alongside the release. A checksum alone does not verify a recipe.
2. Run the [root commands](../../README.md) sequentially. On Linux use Node 24.12.0, npm 11.6.2, Docker and Compose v2, Chrome, OpenSSL and Playwright dependencies. Use an isolated four-core, 8 GiB runner for the performance baseline. Save aggregate metrics only. Keep raw failure diagnostics in restricted storage for at most 14 days.
3. Run `npm run release:evidence` after building. Review `dist/release/candidate.json`, both SPDX files and `SHA256SUMS`. Check dirty status, Git revision, GitHub run, lock hashes, source fingerprint, 28 approved recipes and both archive digests. Verify from `apps/portal/dist` with `sha256sum -c ../../../dist/release/SHA256SUMS`. The two SPDX files enumerate npm inputs. Record OCI image digests and image SBOMs separately before promotion. Attribute third-party licenses and resolve unknowns.
4. Require protected tags and named reviewers on the GitHub `release-review` environment. Confirm Actions and attestation support. Run [Foundation](../../.github/workflows/foundation.yml) on PRs, main and weekly. Confirm CodeQL and image scans, independent TaskFlow repository CI, and reproducibility on the reviewed commit. A protected tag stages one candidate tar. The separate attestation job uses only the staged tar and requires environment approval. Archive attestations, evidence, signed record and immutable tar with the release. Verify using `gh attestation verify candidate.tar --repo Sonooo/StackAtlas`. The workflow grants no hosting permission.
5. Operations rehearses [TaskFlow deployment and recovery](../../starters/taskflow/ops/deploy/README.md) with a second operator. Record the restricted staging host, HTTPS, restore duration, monitoring and rollback owner. Run [external pilots](pilot.md) on the same frozen bytes. Record the candidate inventory ID in every result. After any correction invalidate affected checks and rerun failed pilots with new participants.

## Sign-off record

Create a fresh copy for each candidate. Attach evidence references and record UTC dates, names and explicit verdicts. An unchecked or missing row means hold.

| Gate | Required evidence | Responsible party | Verdict |
|---|---|---|---|
| KPI01 | Both discovery tasks on time for ≥9/10 | Product | Pending |
| KPI02 | Timed first saved task ≥9/10 plus independent clean Ubuntu and Windows installs | QA | Pending |
| KPI03 | ≥4/5 manual completions, no undocumented steps or missing files | Documentation and QA | Pending |
| KPI04 | Verified dependency closure, all capabilities and feature links | Engineering and independent owners | Pending |
| KPI05 | All QA, stories, NFRs and hosted checks passed, no unresolved blockers | Security and QA | Pending |
| KPI06 | Both offline drills, restricted egress, staging, restore and rollback | Operations | Pending |

| Authorization | Named signer, evidence and date |
|---|---|
| Candidate revision, inventory, run and previous good pointer | Unassigned |
| Product approval | Unsigned |
| Engineering approval | Unsigned |
| Independent QA confirmation and CG05 reviewers | Unsigned |
| Authorized operator, support and incident owners, change window | Unassigned |

## Authorized cutover only

Keep immutable artifacts separately addressable. Verify signed tar and hashes in trusted storage before extraction. Stage the existing `apps/portal/dist` without rebuilding. Verify home, RBAC search, recipe, wizard, direct download digest and extracted offline manual. Check the public deployment alias, access controls and previous deployment ID with the operator. On Vercel, record the known-good deployment URL before using the project's production promotion control. Purge mutable aliases, then repeat smoke checks on the public origin. Do not promote a branch preview that rebuilt the artifact. Approval for an internal rehearsal never grants production access.

For NFR06 set `PORTAL_ORIGIN` to the exact HTTPS origin without a trailing slash and `STARTER_SHA256` to the approved starter digest. Use `npm run probe` for one check or `npm run probe -- --watch` under a supervisor. Route a nonzero exit to the on-call alert channel and restart the monitor. Check home, permissions recipe and starter checksum every five minutes. Track aggregate monthly success ≥99.5%. Alert after three consecutive failures and on missing probes. Never log bodies, user values or query strings.

On an integrity or readiness failure stop promotion immediately. Reassign the previous deployment to the production alias using the provider rollback control. Restore its digest in monitoring, purge mutable caches, repeat all probes and confirm recovery within 30 minutes. Record the UTC timeline and incident owner. Route status communication for authorization. If a starter is unsafe, withdraw it under CG08, disable the plan and notify maintainers privately. Never revert the application database to roll back the static portal.

For the first 30 days assign weekly SUS02 checks to Product and Operations. Count only aggregate downloads, error rates, verified content, broken links and opt-in feedback. Review costs at $40 of the proposed $50 monthly ceiling. Triage urgent security reports within one business day.
