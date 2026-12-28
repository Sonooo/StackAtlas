# StackAtlas skill index

Start at the repository root. Use the role matching the requested outcome. For example, deciding whether to fund another starter belongs to Product. Specifying its rules belongs to Analysis. Designing how to assemble it belongs to Architecture.

[Codex](https://developers.openai.com/codex/skills/) discovers the canonical `.agents/skills/<name>/SKILL.md` files. Invoke `$stackatlas-business-analyst Find missing acceptance tests for TF04` or let the description guide selection. [Claude Code](https://code.claude.com/docs/en/skills) uses a thin project command per role under `.claude/commands/`. Invoke `/stackatlas-business-analyst Find missing acceptance tests for TF04`. Each command forwards the task to the same file. If discovery is unavailable, tell the agent to read [AGENTS.md](../../AGENTS.md) and the linked role directly.

| Role and invocation name | Activate when | First useful handoff |
|---|---|---|
| [Product Manager](../../.agents/skills/stackatlas-product-manager/SKILL.md) · `stackatlas-product-manager` | MVP trade-offs, roadmap, KPIs | Scope decision and KPI |
| [Business Analyst](../../.agents/skills/stackatlas-business-analyst/SKILL.md) · `stackatlas-business-analyst` | BRD gaps, stories and rules | Rule and scenario matrix |
| [UI/UX Designer](../../.agents/skills/stackatlas-ui-ux-designer/SKILL.md) · `stackatlas-ui-ux-designer` | Journeys, wireframes, accessibility | Annotated state flow |
| [Software Architect](../../.agents/skills/stackatlas-software-architect/SKILL.md) · `stackatlas-software-architect` | Architecture, contracts, ADRs | ADR and interface plan |
| [Frontend Developer](../../.agents/skills/stackatlas-frontend-developer/SKILL.md) · `stackatlas-frontend-developer` | Portal or TaskFlow UI | UI delta and checks |
| [Backend Developer](../../.agents/skills/stackatlas-backend-developer/SKILL.md) · `stackatlas-backend-developer` | REST, identity, permissions | Operation and role tests |
| [Database Engineer](../../.agents/skills/stackatlas-database-engineer/SKILL.md) · `stackatlas-database-engineer` | PostgreSQL, migrations, plans | Migration and plan evidence |
| [QA / Test Automation Engineer](../../.agents/skills/stackatlas-qa-engineer/SKILL.md) · `stackatlas-qa-engineer` | Test strategy and regressions | Test matrix and verdict |
| [Application Security Engineer](../../.agents/skills/stackatlas-security-engineer/SKILL.md) · `stackatlas-security-engineer` | Threat models, controls and remediation | Control review and retests |
| [Code Reviewer](../../.agents/skills/stackatlas-code-reviewer/SKILL.md) · `stackatlas-code-reviewer` | Diff review and maintainability | Prioritized findings |
| [DevOps / Cloud Engineer](../../.agents/skills/stackatlas-devops-engineer/SKILL.md) · `stackatlas-devops-engineer` | CI, containers, hosting and recovery | Runbook and staging report |
| [Release Manager](../../.agents/skills/stackatlas-release-manager/SKILL.md) · `stackatlas-release-manager` | Versioning, gates and promotion | Candidate decision and changelog |
| [Technical Documentation Writer](../../.agents/skills/stackatlas-documentation-writer/SKILL.md) · `stackatlas-documentation-writer` | Recipes, guides, API references | Verified guide and source links |

Use the [workflow](workflow.md) to coordinate roles. Quality review uses [quality.md](quality.md). Promotion uses [release.md](release.md).

## Maintenance

1. Edit the canonical role. Match lowercase hyphenated folder and YAML `name`. Keep `description` specific to activation. Update the matching command description and reference, preserving `$ARGUMENTS`. Keep procedures in the canonical file only.
2. Validate each folder with the Codex skill-creator validator if installed. From PowerShell with Python and PyYAML, use the following for the default Codex home.

```powershell
$validator = Join-Path $HOME '.codex/skills/.system/skill-creator/scripts/quick_validate.py'
Get-ChildItem -Directory .agents/skills | ForEach-Object {
    py $validator $_.FullName
    if ($LASTEXITCODE -ne 0) { throw "Invalid skill $($_.Name)" }
}
```

3. Compare role names, descriptions, links and command targets. Check that each role identifies inputs, BRD references, workflow, standards, output, acceptance, handoff and restrictions. Resolve all Markdown links relative to their files. Planned paths in code spans may be absent.
4. In a fresh project session, check the Codex skill selector or Claude slash menu. Try a read-only request like “Review W07 for missing tests”. Expect QA to propose replay evidence without creating application files or claiming passing tests. A spelling correction should bypass the full release process.
