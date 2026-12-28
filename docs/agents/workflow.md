# Role-based delivery workflow

Read [repository guidelines](../../AGENTS.md), select [skills](skills.md) and identify the relevant [BRD](../../BRD.md) requirements and backlog prerequisites. Use stages as responsibilities. They do not require separate agents or thirteen separate documents.

## Pick the smallest route

- **Editorial correction** — Writer fixes the text and verifies links, meaning and rendered formatting. Stop there if no behavior, example or setup step changed.
- **Bug fix** — QA records a reproducer, the owning developer fixes it, QA verifies the regression and Review inspects the diff. Add Security for access or trust changes, Writer for behavior changes and operations roles for deployment impact.
- **Feature** — Follow the applicable stages below in order. Reuse existing approved outputs when still valid. Explain omitted material stages in the work note. A backend-only change may need no wireframes.
- **Release** — Start with the candidate and existing stage evidence. Apply [release gates](release.md). Missing evidence goes back to its owner.

## Feature handoffs

| Order | Responsibility | Required output before advancing |
|---|---|---|
| 1 | Product Manager | User outcome, priority, scope exclusions, KPI and backlog dependencies |
| 2 | Business Analyst | Requirement IDs, actor rules, failure scenarios and testable acceptance criteria |
| 3 | UI/UX Designer | Journey, screen states, keyboard behavior and accessible recovery |
| 4 | Software Architect | Agreed contract, ownership, dependency graph and any decision record |
| 5 | Frontend, Backend, Database developers | Each participating owner supplies changes, fixtures, test results and integration instructions |
| 6 | QA / Test Automation | Integrated criterion-by-criterion verdict and regression evidence |
| 7 | Application Security | Applicable control checks, findings, remediation and retest verdict |
| 8 | Code Reviewer | Prioritized findings, resolution status and independent review requirements |
| 9 | DevOps / Cloud | Reviewed candidate build, staging, monitoring and recovery evidence |
| 10 | Release Manager | Version, evidence-backed decision, changelog, authorized promotion status and rollback owner |
| 11 | Technical Documentation Writer | Verified final links, recipes, release notes and setup paths or a reopened blocker |

Start test design, threat modeling and documentation drafts as soon as inputs are stable. Include reviewed docs in the candidate **before** release approval. The last stage verifies the delivered version. Any changed packaged content needs a fresh candidate and affected gates.

## Safe parallel work

- Agree on contract version, examples, owners and writable paths first. One owner edits each shared schema, lock, migration sequence or generated manifest. Assign a single integrator.
- Frontend may use agreed fixtures while Backend and Database develop against the same contract. QA can prepare independent scenarios against isolated test data. Keep CI runs, database names, ports and temporary output separate.
- Join after providers pass contract checks. Replace mocks with the real API and database and rerun integration and browser tests on the combined revision. A contract change invalidates affected fixtures and downstream evidence.
- A role may pass a blocker report for investigation. Dependent work remains open until the owning role corrects the problem and the failed check passes. Independent tasks may continue. Separate role names never substitute for required independent reviewers.

## Handoff record

Use the issue, PR or response. Record the requirement and revision, role, artifact path or decision, acceptance check with expected and observed result, command and environment, evidence location, remaining risk, next owner and action. Use pass, fail, blocked or not applicable with rationale. Never include secrets.

**Example routing for TF04.** Analysis specifies that a revoked member gets 404 on the next request. Architecture assigns API and transaction ownership. Backend and Database agree on membership checks while Frontend prepares the access-lost state and QA creates two independent sessions. Join on the real API, confirm the denied write leaves the task unchanged and pass the sanitized trace to Security and Review. This is a planned scenario, not a test result.
