# StackAtlas 0.1.0 pilot protocol

**Status — unscheduled.** Product recruits and records consent. QA observes and judges outcomes. Release Management freezes one reviewed candidate and provides its `dist/release/candidate.json` inventory SHA-256 to both facilitators. Do not start acceptance runs until B14 evidence is cleared. Keep contact information and consent records outside the repository. Participants may stop at any time.

## Preparation

1. Recruit ten external developers across beginner and experienced levels. Assign opaque IDs p001–p010. Recruit five **different** developers p011–p015 for manual assembly. Screen for prior access to the candidate. Keep the manual group away from the starter ZIP, demo, wizard, generated tree and other participants' notes.
2. Use clean Windows 11 and Ubuntu x86-64 snapshots, 4 logical CPUs, 8 GiB RAM and the same measured network limit. Record OS, browser, network rate, Docker, Compose, Node and npm versions, candidate digest, date and observer ID. Install prerequisites only. Clear caches, local storage, credentials, project directories and test volumes between sessions.
3. Allow StackAtlas, its bundled material, the terminal, editor, package registries and documented infrastructure tools. Disable AI extensions and external tutorials. Never use real credentials. Observe with consent. Record elapsed seconds, stage and failure category. Do not capture form values, emails, cookies, query strings, local paths or participant names.
4. Read the task prompts verbatim. Give no demonstration or troubleshooting. Start the timer when the participant sees the prompt. Stop when the observer sees the outcome. Record abandonment or unsuccessful attempts as `null`, including timeouts in the denominator. Capture defects even for successful attempts.

## Facilitator cards

| Cohort | Prompt | Evidence and threshold |
|---|---|---|
| Discovery, before training | “Use search to find who can remove a project member. Show me the relevant source.” | Project permissions, owner rule, within 120 seconds. |
| Same ten, reset to home | “Without using search, navigate to the recipe for applying a PostgreSQL schema change. Show its verification command.” | Migrations article and correct command within 120 seconds. Both tasks must pass for at least 9 of 10. |
| Same ten, clean environment | “Generate a TaskFlow project called pilot-board, run it, create a project and save a task. Reload to show it is still there.” | Time includes download, setup and first saved task. Check persistence on reload. At least 9 of 10 within 1,200 seconds. |
| Separate manual group | “Start with an empty folder. Use the five recipe checkpoints to assemble TaskFlow and demonstrate the complete test suite.” | Use individual recipe files only. An observer compares all locked source hashes, excluding generated provenance. Check setup, API, browser and delivery tests. At least 4 of 5 within 14,400 seconds. Any missing mandatory file or undocumented step blocks the cohort. |

For the manual group open the guide at `/r/0.1.0/starters/taskflow/#manual`. Restrict the supervised test browser to the manual and individual recipes, raw files and manifest. Block ZIP, pack, demo and wizard URLs. Do not hand out the full offline distribution. QA keeps a separate observer log for clean Windows and Ubuntu runs and US01–12.

## Record and adjudicate

Use [the blank scorecard](pilot-template.json) outside the checkout. Copy the **inventory** digest, not the ZIP digest. `seconds` records time to first saved task or completed manual build. Record whole elapsed seconds rounded up. Leave unsuccessful timings null. Record `parity` and `suite` as booleans and `gaps` as the number of missing files or steps. Replace every `pending` before scoring.

Run `npm run release:pilots -- /path/to/private-results.json` against the matching release inventory. Save only aggregate counts and the restricted evidence reference in the release record. This calculator checks participant thresholds only. QA separately verifies consent, cohort isolation, environment and clean runs. Delete diagnostic logs within 14 days.

File each issue with candidate ID, reproduction, expected and observed result, severity, responsible role and correction target. Route security reports privately. Stop promotion for a threshold miss, privilege bypass, data loss, inaccessible essential step, integrity failure or broken setup. Preserve the original failure. Rebuild after changes, invalidate affected evidence and repeat failed gates with fresh participants. Never substitute an automated or staff run for an external participant.
