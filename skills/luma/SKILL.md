---
name: luma
description: Plan, build, migrate or review a Luma interface for desktop web, native mobile or both.
---

# Luma

Read the request, spec and project instructions. If they leave the platform open, ask "Desktop web, native mobile, or both?" A screenshot alone doesn't answer that question.

Ask only what would change the work. Use the grilling skill if available, or ask focused questions, if the goal is unclear. Keep the decisions the user already made.

## Choose the scope

- For a plan, match each step to an available component. Return the plan and open questions. Stop before editing.
- For a review, send the current build to the reviewer and QA. Return their findings without edits.
- For a small, isolated edit, follow [Luma Build](../luma-build/SKILL.md) and check the affected states. Skip scoring unless the user asks for independent review.
- For a new flow, migration, shared component or change to behavior or multiple screens, run the full review below. Before a migration, record what the app saves and how it handles failure.

Check installed exports and nearby examples. Consult the [design philosophy](../../DESIGN_PHILOSOPHY.md) and [design rules](../../DESIGN_RULES.md) and the closest Playground reference screen. Before adding a shared component or extending its public API, explain what the app could do locally. Ask for approval unless the user already requested the shared change.

## Assign the work

Give each agent the skill path, workspace, original brief, platform, launch steps, references and a way to check the result. Start each role in fresh context with GPT-6.3 Astra at medium effort. Route new decisions to the affected agents and flag checks they need to repeat.

A good brief names an outcome someone can verify. "On web and native, interrupt an expense save. Keep the draft. Retry and reload. Exactly one expense should appear. Leave payment logic alone."

1. Give one [engineer](../luma-build/SKILL.md) both platforms when requested. The engineer implements the change, tests it and fixes defects.
2. Give the same runnable revision, including local edits, to an independent [reviewer](../luma-review/SKILL.md) and a separate QA agent. Request "local UI verification" from QA. Run them in parallel unless they share a device or test data. Send QA's results to the reviewer before scoring.
3. Send each finding back to the engineer with its ID, steps and expected result. Ask for a tested fix or evidence that challenges the finding.
4. Give the same reviewer the changes since the last round and the open IDs. Have QA repeat affected flows and check for regressions. Only the reviewer closes findings.

## When to stop

Finish at 100/100. Keep fixing verified issues while the best score improves. Use the same rubric throughout.

After two rounds without improvement, check the assumption behind the fixes. If padding changes twice and a label still sits too low, check which font loaded and measure the line height.

At that point, accept 95 or higher only if all required checks ran and no blockers remain. Otherwise try a different fix or explain what's blocking progress. Recheck any restored build. Never count the engineer's own checks as independent review.

Send one short report with the outcome, verified score if available, rounds, fixes, platforms, themes, open findings and anything you couldn't verify.

For local UI verification, use the QA skill if installed. Otherwise have a separate agent run the requested journey, retry after failure and check nearby flows. Record the build, steps, observed results and any gaps.
