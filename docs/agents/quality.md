# Change quality checklist

Apply to the affected scope using the [BRD](../../BRD.md) and [handoff record](workflow.md#handoff-record). Record evidence beside each applicable item. Justify exclusions. Block completion on any missing required result.

## Every change

- [ ] Identify the user outcome, source rule, acceptance criteria and affected paths. Preserve existing work and exclude unrelated edits.
- [ ] Verify changed links, examples, contract names, source paths and version claims. Label future functionality clearly.
- [ ] Ensure core behavior works without an AI endpoint, subscription, mandatory telemetry or embedded credentials.
- [ ] Review the final diff or file set, record checks and results and identify the next owner. For skill changes follow [maintenance checks](skills.md#maintenance).

## Implementation and regression

- [ ] **QA01** Validate applicable clean installs, formatting, lint, strict typing, schemas, ownership, links, dependencies, licenses and secrets.
- [ ] **QA02** Add behavior and regression tests. Require ≥80% statements and branches per executable production workspace and ≥90% branches for planner and access policy. Exclude only fixtures and generated code.
- [ ] **QA03** Use isolated real PostgreSQL for HTTP and persistence. Cover valid and invalid requests, role boundaries, expiry, fresh and upgraded schemas, failure rollback and repeated seeds.
- [ ] **QA04** Check browser journeys, network failures, keyboard, zoom, focus, themes, mobile reflow and relevant NFR01–05 budgets. Record browser versions and manual results. Retain sanitized traces of failures.
- [ ] **SEC01–06** Review relevant password, session, origin, input, authorization, logging, CSP, transport and CI controls. Keep production fail-closed and test credentials isolated. Recheck fixes.
- [ ] Run configured suites before a PR. Report skips, failures and absent tooling. A planned command or retry alone cannot satisfy a gate.

## Published content and artifacts

- [ ] **CG01–08** Validate metadata, complete working source, exact tested profile, prerequisites, integration, examples, outputs, troubleshooting, security, tests, license, owner, verification date and provenance.
- [ ] **W01–08 / QA05** Verify dependency closure and conflict errors, safe destinations, deterministic archives, default digest equality, named output and manual file parity. Reject partial or corrupt output.
- [ ] **OPS01 / OFF01–02** Verify documented startup from a clean extraction, test isolation, restart persistence and offline reading and search via local files. Check both directions of TaskFlow feature links.
- [ ] **QA06** Review dependency, container, code and secret scans and notices. Block unresolved high or critical findings, leaked secrets, unknown licensing and unverified required content.
- [ ] Obtain required CG05 review for publication. Carry evidence to the [release checklist](release.md).
